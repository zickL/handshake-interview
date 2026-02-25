require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Endpoint to fetch all students
app.get('/index', async (req, res) => {
  try {
    const students = await prisma.student.findMany();
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint to create a new student
app.post('/students', async (req, res) => {
  const { firstName, lastName } = req.body;
  try {
    const newStudent = await prisma.student.create({
      data: {
        first_name: firstName,
        last_name: lastName,
        //email: email || null,
        //gpa: gpa ? parseFloat(gpa) : null,
      }
    });
    res.json(newStudent);
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  
  // Optional: Run seed check on startup
  try {
    const count = await prisma.student.count();
    if (count === 0) {
      console.log('Database empty, seeding...');
    }
  } catch (e) {
    console.error('Database connection error:', e);
  }
});
