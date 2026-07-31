const errorHandler = (err, req, res, next) => {
  console.error('[ERROR MIDDLEWARE]', err);
  
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      message: 'Database Validation Error',
      errors: err.errors.map(e => e.message)
    });
  }

  if (err instanceof Error && err.message.includes('MulterError')) {
    return res.status(400).json({
      message: 'File Upload Error',
      error: err.message
    });
  }

  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
