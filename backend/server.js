const app = require('./src/app');
const { PORT } = require('./src/config/env');
const prisma = require('./src/config/database');

const server = app.listen(PORT, () => {
  console.log(`🏖️  Surfer Grill API running on http://localhost:${PORT}`);
  console.log(`📡 Health: http://localhost:${PORT}/health`);
});

async function gracefulShutdown(signal) {
  console.log(`\n${signal} received. Shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
