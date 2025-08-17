const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const compression = require("compression");

// Rate limiting configuration
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      error: {
        message: message || "Too many requests, please try again later",
        statusCode: 429,
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: {
          message: message || "Too many requests, please try again later",
          statusCode: 429,
          retryAfter: Math.ceil(windowMs / 1000),
        },
      });
    },
  });
};

// General rate limiting
const generalLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // limit each IP to 100 requests per windowMs
  "Too many requests from this IP, please try again after 15 minutes"
);

// Auth rate limiting (stricter)
const authLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // limit each IP to 5 requests per windowMs
  "Too many authentication attempts, please try again after 15 minutes"
);

// API rate limiting
const apiLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  50, // limit each IP to 50 requests per windowMs
  "Too many API requests, please try again after 15 minutes"
);

// Job search rate limiting
const jobSearchLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  30, // limit each IP to 30 requests per windowMs
  "Too many job search requests, please try again after 15 minutes"
);

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
    ];

    // Add production domains here
    if (process.env.NODE_ENV === "production") {
      allowedOrigins.push(
        process.env.FRONTEND_URL,
        process.env.ALLOWED_ORIGINS?.split(",") || []
      );
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "X-API-Key",
  ],
};

// Helmet security configuration
const helmetConfig = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
};

// Compression configuration
const compressionConfig = {
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers["x-no-compression"]) {
      return false;
    }
    return compression.filter(req, res);
  },
};

// Security headers middleware
const securityHeaders = (req, res, next) => {
  // Remove X-Powered-By header
  res.removeHeader("X-Powered-By");

  // Add custom security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "geolocation=(), microphone=(), camera=()"
  );

  // Add request ID for tracking
  req.requestId = req.headers["x-request-id"] || generateRequestId();
  res.setHeader("X-Request-ID", req.requestId);

  next();
};

// Generate unique request ID
const generateRequestId = () => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Input sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Sanitize query parameters
  if (req.query) {
    Object.keys(req.query).forEach((key) => {
      if (typeof req.query[key] === "string") {
        req.query[key] = req.query[key]
          .replace(/[<>]/g, "") // Remove potential HTML tags
          .trim();
      }
    });
  }

  // Sanitize body parameters
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === "string") {
        req.body[key] = req.body[key]
          .replace(/[<>]/g, "") // Remove potential HTML tags
          .trim();
      }
    });
  }

  next();
};

// Request size limiting
const requestSizeLimit = (req, res, next) => {
  const contentLength = parseInt(req.headers["content-length"] || "0");
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      error: {
        message: "Request entity too large",
        statusCode: 413,
        maxSize: "10MB",
      },
    });
  }

  next();
};

// API key validation middleware
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers["x-api-key"];

  // Skip validation for public routes
  const publicRoutes = [
    "/health",
    "/api/jobs/test",
    "/api/auth/login",
    "/api/auth/register",
  ];
  if (publicRoutes.includes(req.path)) {
    return next();
  }

  // Validate API key if required
  if (process.env.REQUIRE_API_KEY === "true" && !apiKey) {
    return res.status(401).json({
      success: false,
      error: {
        message: "API key required",
        statusCode: 401,
      },
    });
  }

  if (apiKey && process.env.API_KEY && apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: {
        message: "Invalid API key",
        statusCode: 401,
      },
    });
  }

  next();
};

// Logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms - ${req.ip}`
    );
  });

  next();
};

module.exports = {
  generalLimiter,
  authLimiter,
  apiLimiter,
  jobSearchLimiter,
  corsOptions,
  helmetConfig,
  compressionConfig,
  securityHeaders,
  sanitizeInput,
  requestSizeLimit,
  validateApiKey,
  requestLogger,
};
