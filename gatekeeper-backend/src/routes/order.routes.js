const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const orderController = require('../controllers/order.controller');

const router = Router();

router.post('/', authenticate, requirePermission('orders', 'create'), orderController.create);
router.get('/', authenticate, requirePermission('orders', 'view'), orderController.list);
router.get('/:id', authenticate, requirePermission('orders', 'view'), orderController.getById);
router.put('/:id', authenticate, requirePermission('orders', 'edit'), orderController.update);
router.patch('/:id/status', authenticate, requirePermission('orders', 'edit'), orderController.updateStatus);
router.delete('/:id', authenticate, requirePermission('orders', 'delete'), orderController.remove);

module.exports = router;

