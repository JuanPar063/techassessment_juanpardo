const express = require('express');
const router = express.Router();
const availabilityController = require('../controllers/availabilityController');
const { requireAdmin } = require('../middlewares/authMiddleware');

router.get('/', availabilityController.get);
router.patch('/:dayOfWeek', requireAdmin, availabilityController.update);

module.exports = router;
