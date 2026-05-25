const express = require('express');
const router = express.Router();
const prisma = require('../config/database');

router.get('/', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      database: 'connected',
    });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

module.exports = router;
