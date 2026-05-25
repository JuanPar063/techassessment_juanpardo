const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@surfer.local' },
    update: {},
    create: { email: 'admin@surfer.local', password: adminHash, name: 'Admin Surfer', phone: '3001234567', role: 'admin' },
  });
  console.log('✅ Admin: admin@surfer.local / admin123');

  // Mesas
  const tables = [
    { tableNumber: 1, capacity: 2, location: 'interior' },
    { tableNumber: 2, capacity: 2, location: 'interior' },
    { tableNumber: 3, capacity: 4, location: 'interior' },
    { tableNumber: 4, capacity: 4, location: 'terraza' },
    { tableNumber: 5, capacity: 4, location: 'terraza' },
    { tableNumber: 6, capacity: 6, location: 'terraza' },
    { tableNumber: 7, capacity: 6, location: 'terraza' },
    { tableNumber: 8, capacity: 8, location: 'terraza' },
    { tableNumber: 9, capacity: 10, location: 'terraza' },
    { tableNumber: 10, capacity: 12, location: 'terraza' },
  ];

  for (const t of tables) {
    await prisma.table.upsert({
      where: { tableNumber: t.tableNumber },
      update: {},
      create: t,
    });
  }
  console.log(`✅ ${tables.length} mesas creadas`);

  // Disponibilidad (todos los días)
  const days = [
    { dayOfWeek: 0, openingTime: '11:30', closingTime: '22:00', lastReservationTime: '21:00' }, // Dom
    { dayOfWeek: 1, isOpen: false, openingTime: '11:30', closingTime: '23:00', lastReservationTime: '22:00' }, // Lun cerrado
    { dayOfWeek: 2, openingTime: '11:30', closingTime: '23:00', lastReservationTime: '22:00' },
    { dayOfWeek: 3, openingTime: '11:30', closingTime: '23:00', lastReservationTime: '22:00' },
    { dayOfWeek: 4, openingTime: '11:30', closingTime: '23:00', lastReservationTime: '22:00' },
    { dayOfWeek: 5, openingTime: '11:30', closingTime: '23:30', lastReservationTime: '22:30' }, // Vie
    { dayOfWeek: 6, openingTime: '11:00', closingTime: '23:30', lastReservationTime: '22:30' }, // Sáb
  ];

  for (const d of days) {
    await prisma.availability.upsert({
      where: { dayOfWeek: d.dayOfWeek },
      update: {},
      create: { ...d, turnoMinutesInterval: 30, averageReservationDuration: 90, isOpen: d.isOpen ?? true },
    });
  }
  console.log('✅ Disponibilidad configurada (Lunes cerrado)');

  console.log('\n🏖️  Seed completado. Inicia el servidor con: npm run dev');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
