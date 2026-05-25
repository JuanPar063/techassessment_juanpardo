const express = require('express');
const cors = require('cors');
const { CORS_ORIGIN } = require('./config/env');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth');
const reservationRoutes = require('./routes/reservations');
const tableRoutes = require('./routes/tables');
const availabilityRoutes = require('./routes/availability');
const healthRoutes = require('./routes/health');

const app = express();

// En desarrollo, permitir cualquier origen para pruebas en red local (celular, tablet, etc.)
const corsOptions = process.env.NODE_ENV === 'production'
  ? { origin: CORS_ORIGIN, credentials: true }
  : { origin: true, credentials: true };

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/availability', availabilityRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
