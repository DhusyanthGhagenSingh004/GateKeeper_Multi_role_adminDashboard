const { z } = require('zod');

const OrderStatusEnum = z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED']);

const createOrderSchema = z.object({
  customerName:  z.string().min(1, 'Customer name is required').max(200),
  customerEmail: z.string().email('Valid email is required'),
  amount:        z.number().positive('Amount must be positive'),
  assignedToId:  z.string().uuid('Invalid user ID').nullable().optional(),
  status:        OrderStatusEnum.default('PENDING'),
});

const updateOrderSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required').max(200).optional(),
  customerEmail: z.string().email('Valid email is required').optional(),
  amount: z.number().positive('Amount must be positive').optional(),
  assignedToId: z.string().uuid('Invalid user ID').nullable().optional(),
  status: OrderStatusEnum.optional(),
});

const updateStatusSchema = z.object({
  status: OrderStatusEnum,
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  status: OrderStatusEnum.optional(),
  sortBy: z.enum(['createdAt', 'amount', 'customerName', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = { createOrderSchema, updateOrderSchema, updateStatusSchema, listQuerySchema, OrderStatusEnum };

