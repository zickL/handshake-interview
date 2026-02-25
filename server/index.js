require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/index', async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: {check_in_time: 'desc'}
    });
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/checkin', async (req, res) => {
  const { firstName, lastName, email, major } = req.body;
  if (!firstName || !lastName || !email || !major){
    return res.status(400).json({error: 'All fields are required'});
  }
  if(!email.endsWith('.edu')){
    return res.status(400).json({error: 'Email must be a valid .edu address'});
  }
  try {
    const existing = await prisma.student.findUnique({
      where: {email}
    });
    let student;
    if(existing){
      student = await prisma.student.update({
        where: {email},
        data: {
          check_in_time: new Date(),
          check_in_count: { increment : 1}
        }
      });
    }else {
      student = await prisma.student.create({
        data:{
          first_name: firstName,
          last_name: lastName,
          email,
          major,
          check_in_count: 1
        }
      });
    }
    res.json(student);
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

app.get('/major', async (req, res) => {
  try {
    const response = await fetch('https://ios-interview.joinhandshake-internal.com/majors');
    const data = await response.json();

    // Normalize to string array regardless of external API shape
    let raw = Array.isArray(data) ? data : (Array.isArray(data?.majors) ? data.majors : []);
    const majors = raw.map((item) =>
      typeof item === 'string' ? item : item?.name ?? String(item)
    );
    return res.json(majors);
  } catch(error) {
    console.error('Failed to fetch majors:', error);
    res.status(500).json({ error: 'Failed to fetch majors' });
  }
});

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
