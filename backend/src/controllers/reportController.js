import dayjs from '../utils/time.js';
import prisma from '../utils/prisma.js';
import { formatDuration } from '../utils/time.js';

function getDateRange(period, startDate, endDate) {
  const now = dayjs();
  switch (period) {
    case 'today':
      return { start: now.startOf('day'), end: now.endOf('day') };
    case 'yesterday':
      return { start: now.subtract(1, 'day').startOf('day'), end: now.subtract(1, 'day').endOf('day') };
    case 'week':
      return { start: now.startOf('week'), end: now.endOf('day') };
    case 'month':
      return { start: now.startOf('month'), end: now.endOf('day') };
    case 'custom':
      return { start: dayjs(startDate).startOf('day'), end: dayjs(endDate).endOf('day') };
    default:
      return { start: now.startOf('day'), end: now.endOf('day') };
  }
}

function summarizeMembers(members) {
  const byEmployee = {};

  for (const m of members) {
    const key = m.employeeId;
    if (!byEmployee[key]) {
      byEmployee[key] = {
        employeeId: m.employeeId,
        employeeName: m.employee.name,
        employeeEin: m.employee.ein,
        designation: m.employee.designation,
        trips: 0,
        totalOutsideMinutes: 0,
        totalLateMinutes: 0,
        firstLeaveTime: null,
        lastReturnTime: null,
      };
    }
    const s = byEmployee[key];
    s.trips += 1;
    s.totalOutsideMinutes += m.outsideDurationMinutes || 0;
    s.totalLateMinutes += m.lateDurationMinutes || 0;

    const leave = dayjs(m.booking.leaveTime);
    if (!s.firstLeaveTime || leave.isBefore(s.firstLeaveTime)) s.firstLeaveTime = leave;
    if (m.actualReturnTime) {
      const ret = dayjs(m.actualReturnTime);
      if (!s.lastReturnTime || ret.isAfter(s.lastReturnTime)) s.lastReturnTime = ret;
    }
  }

  return Object.values(byEmployee).map((s) => ({
    ...s,
    firstLeaveTime: s.firstLeaveTime?.format('HH:mm') || '-',
    lastReturnTime: s.lastReturnTime?.format('HH:mm') || '-',
    totalOutsideFormatted: formatDuration(s.totalOutsideMinutes),
    totalLateFormatted: formatDuration(s.totalLateMinutes),
    avgOutsideMinutes: s.trips > 0 ? Math.round(s.totalOutsideMinutes / s.trips) : 0,
    avgOutsideFormatted: formatDuration(s.trips > 0 ? Math.round(s.totalOutsideMinutes / s.trips) : 0),
  }));
}

const memberWithBooking = {
  employee: true,
  booking: true,
};

export async function getDashboardStats(req, res) {
  try {
    const start = dayjs().startOf('day').toDate();
    const end = dayjs().endOf('day').toDate();

    await prisma.bookingMember.updateMany({
      where: { status: 'scheduled', booking: { leaveTime: { lte: new Date() } } },
      data: { status: 'outside' },
    });

    const [totalEmployees, currentlyOutside, todayMembers] = await Promise.all([
      prisma.employee.count({ where: { status: 'active' } }),
      prisma.bookingMember.count({ where: { status: 'outside' } }),
      prisma.bookingMember.findMany({
        where: { booking: { leaveTime: { gte: start, lte: end } } },
        include: memberWithBooking,
      }),
    ]);

    const returnedToday = todayMembers.filter((m) => m.status === 'returned' || m.status === 'late').length;
    const totalTripsToday = todayMembers.length;
    const totalLateReturns = todayMembers.filter((m) => m.status === 'late').length;

    const outsideByHour = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    for (const m of todayMembers) {
      const h = dayjs(m.booking.leaveTime).hour();
      outsideByHour[h].count += 1;
    }

    const statusBreakdown = {
      scheduled: todayMembers.filter((m) => m.status === 'scheduled').length,
      outside: todayMembers.filter((m) => m.status === 'outside').length,
      returned: todayMembers.filter((m) => m.status === 'returned').length,
      late: todayMembers.filter((m) => m.status === 'late').length,
    };

    res.json({
      totalEmployees,
      currentlyOutside,
      returnedToday,
      totalTripsToday,
      totalLateReturns,
      outsideByHour,
      statusBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getDailySummary(req, res) {
  try {
    const date = req.query.date || dayjs().format('YYYY-MM-DD');
    const start = dayjs(date).startOf('day').toDate();
    const end = dayjs(date).endOf('day').toDate();

    const members = await prisma.bookingMember.findMany({
      where: {
        booking: { leaveTime: { gte: start, lte: end } },
        status: { in: ['returned', 'late'] },
      },
      include: memberWithBooking,
    });

    res.json(summarizeMembers(members));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getHistory(req, res) {
  try {
    const { period = 'today', startDate, endDate, employeeId, page = '1', limit = '20' } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {
      booking: { leaveTime: { gte: start.toDate(), lte: end.toDate() } },
      status: { in: ['returned', 'late', 'outside', 'scheduled'] },
    };
    if (employeeId) where.employeeId = parseInt(employeeId, 10);

    const [members, total] = await Promise.all([
      prisma.bookingMember.findMany({
        where,
        include: memberWithBooking,
        orderBy: { booking: { leaveTime: 'desc' } },
        skip,
        take: limitNum,
      }),
      prisma.bookingMember.count({ where }),
    ]);

    const data = members.map((m) => ({
      id: m.id,
      bookingId: m.bookingId,
      employeeId: m.employeeId,
      reason: m.booking.reason,
      leaveTime: m.booking.leaveTime,
      expectedReturnTime: m.booking.expectedReturnTime,
      actualReturnTime: m.actualReturnTime,
      outsideDurationMinutes: m.outsideDurationMinutes,
      lateDurationMinutes: m.lateDurationMinutes,
      status: m.status,
      employee: m.employee,
    }));

    res.json({
      data,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getMonthlyReport(req, res) {
  try {
    const month = req.query.month || dayjs().format('YYYY-MM');
    const start = dayjs(`${month}-01`).startOf('month');
    const end = start.endOf('month');

    const members = await prisma.bookingMember.findMany({
      where: {
        booking: { leaveTime: { gte: start.toDate(), lte: end.toDate() } },
        status: { in: ['returned', 'late'] },
      },
      include: memberWithBooking,
    });

    res.json({
      month,
      summary: summarizeMembers(members),
      totalTrips: members.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getLateReport(req, res) {
  try {
    const { period = 'month', startDate, endDate } = req.query;
    const { start, end } = getDateRange(period === 'month' ? 'month' : period, startDate, endDate);

    const members = await prisma.bookingMember.findMany({
      where: {
        status: 'late',
        booking: { leaveTime: { gte: start.toDate(), lte: end.toDate() } },
      },
      include: memberWithBooking,
      orderBy: { lateDurationMinutes: 'desc' },
    });

    res.json(members.map((m) => ({
      id: m.id,
      employeeName: m.employee.name,
      designation: m.employee.designation,
      leaveTime: m.booking.leaveTime,
      expectedReturnTime: m.booking.expectedReturnTime,
      actualReturnTime: m.actualReturnTime,
      lateDurationMinutes: m.lateDurationMinutes,
      lateFormatted: formatDuration(m.lateDurationMinutes),
      reason: m.booking.reason,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getFrequentOutsideReport(req, res) {
  try {
    const { period = 'month', startDate, endDate, limit = '10' } = req.query;
    const { start, end } = getDateRange(period === 'month' ? 'month' : period, startDate, endDate);
    const limitNum = parseInt(limit, 10);

    const members = await prisma.bookingMember.findMany({
      where: { booking: { leaveTime: { gte: start.toDate(), lte: end.toDate() } } },
      include: memberWithBooking,
    });

    const summary = summarizeMembers(members)
      .sort((a, b) => b.trips - a.trips)
      .slice(0, limitNum);

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
