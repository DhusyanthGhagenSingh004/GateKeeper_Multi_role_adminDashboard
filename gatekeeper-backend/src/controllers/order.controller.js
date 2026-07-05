const orderService = require('../services/order.service');
const { createOrderSchema, updateOrderSchema, updateStatusSchema } = require('../validators/order.schema');

async function create(req, res, next) {
  try {
    const data = createOrderSchema.parse(req.body);
    const order = await orderService.create(data, req.user.id);
    res.status(201).json(order);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const result = await orderService.list(req.query);
    res.json(result);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const order = await orderService.getById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = updateOrderSchema.parse(req.body);
    const order = await orderService.update(req.params.id, data);
    res.json(order);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { status } = updateStatusSchema.parse(req.body);
    const order = await orderService.updateStatus(req.params.id, status);
    res.json(order);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.errors[0].message });
    }
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await orderService.remove(req.params.id);
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
}

module.exports = { create, list, getById, update, updateStatus, remove };
