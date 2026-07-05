const prisma = require('../config/prisma');

async function logAudit({ userId, action, resourceType, resourceId, metadata, ipAddress }) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      resourceType,
      resourceId,
      metadata: metadata || undefined,
      ipAddress,
    },
  });
}

module.exports = { logAudit };
