
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || err.status || res.statusCode;

  if (!statusCode || statusCode < 400) {
    statusCode = 500;
  }

  let message = err.message || 'Internal server error.';

  // Handle malformed JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  }

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = 'Database validation failed.';
  }

  // Handle duplicate database entries
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'A record with this information already exists.';
  }

  // Hide internal server details in production
  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error.';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export { notFound, errorHandler };
