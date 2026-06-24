import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dayjs from 'dayjs';

const prisma = new PrismaClient();

async function createBookingWithMembers({ reason, leaveTime, expectedReturnTime, members }) {
  return prisma.booking.create({
    data: {
      reason,
      leaveTime,
      expectedReturnTime,
      members: { create: members },
    },
  });
}

async function main() {
  const hashed = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: hashed },
  });

  const employees = [
    { ein: 'EMP-10001', name: 'John Doe', designation: 'Software Engineer', status: 'active' },
    { ein: 'EMP-10002', name: 'Jane Smith', designation: 'HR Manager', status: 'active' },
    { ein: 'EMP-10003', name: 'Mike Johnson', designation: 'Team Lead', status: 'active' },
    { ein: 'EMP-10004', name: 'Sarah Williams', designation: 'Designer', status: 'active' },
    { ein: 'EMP-10005', name: 'David Brown', designation: 'QA Analyst', status: 'active' },
    { ein: 'EMP-10006', name: 'Emily Davis', designation: 'Project Manager', status: 'inactive' },
  ];

  for (const emp of employees) {
    await prisma.employee.upsert({
      where: { ein: emp.ein },
      update: emp,
      create: emp,
    });
  }

  const allEmployees = await prisma.employee.findMany({ where: { status: 'active' } });
  const today = dayjs();

  const existingCount = await prisma.booking.count();
  if (existingCount === 0) {
    await createBookingWithMembers({
      reason: 'Bank visit',
      leaveTime: today.hour(9).minute(0).second(0).toDate(),
      expectedReturnTime: today.hour(9).minute(30).second(0).toDate(),
      members: [
        {
          employeeId: allEmployees[0].id,
          actualReturnTime: today.hour(9).minute(25).second(0).toDate(),
          outsideDurationMinutes: 25,
          lateDurationMinutes: 0,
          status: 'returned',
        },
      ],
    });

    await createBookingWithMembers({
      reason: 'Client meeting (team)',
      leaveTime: today.hour(10).minute(0).second(0).toDate(),
      expectedReturnTime: today.hour(10).minute(45).second(0).toDate(),
      members: [
        {
          employeeId: allEmployees[1].id,
          actualReturnTime: today.hour(11).minute(5).second(0).toDate(),
          outsideDurationMinutes: 65,
          lateDurationMinutes: 20,
          status: 'late',
        },
        {
          employeeId: allEmployees[2].id,
          actualReturnTime: today.hour(10).minute(40).second(0).toDate(),
          outsideDurationMinutes: 40,
          lateDurationMinutes: 0,
          status: 'returned',
        },
      ],
    });

    await createBookingWithMembers({
      reason: 'Lunch break outside',
      leaveTime: today.hour(12).minute(0).second(0).toDate(),
      expectedReturnTime: today.hour(13).minute(0).second(0).toDate(),
      members: [
        { employeeId: allEmployees[3].id, status: 'outside' },
        { employeeId: allEmployees[4].id, status: 'outside' },
      ],
    });

    await createBookingWithMembers({
      reason: 'Supply pickup',
      leaveTime: today.add(30, 'minute').second(0).toDate(),
      expectedReturnTime: today.add(1, 'hour').toDate(),
      members: [
        { employeeId: allEmployees[0].id, status: 'scheduled' },
        { employeeId: allEmployees[4].id, status: 'scheduled' },
      ],
    });
  }

  console.log('Seed completed successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
