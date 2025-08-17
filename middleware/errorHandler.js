const winston = require("winston");

// Configure Winston logger
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "ai-career-advisor" },
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

// Custom error class for API errors
class ApiError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    timestamp: new Date().toISOString(),
  });

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    const message = "Resource not found";
    error = new ApiError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} already exists`;
    error = new ApiError(message, 400);
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    error = new ApiError(message, 400);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    const message = "Invalid token";
    error = new ApiError(message, 401);
  }

  if (err.name === "TokenExpiredError") {
    const message = "Token expired";
    error = new ApiError(message, 401);
  }

  // Rate limiting errors
  if (err.status === 429) {
    const message = "Too many requests, please try again later";
    error = new ApiError(message, 429);
  }

  // Network errors
  if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND") {
    const message = "Service temporarily unavailable";
    error = new ApiError(message, 503);
  }

  // Timeout errors
  if (err.code === "ETIMEDOUT") {
    const message = "Request timeout";
    error = new ApiError(message, 408);
  }

  // Default error
  if (!error.statusCode) {
    error.statusCode = 500;
    error.message = "Internal server error";
  }

  // Send error response
  res.status(error.statusCode).json({
    success: false,
    error: {
      message: error.message,
      statusCode: error.statusCode,
      status: error.status,
      ...(process.env.NODE_ENV === "development" && {
        stack: error.stack,
        details: err,
      }),
    },
    timestamp: new Date().toISOString(),
    path: req.url,
    method: req.method,
  });
};

// 404 handler for undefined routes
const notFound = (req, res, next) => {
  const error = new ApiError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Validation error formatter
const formatValidationErrors = (errors) => {
  return errors.map((error) => ({
    field: error.path,
    message: error.message,
    value: error.value,
  }));
};

// Rate limiting error handler
const handleRateLimitError = (req, res) => {
  res.status(429).json({
    success: false,
    error: {
      message: "Too many requests, please try again later",
      statusCode: 429,
      retryAfter: Math.ceil(process.env.RATE_LIMIT_WINDOW_MS / 1000),
    },
  });
};

// Database connection error handler
const handleDatabaseError = (err) => {
  logger.error("Database connection error:", {
    message: err.message,
    code: err.code,
    timestamp: new Date().toISOString(),
  });

  // In production, you might want to send alerts
  if (process.env.NODE_ENV === "production") {
    // TODO: Send alert to monitoring service
    console.log("Database error alert should be sent");
  }
};

// API timeout handler
const handleTimeout = (req, res, next) => {
  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      res.status(408).json({
        success: false,
        error: {
          message: "Request timeout",
          statusCode: 408,
        },
      });
    }
  }, process.env.REQUEST_TIMEOUT || 30000);

  res.on("finish", () => {
    clearTimeout(timeout);
  });

  next();
};

module.exports = {
  ApiError,
  errorHandler,
  notFound,
  asyncHandler,
  formatValidationErrors,
  handleRateLimitError,
  handleDatabaseError,
  handleTimeout,
  logger,
};
