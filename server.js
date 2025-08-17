const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
require("dotenv").config();

// Import middleware
const {
  errorHandler,
  notFound,
  handleTimeout,
} = require("./middleware/errorHandler");
const {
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
} = require("./middleware/security");
const { initializeRedis, hybridCache } = require("./middleware/cache");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Redis cache
initializeRedis();

// Security middleware
app.use(helmet(helmetConfig));
app.use(compression(compressionConfig));
app.use(securityHeaders);
app.use(sanitizeInput);
app.use(requestSizeLimit);
app.use(validateApiKey);

// CORS configuration
app.use(cors(corsOptions));

// Request logging
app.use(morgan("combined"));

// Body parsing middleware
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// Static files with caching
app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: "1d",
    etag: true,
    lastModified: true,
  })
);

// Rate limiting
app.use(generalLimiter);
app.use("/api/auth", authLimiter);
app.use("/api", apiLimiter);
app.use("/api/jobs", jobSearchLimiter);

// Request timeout handling
app.use(handleTimeout);

// MongoDB Connection with enhanced error handling
const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/ai-career-advisor";

    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferMaxEntries: 0,
      bufferCommands: false,
    });

    console.log("✅ Connected to MongoDB");

    // Handle MongoDB connection events
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MongoDB disconnected");
    });

    mongoose.connection.on("reconnected", () => {
      console.log("✅ MongoDB reconnected");
    });
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    console.log(
      "⚠️ Running in demo mode without database. Some features may be limited."
    );
  }
};

// Connect to database
connectDB();

// Import routes
const authRoutes = require("./routes/auth");
const jobRoutes = require("./routes/jobs");
const courseRoutes = require("./routes/courses");
const roadmapRoutes = require("./routes/roadmaps");

// Health check endpoint with enhanced information
app.get("/health", async (req, res) => {
  try {
    const healthData = {
      status: "OK",
      timestamp: new Date().toISOString(),
      message: "AI Career Advisor is running",
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      mongodb:
        mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
      redis: "Checking...", // Will be updated if Redis is available
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        arch: process.arch,
      },
    };

    // Check Redis status if available
    try {
      const { getCacheStats } = require("./middleware/cache");
      const redisStats = await getCacheStats();
      healthData.redis = redisStats.connected ? "Connected" : "Disconnected";
    } catch (error) {
      healthData.redis = "Not configured";
    }

    res.json(healthData);
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      timestamp: new Date().toISOString(),
      message: "Health check failed",
      error: error.message,
    });
  }
});

// Cache status endpoint
app.get("/cache/status", async (req, res) => {
  try {
    const { getCacheStats } = require("./middleware/cache");
    const stats = await getCacheStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get cache status",
      error: error.message,
    });
  }
});

// Test page endpoint
app.get("/test", (req, res) => {
  res.sendFile(path.join(__dirname, "test.html"));
});

// API Routes with caching
app.use("/api/auth", authRoutes);
app.use("/api/jobs", hybridCache(300), jobRoutes); // Cache job data for 5 minutes
app.use("/api/courses", hybridCache(600), courseRoutes); // Cache course data for 10 minutes
app.use("/api/roadmaps", hybridCache(1800), roadmapRoutes); // Cache roadmap data for 30 minutes

// Serve the main HTML file for all routes (SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 404 handler
app.use(notFound);

// Error handling middleware
app.use(errorHandler);

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  mongoose.connection.close(() => {
    console.log("MongoDB connection closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  mongoose.connection.close(() => {
    console.log("MongoDB connection closed");
    process.exit(0);
  });
});

// Unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  process.exit(1);
});

// Uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Open http://localhost:${PORT} in your browser`);
  console.log(`🔒 Security features: ${helmetConfig ? "Enabled" : "Disabled"}`);
  console.log(
    `💾 Caching: ${
      process.env.REDIS_URL ? "Redis Enabled" : "Memory Cache Only"
    }`
  );
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
});

// Server timeout
server.timeout = 30000; // 30 seconds

module.exports = app;
