function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  console.error('Error:', err);

  const env = process.env.NODE_ENV || 'development';

  res.status(statusCode).json({
    error: message,
    ...(env === 'development' && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
