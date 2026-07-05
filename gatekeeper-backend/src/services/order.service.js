const prisma = require('../config/prisma');
const { listQuerySchema } = require('../validators/order.schema');

const ORDER_SELECT = {
  id: true,
  orderNumber: true,
  customerName: true,
  customerEmail: true,
  status: true,
  amount: true,
  createdAt: true,
  updatedAt: true,
  createdBy: { select: { id: true, name: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
};

const ALLOWED_SORT_FIELDS = ['createdAt', 'amount', 'customerName', 'status'];

async function generateOrderNumber() {
  const count = await prisma.order.count();
  const padded = String(count + 1).padStart(5, '0');
  return `ORD-${padded}`;
}

async function create(data, createdById) {
  const orderNumber = await generateOrderNumber();

  const order = await prisma.order.create({
    data: {
      orderNumber,
      customerName:  data.customerName,
      customerEmail: data.customerEmail,
      amount:        data.amount,
      status:        data.status || 'PENDING',
      createdById,
      assignedToId:  data.assignedToId || null,
    },
    select: ORDER_SELECT,
  });

  return order;
}

async function list(rawQuery) {
  const query = listQuerySchema.parse(rawQuery);
  const { page, limit, search, status, sortBy, sortOrder } = query;

  const where = {};

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { customerName: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status) {
    where.status = status;
  }

  const orderField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  const orderDir = sortOrder === 'asc' ? 'asc' : 'desc';

  const [data, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { [orderField]: orderDir },
      skip: (page - 1) * limit,
      take: limit,
      select: ORDER_SELECT,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    select: ORDER_SELECT,
  });
  return order;
}

async function update(id, data) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    const error = new Error('Order not found');
    error.statusCode = 404;
    error.isOperational = true;
    throw error;
  }

  const updateData = {};
  if (data.customerName !== undefined) updateData.customerName = data.customerName;
  if (data.customerEmail !== undefined) updateData.customerEmail = data.customerEmail;
  if (data.amount !== undefined) updateData.amount = data.amount;
  if (data.assignedToId !== undefined) updateData.assignedToId = data.assignedToId;
  if (data.status !== undefined) updateData.status = data.status;

  const updated = await prisma.order.update({
    where: { id },
    data: updateData,
    select: ORDER_SELECT,
  });

  return updated;
}

async function updateStatus(id, status) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    const error = new Error('Order not found');
    error.statusCode = 404;
    error.isOperational = true;
    throw error;
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    select: ORDER_SELECT,
  });

  return updated;
}

async function remove(id) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    const error = new Error('Order not found');
    error.statusCode = 404;
    error.isOperational = true;
    throw error;
  }

  await prisma.order.delete({ where: { id } });
}

module.exports = { create, list, getById, update, updateStatus, remove };
