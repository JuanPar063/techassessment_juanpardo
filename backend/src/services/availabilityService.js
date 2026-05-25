const prisma = require('../config/database');

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

async function checkTableAvailability({ numberOfPeople, reservationDate, duration = 90, excludeReservationId = null }) {
  const slotStart = new Date(reservationDate);
  const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000);
  const bufferMs = 30 * 60 * 1000;

  const tables = await prisma.table.findMany({
    where: {
      capacity: { gte: numberOfPeople },
      status: { not: 'occupied' },
    },
  });

  const availableTables = [];
  for (const table of tables) {
    const whereClause = {
      tableId: table.id,
      status: { in: ['pending', 'confirmed'] },
      AND: [
        { reservationDate: { lt: new Date(slotEnd.getTime() + bufferMs) } },
        {
          reservationDate: {
            gt: new Date(slotStart.getTime() - duration * 60 * 1000 - bufferMs),
          },
        },
      ],
    };

    if (excludeReservationId) {
      whereClause.NOT = { id: parseInt(excludeReservationId) };
    }

    const conflict = await prisma.reservation.findFirst({
      where: whereClause,
    });
    if (!conflict) availableTables.push(table);
  }
  return availableTables;
}

async function getAvailableSlots({ date, numberOfPeople, excludeReservationId = null }) {
  const targetDate = new Date(date);
  const dayOfWeek = targetDate.getDay();

  const availability = await prisma.availability.findUnique({ where: { dayOfWeek } });
  if (!availability || !availability.isOpen) return [];

  const openMin = timeToMinutes(availability.openingTime);
  const lastMin = timeToMinutes(availability.lastReservationTime);
  const interval = availability.turnoMinutesInterval || 30;
  const duration = availability.averageReservationDuration || 90;

  const slots = [];
  for (let min = openMin; min <= lastMin; min += interval) {
    const slotTime = minutesToTime(min);
    const [h, m] = slotTime.split(':').map(Number);

    const slotDate = new Date(targetDate);
    slotDate.setHours(h, m, 0, 0);

    if (slotDate <= new Date()) continue;

    const available = await checkTableAvailability({
      numberOfPeople,
      reservationDate: slotDate,
      duration,
      excludeReservationId,
    });

    if (available.length > 0) {
      slots.push({ time: slotTime, availableTables: available.length });
    }
  }
  return slots;
}

async function getRestaurantAvailability() {
  const records = await prisma.availability.findMany({ orderBy: { dayOfWeek: 'asc' } });
  return records;
}

async function updateAvailability({ dayOfWeek, openingTime, closingTime, lastReservationTime, isOpen }) {
  if (timeToMinutes(openingTime) >= timeToMinutes(closingTime)) {
    const err = new Error('Hora de apertura debe ser antes de cierre');
    err.statusCode = 400;
    throw err;
  }

  return prisma.availability.upsert({
    where: { dayOfWeek },
    update: { openingTime, closingTime, lastReservationTime, isOpen },
    create: { dayOfWeek, openingTime, closingTime, lastReservationTime, isOpen },
  });
}

module.exports = { checkTableAvailability, getAvailableSlots, getRestaurantAvailability, updateAvailability };
