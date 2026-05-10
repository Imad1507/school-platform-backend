const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get absences by student
router.get('/student/:studentId', authenticate, async (req, res) => {
  try {
    const absences = await prisma.absence.findMany({
      where: { studentId: parseInt(req.params.studentId) },
      include: { subject: true }
    });
    res.json(absences);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add absence - TEACHER & ADMIN
router.post('/', authenticate, authorize('ADMIN', 'TEACHER'), async (req, res) => {
  try {
    const { date, justified, studentId, subjectId } = req.body;
    const absence = await prisma.absence.create({
      data: {
        date: new Date(date),
        justified: justified || false,
        studentId: parseInt(studentId),
        subjectId: parseInt(subjectId)
      },
      include: { subject: true, student: { include: { user: { select: { name: true } } } } }
    });
    res.json(absence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update absence justified status - ADMIN only
router.patch('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const absence = await prisma.absence.update({
      where: { id: parseInt(req.params.id) },
      data: { justified: req.body.justified }
    });
    res.json(absence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete absence - ADMIN only
router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    await prisma.absence.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Absence deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;