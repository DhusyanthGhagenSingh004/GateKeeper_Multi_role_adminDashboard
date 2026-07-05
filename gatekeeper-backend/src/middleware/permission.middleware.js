const { can } = require('../config/permissions');
const { logAudit } = require('../services/audit.service');

function requirePermission(resource, action) {
  return async (req, res, next) => {
    if (can(req.user.role, resource, action)) {
      return next();
    }

    try {
      await logAudit({
        userId: req.user.id,
        action: 'PERMISSION_DENIED',
        resourceType: resource,
        metadata: { attemptedAction: action },
        ipAddress: req.ip,
      });
    } catch (auditErr) {
      console.error('Audit log failed:', auditErr);
    }

    return res.status(403).json({
      error: 'You do not have permission to perform this action.',
    });
  };
}

module.exports = { requirePermission };
