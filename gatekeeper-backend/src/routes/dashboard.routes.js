
const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const dashboardController = require('../controllers/dashboard.controller');

const router = Router();

router.get('/summary', authenticate, requirePermission('dashboard', 'view'), dashboardController.getSummary);

module.exports = router;

