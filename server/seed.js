require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.student.count();
  if (count === 0) {
    console.log('Seeding database...');
    await prisma.student.createMany({
      data: [
        {
          first_name: 'Jim',
          last_name: 'Hawkins',
          check_in_time: new Date('2021-02-15T19:35:00Z'),
          
        },
        {
          first_name: 'Sally',
          last_name: 'Ride',
          check_in_time: new Date('2021-02-18T16:39:00Z')
        },
      ],
    });
    console.log('Seeding completed.');
  } else {
    console.log('Database already seeded.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
