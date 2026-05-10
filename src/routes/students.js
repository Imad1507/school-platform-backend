const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();
const prisma = new PrismaClient();

// Get all students - ADMIN & TEACHER
router.get('/', authenticate, authorize('ADMIN', 'TEACHER'), async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        class: true,
        parent: { include: { user: { select: { name: true, email: true } } } }
      }
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student by id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        class: true,
        grades: { include: { subject: true } },
        absences: { include: { subject: true } }
      }
    });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create student - ADMIN only
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, email, password, classId, parentId } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: 'STUDENT' }
    });

    const student = await prisma.student.create({
      data: {
        userId: user.id,
        classId: parseInt(classId),
        parentId: parentId ? parseInt(parentId) : null
      },
      include: {
        user: { select: { name: true, email: true } },
        class: true
      }
    });

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete student - ADMIN only
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    if (!student) return res.status(404).json({ error: 'Student not found' });

    await prisma.student.delete({ where: { id: parseInt(req.params.id) } });
    await prisma.user.delete({ where: { id: student.userId } });

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;