const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const settingsController = require('../controllers/settings.controller');

const router = Router();

router.get('/', authenticate, requirePermission('settings', 'view'), settingsController.get);
router.put('/', authenticate, requirePermission('settings', 'edit'), settingsController.update);

module.exports = router;
