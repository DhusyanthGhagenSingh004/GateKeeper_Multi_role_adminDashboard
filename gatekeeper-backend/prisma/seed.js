const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@gatekeeper.com' },
    update: { passwordHash, role: 'SUPER_ADMIN' },
    create: {
      name: 'Super Admin',
      email: 'admin@gatekeeper.com',
      passwordHash,
      role: 'SUPER_ADMIN',
    },
  });

  const manager1 = await prisma.user.upsert({
    where: { email: 'manager1@gatekeeper.com' },
    update: { passwordHash, role: 'MANAGER' },
    create: {
      name: 'Alice Manager',
      email: 'manager1@gatekeeper.com',
      passwordHash,
      role: 'MANAGER',
    },
  });

  const manager2 = await prisma.user.upsert({
    where: { email: 'manager2@gatekeeper.com' },
    update: { passwordHash, role: 'MANAGER' },
    create: {
      name: 'Bob Manager',
      email: 'manager2@gatekeeper.com',
      passwordHash,
      role: 'MANAGER',
    },
  });

  const staff1 = await prisma.user.upsert({
    where: { email: 'staff1@gatekeeper.com' },
    update: { passwordHash, role: 'STAFF' },
    create: {
      name: 'Charlie Staff',
      email: 'staff1@gatekeeper.com',
      passwordHash,
      role: 'STAFF',
    },
  });

  const staff2 = await prisma.user.upsert({
    where: { email: 'staff2@gatekeeper.com' },
    update: { passwordHash, role: 'STAFF' },
    create: {
      name: 'Diana Staff',
      email: 'staff2@gatekeeper.com',
      passwordHash,
      role: 'STAFF',
    },
  });

  const staff3 = await prisma.user.upsert({
    where: { email: 'staff3@gatekeeper.com' },
    update: { passwordHash, role: 'STAFF' },
    create: {
      name: 'Eve Staff',
      email: 'staff3@gatekeeper.com',
      passwordHash,
      role: 'STAFF',
    },
  });

  console.log('Seed data created successfully');
  console.log(`  Super Admin: admin@gatekeeper.com / password123`);
  console.log(`  Managers: manager1@gatekeeper.com, manager2@gatekeeper.com / password123`);
  console.log(`  Staff: staff1@gatekeeper.com, staff2@gatekeeper.com, staff3@gatekeeper.com / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
