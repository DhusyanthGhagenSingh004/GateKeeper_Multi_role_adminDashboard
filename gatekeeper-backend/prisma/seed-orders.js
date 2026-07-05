const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();

  const orders = [
    { customerName: 'Acme Corp', customerEmail: 'billing@acme.com', amount: 1500.00, status: 'PENDING', assignedToId: users.find(u => u.role === 'MANAGER')?.id },
    { customerName: 'Globex Inc', customerEmail: 'orders@globex.com', amount: 2750.50, status: 'PROCESSING', assignedToId: users.find(u => u.role === 'MANAGER')?.id },
    { customerName: 'Initech', customerEmail: 'support@initech.com', amount: 800.75, status: 'COMPLETED', assignedToId: users.find(u => u.role === 'STAFF')?.id },
    { customerName: 'Hooli', customerEmail: 'sales@hooli.com', amount: 4200.00, status: 'CANCELLED', assignedToId: null },
    { customerName: 'Stark Industries', customerEmail: 'inventory@stark.com', amount: 9999.99, status: 'PENDING', assignedToId: users.find(u => u.role === 'STAFF')?.id },
    { customerName: 'Wayne Enterprises', customerEmail: 'procurement@wayne.com', amount: 3200.00, status: 'PROCESSING', assignedToId: null },
    { customerName: 'Umbrella Corp', customerEmail: 'logistics@umbrella.com', amount: 1800.00, status: 'COMPLETED', assignedToId: users.find(u => u.role === 'MANAGER')?.id },
    { customerName: 'Cyberdyne Systems', customerEmail: 'rnd@cyberdyne.com', amount: 5500.00, status: 'CANCELLED', assignedToId: null },
    { customerName: 'Oscorp', customerEmail: 'contact@oscorp.com', amount: 275.50, status: 'PENDING', assignedToId: users.find(u => u.role === 'SUPER_ADMIN')?.id },
    { customerName: 'Massive Dynamic', customerEmail: 'info@massive.com', amount: 12500.00, status: 'PROCESSING', assignedToId: null },
    { customerName: 'Soylent Corp', customerEmail: 'orders@soylent.com', amount: 3400.00, status: 'COMPLETED', assignedToId: users.find(u => u.role === 'STAFF')?.id },
    { customerName: 'Wonka Industries', customerEmail: 'sales@wonka.com', amount: 920.00, status: 'PENDING', assignedToId: null },
  ];

  for (const o of orders) {
    await prisma.order.create({
      data: {
        orderNumber: `ORD-${String(Math.floor(Math.random() * 90000) + 10000)}`,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        amount: o.amount,
        status: o.status,
        createdById: users.find(u => u.role === 'SUPER_ADMIN').id,
        assignedToId: o.assignedToId,
      },
    });
  }

  console.log(`Seeded ${orders.length} orders`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
