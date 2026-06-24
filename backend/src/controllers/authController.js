import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    let admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) {
      const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        admin = await prisma.admin.create({
          data: { username: process.env.ADMIN_USERNAME, password: hashed },
        });
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });

    res.json({ token, user: { id: admin.id, username: admin.username } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function verify(req, res) {
  res.json({ user: req.user });
}
