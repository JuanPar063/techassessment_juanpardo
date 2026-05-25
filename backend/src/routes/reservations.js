const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authMiddleware, optionalAuth } = require('../middlewares/authMiddleware');

// Sin autenticación
router.get('/availability', reservationController.getAvailable);
router.post('/', optionalAuth, reservationController.create);

// Con autenticación
router.get('/', authMiddleware, reservationController.list);
router.get('/:id', authMiddleware, reservationController.getById);
router.patch('/:id', authMiddleware, reservationController.update);
router.delete('/:id', authMiddleware, reservationController.cancel);

module.exports = router;
