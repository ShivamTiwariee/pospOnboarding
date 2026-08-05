const errorHandler = (err, req, res, next) => {
  console.error('[ERROR MIDDLEWARE]', err);
  
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      message: 'Database Validation Error',
      errors: err.errors.map(e => e.message)
    });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      message: 'File Upload Error: The uploaded file exceeds the maximum allowed size limit (100 MB for videos, 5 MB for documents).'
    });
  }

  if (err instanceof Error && (err.message.includes('MulterError') || err.name === 'MulterError' || err.code?.startsWith('LIMIT_'))) {
    return res.status(400).json({
      message: 'File Upload Error',
      error: err.message || err.code
    });
  }

  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
