function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';

  // Prisma unique constraint
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Resource already exists', field: err.meta?.target });
  }
  // Prisma not found
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Resource not found' });
  }

  if (status >= 500) {
    console.error('[ERROR]', err.message, err.stack);
  }

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
