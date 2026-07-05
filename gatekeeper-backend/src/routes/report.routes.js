const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const reportController = require('../controllers/report.controller');

const router = Router();

router.get('/', authenticate, requirePermission('reports', 'view'), reportController.list);

module.exports = router;
