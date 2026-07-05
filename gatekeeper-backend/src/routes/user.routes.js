const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const userController = require('../controllers/user.controller');

const router = Router();

router.get('/', authenticate, requirePermission('users', 'view'), userController.list);
router.post('/', authenticate, requirePermission('users', 'create'), userController.create);
router.get('/:id', authenticate, requirePermission('users', 'view'), userController.getById);
router.put('/:id', authenticate, requirePermission('users', 'edit'), userController.update);
router.patch('/:id/role', authenticate, requirePermission('users', 'manage_roles'), userController.changeRole);
router.patch('/:id/status', authenticate, requirePermission('users', 'activate_deactivate'), userController.toggleStatus);
router.delete('/:id', authenticate, requirePermission('users', 'delete'), userController.remove);

module.exports = router;
