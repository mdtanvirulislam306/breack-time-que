import dayjs from '../utils/time.js';
import prisma from '../utils/prisma.js';
import {
  getCurrentOutsideMinutes,
  getLiveStatus,
  computeBookingStatusOnReturn,
} from '../utils/time.js';

const memberInclude = {
  employee: true,
  booking: true,
};

const bookingInclude = {
  members: { include: { employee: true }, orderBy: { id: 'asc' } },
};

async function syncBookingStatuses() {
  const now = dayjs();
  await prisma.bookingMember.updateMany({
    where: {
      status: 'scheduled',
      booking: { leaveTime: { lte: now.toDate() } },
    },
    data: { status: 'outside' },
  });
}

function enrichMember(member) {
  const { booking } = member;
  const timing = {
    status: member.status,
    leaveTime: booking.leaveTime,
    expectedReturnTime: booking.expectedReturnTime,
  };
  const liveStatus = getLiveStatus(timing);
  const currentOutsideMinutes =
    member.status === 'returned' || member.status === 'late'
      ? member.outsideDurationMinutes
      : getCurrentOutsideMinutes(booking.leaveTime);

  return {
    id: member.id,
    bookingId: booking.id,
    employeeId: member.employeeId,
    reason: booking.reason,
    leaveTime: booking.leaveTime,
    expectedReturnTime: booking.expectedReturnTime,
    actualReturnTime: member.actualReturnTime,
    outsideDurationMinutes: member.outsideDurationMinutes,
    lateDurationMinutes: member.lateDurationMinutes,
    status: member.status,
    liveStatus,
    currentOutsideMinutes,
    employee: member.employee,
    employeeName: member.employee?.name,
    employeeDesignation: member.employee?.designation,
    employeeEin: member.employee?.ein,
    createdAt: booking.createdAt,
  };
}

function enrichBooking(booking) {
  const members = booking.members.map((m) => enrichMember({ ...m, booking }));
  const activeMembers = members.filter((m) => !['returned', 'late'].includes(m.status));
  const overallStatus = activeMembers.length
    ? activeMembers[0].liveStatus
    : members.every((m) => m.status === 'late')
      ? 'late'
      : 'returned';

  return {
    id: booking.id,
    reason: booking.reason,
    leaveTime: booking.leaveTime,
    expectedReturnTime: booking.expectedReturnTime,
    createdAt: booking.createdAt,
    members,
    memberCount: members.length,
    employeeNames: members.map((m) => m.employeeName).join(', '),
    liveStatus: overallStatus,
    status: overallStatus,
    hasActiveMembers: activeMembers.length > 0,
  };
}

function parseEmployeeIds(body) {
  if (Array.isArray(body.employeeIds) && body.employeeIds.length) {
    return [...new Set(body.employeeIds.map((id) => parseInt(id, 10)))];
  }
  if (body.employeeId) return [parseInt(body.employeeId, 10)];
  return [];
}

export async function getBookings(req, res) {
  try {
    await syncBookingStatuses();
    const { status = '', employeeId = '', page = '1', limit = '10', date = '' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (date) {
      const start = dayjs(date).startOf('day').toDate();
      const end = dayjs(date).endOf('day').toDate();
      where.leaveTime = { gte: start, lte: end };
    }
    if (status || employeeId) {
      where.members = {
        some: {
          ...(status && { status }),
          ...(employeeId && { employeeId: parseInt(employeeId, 10) }),
        },
      };
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: bookingInclude,
        orderBy: { leaveTime: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({
      data: bookings.map(enrichBooking),
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getLiveQueue(req, res) {
  try {
    await syncBookingStatuses();
    const members = await prisma.bookingMember.findMany({
      where: {
        status: { in: ['scheduled', 'outside'] },
        booking: { leaveTime: { lte: dayjs().endOf('day').toDate() } },
      },
      include: memberInclude,
      orderBy: { booking: { leaveTime: 'asc' } },
    });

    const todayMembers = members.filter((m) => {
      if (m.status === 'scheduled') return dayjs(m.booking.leaveTime).isSame(dayjs(), 'day');
      return true;
    });

    const bookingIds = [...new Set(todayMembers.map((m) => m.bookingId))];
    const groupCounts = {};
    for (const id of bookingIds) {
      groupCounts[id] = todayMembers.filter((m) => m.bookingId === id).length;
    }

    res.json(
      todayMembers.map((m) => ({
        ...enrichMember(m),
        groupSize: groupCounts[m.bookingId],
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createBooking(req, res) {
  try {
    const { reason, leaveTime, expectedReturnTime } = req.body;
    const employeeIds = parseEmployeeIds(req.body);

    if (!employeeIds.length || !reason || !leaveTime || !expectedReturnTime) {
      return res.status(400).json({ error: 'Employees, reason, and times are required' });
    }

    const leave = dayjs(leaveTime);
    const expected = dayjs(expectedReturnTime);
    if (expected.isBefore(leave)) {
      return res.status(400).json({ error: 'Expected return must be after leave time' });
    }

    const employees = await prisma.employee.findMany({
      where: { id: { in: employeeIds }, status: 'active' },
    });
    if (employees.length !== employeeIds.length) {
      return res.status(400).json({ error: 'One or more selected employees are invalid or inactive' });
    }

    const now = dayjs();
    const status = leave.isAfter(now) ? 'scheduled' : 'outside';

    const booking = await prisma.booking.create({
      data: {
        reason,
        leaveTime: leave.toDate(),
        expectedReturnTime: expected.toDate(),
        members: {
          create: employeeIds.map((employeeId) => ({ employeeId, status })),
        },
      },
      include: bookingInclude,
    });

    res.status(201).json(enrichBooking(booking));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function returnMember(member, actualReturnTime) {
  const actual = actualReturnTime ? dayjs(actualReturnTime) : dayjs();
  const outsideMinutes = getCurrentOutsideMinutes(member.booking.leaveTime, actual.toDate());
  const { status, lateDurationMinutes } = computeBookingStatusOnReturn(
    member.booking.expectedReturnTime,
    actual.toDate()
  );

  return prisma.bookingMember.update({
    where: { id: member.id },
    data: {
      actualReturnTime: actual.toDate(),
      outsideDurationMinutes: outsideMinutes,
      lateDurationMinutes,
      status,
    },
    include: memberInclude,
  });
}

export async function markMemberReturned(req, res) {
  try {
    const { actualReturnTime } = req.body;
    const id = parseInt(req.params.memberId, 10);

    const member = await prisma.bookingMember.findUnique({
      where: { id },
      include: memberInclude,
    });
    if (!member) return res.status(404).json({ error: 'Booking member not found' });
    if (member.status === 'returned' || member.status === 'late') {
      return res.status(400).json({ error: 'Already returned' });
    }

    const updated = await returnMember(member, actualReturnTime);
    res.json(enrichMember(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function markAllReturned(req, res) {
  try {
    const { actualReturnTime } = req.body;
    const bookingId = parseInt(req.params.id, 10);

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { members: { include: { employee: true } } },
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const active = booking.members.filter((m) => !['returned', 'late'].includes(m.status));
    if (!active.length) return res.status(400).json({ error: 'All members already returned' });

    for (const member of active) {
      await returnMember({ ...member, booking }, actualReturnTime);
    }

    const updated = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: bookingInclude,
    });
    res.json(enrichBooking(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function deleteBooking(req, res) {
  try {
    await prisma.booking.delete({ where: { id: parseInt(req.params.id, 10) } });
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Booking not found' });
    res.status(500).json({ error: err.message });
  }
}

export async function getTodayTimeline(req, res) {
  try {
    await syncBookingStatuses();
    const start = dayjs().startOf('day').toDate();
    const end = dayjs().endOf('day').toDate();

    const bookings = await prisma.booking.findMany({
      where: { leaveTime: { gte: start, lte: end } },
      include: bookingInclude,
      orderBy: { leaveTime: 'asc' },
    });

    res.json(bookings.map(enrichBooking));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
