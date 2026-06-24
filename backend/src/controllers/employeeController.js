import prisma from '../utils/prisma.js';

function generateEin() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `EMP-${num}`;
}

export async function getEmployees(req, res) {
  try {
    const { search = '', status = '', page = '1', limit = '10' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { ein: { contains: search } },
        { designation: { contains: search } },
      ];
    }
    if (status) where.status = status;

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.employee.count({ where }),
    ]);

    res.json({
      data: employees,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getEmployee(req, res) {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: parseInt(req.params.id, 10) },
      include: {
        bookingMembers: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { booking: true },
        },
      },
    });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createEmployee(req, res) {
  try {
    const { ein, name, designation, status = 'active' } = req.body;
    if (!name || !designation) {
      return res.status(400).json({ error: 'Name and designation required' });
    }

    let finalEin = ein;
    if (!finalEin) {
      let unique = false;
      while (!unique) {
        finalEin = generateEin();
        const exists = await prisma.employee.findUnique({ where: { ein: finalEin } });
        if (!exists) unique = true;
      }
    }

    const employee = await prisma.employee.create({
      data: { ein: finalEin, name, designation, status },
    });
    res.status(201).json(employee);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'EIN already exists' });
    res.status(500).json({ error: err.message });
  }
}

export async function updateEmployee(req, res) {
  try {
    const { name, designation, status, ein } = req.body;
    const employee = await prisma.employee.update({
      where: { id: parseInt(req.params.id, 10) },
      data: { ...(name && { name }), ...(designation && { designation }), ...(status && { status }), ...(ein && { ein }) },
    });
    res.json(employee);
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Employee not found' });
    res.status(500).json({ error: err.message });
  }
}

export async function deleteEmployee(req, res) {
  try {
    await prisma.employee.delete({ where: { id: parseInt(req.params.id, 10) } });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Employee not found' });
    res.status(500).json({ error: err.message });
  }
}

export async function getActiveEmployees(req, res) {
  try {
    const employees = await prisma.employee.findMany({
      where: { status: 'active' },
      orderBy: { name: 'asc' },
    });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
