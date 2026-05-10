const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get grades by student
router.get('/student/:studentId', authenticate, async (req, res) => {
  try {
    const grades = await prisma.grade.findMany({
      where: { studentId: parseInt(req.params.studentId) },
      include: { subject: true }
    });
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add grade - TEACHER & ADMIN
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), async (req, res) => {
  try {
    const { value, studentId, subjectId } = req.body;
    const grade = await prisma.grade.create({
      data: {
        value: parseFloat(value),
        studentId: parseInt(studentId),
        subjectId: parseInt(subjectId)
      },
      include: { subject: true, student: { include: { user: { select: { name: true } } } } }
    });
    res.json(grade);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete grade - ADMIN only
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    await prisma.grade.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;