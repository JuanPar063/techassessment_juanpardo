const { PrismaClient } = require('@prisma/client');
const { NODE_ENV, DATABASE_TEST_URL, DATABASE_URL } = require('./env');

const databaseUrl = NODE_ENV === 'test' ? DATABASE_TEST_URL || DATABASE_URL : DATABASE_URL;

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
  log: NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

module.exports = prisma;
