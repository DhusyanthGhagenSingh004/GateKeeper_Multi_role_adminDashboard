const { z } = require('zod');

const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['SUPER_ADMIN', 'MANAGER', 'STAFF']),
});

const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100).optional(),
  email: z.string().trim().toLowerCase().email('Valid email is required').optional(),
});

const updateRoleSchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'MANAGER', 'STAFF']),
});

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

module.exports = { createUserSchema, updateUserSchema, updateRoleSchema, updateStatusSchema };
