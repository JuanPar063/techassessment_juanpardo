const prisma = require('../config/database');

async function getAllTables() {
  return prisma.table.findMany({ orderBy: { tableNumber: 'asc' } });
}

async function createTable({ tableNumber, capacity, location }) {
  const existing = await prisma.table.findUnique({ where: { tableNumber } });
  if (existing) {
    const err = new Error(`Mesa número ${tableNumber} ya existe`);
    err.statusCode = 409;
    throw err;
  }

  return prisma.table.create({ data: { tableNumber, capacity, location } });
}

async function updateTable(id, updates) {
  const table = await prisma.table.findUnique({ where: { id: parseInt(id) } });
  if (!table) {
    const err = new Error('Mesa no encontrada');
    err.statusCode = 404;
    throw err;
  }
  return prisma.table.update({ where: { id: parseInt(id) }, data: updates });
}

async function deleteTable(id) {
  await prisma.table.delete({ where: { id: parseInt(id) } });
  return { success: true };
}

module.exports = { getAllTables, createTable, updateTable, deleteTable };
