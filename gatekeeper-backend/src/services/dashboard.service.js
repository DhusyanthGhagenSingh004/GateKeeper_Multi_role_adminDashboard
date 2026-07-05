const prisma = require('../config/prisma');

async function getDashboardSummary(user) {
  const role = user.role;

  const [totalOrders, pendingOrders, completedOrders, recentOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'COMPLETED' } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        status: true,
        amount: true,
        createdAt: true,
      },
    }),
  ]);

  const result = {
    totalOrders,
    pendingOrders,
    completedOrders,
    recentOrders,
  };

  if (role === 'SUPER_ADMIN') {
    result.totalUsers = await prisma.user.count();
  }

  return result;
}

module.exports = { getDashboardSummary };
