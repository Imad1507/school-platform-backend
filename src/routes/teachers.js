const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();
const prisma = new PrismaClient();

// Get all teachers - ADMIN only
router.get('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        subjects: { include: { class: true } }
      }
    });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create teacher - ADMIN only
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: 'TEACHER' }
    });

    const teacher = await prisma.teacher.create({
      data: { userId: user.id },
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete teacher - ADMIN only
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

    await prisma.teacher.delete({ where: { id: parseInt(req.params.id) } });
    await prisma.user.delete({ where: { id: teacher.userId } });

    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;