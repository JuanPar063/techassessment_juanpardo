const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { requireAdmin } = require('../middlewares/authMiddleware');

router.get('/', requireAdmin, tableController.list);
router.post('/', requireAdmin, tableController.create);
router.patch('/:id', requireAdmin, tableController.update);
router.delete('/:id', requireAdmin, tableController.remove);

module.exports = router;
