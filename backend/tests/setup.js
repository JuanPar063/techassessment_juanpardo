const prisma = require('../src/config/database');

beforeAll(async () => {
  // Limpiar BD de test antes de correr
  await prisma.auditLog.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.table.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.user.deleteMany();

  // Seed: mesas disponibles
  await prisma.table.createMany({
    data: [
      { tableNumber: 1, capacity: 2, location: 'interior' },
      { tableNumber: 2, capacity: 4, location: 'interior' },
      { tableNumber: 3, capacity: 4, location: 'terraza' },
      { tableNumber: 4, capacity: 6, location: 'terraza' },
      { tableNumber: 5, capacity: 8, location: 'terraza' },
    ],
  });

  // Seed: disponibilidad todos los días
  const days = [0, 1, 2, 3, 4, 5, 6];
  for (const day of days) {
    await prisma.availability.upsert({
      where: { dayOfWeek: day },
      update: {},
      create: {
        dayOfWeek: day,
        openingTime: '11:30',
        closingTime: '23:00',
        lastReservationTime: '22:00',
        turnoMinutesInterval: 30,
        averageReservationDuration: 90,
        isOpen: true,
      },
    });
  }
});

afterAll(async () => {
  await prisma.auditLog.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.table.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});
