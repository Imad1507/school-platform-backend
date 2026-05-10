const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all schools
router.get('/', authenticate, async (req, res) => {
  try {
    const schools = await prisma.school.findMany({
      include: { classes: true }
    });
    res.json(schools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create school - ADMIN only
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, address } = req.body;
    const school = await prisma.school.create({
      data: { name, address }
    });
    res.json(school);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create class inside school - ADMIN only
router.post('/:schoolId/classes', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { name } = req.body;
    const classRoom = await prisma.class.create({
      data: { name, schoolId: parseInt(req.params.schoolId) }
    });
    res.json(classRoom);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Create subject inside class - ADMIN only
router.post('/:schoolId/classes/:classId/subjects', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { name, teacherId } = req.body;
    const subject = await prisma.subject.create({
      data: {
        name,
        classId: parseInt(req.params.classId),
        teacherId: teacherId ? parseInt(teacherId) : null
      }
    });
    res.json(subject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;