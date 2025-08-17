const redis = require("redis");
const { promisify } = require("util");

// Redis client configuration
let redisClient = null;
let getAsync = null;
let setAsync = null;
let delAsync = null;
let expireAsync = null;

// Initialize Redis connection
const initializeRedis = async () => {
  try {
    if (process.env.REDIS_URL) {
      redisClient = redis.createClient({
        url: process.env.REDIS_URL,
        retry_strategy: (options) => {
          if (options.error && options.error.code === "ECONNREFUSED") {
            return new Error("The server refused the connection");
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            return new Error("Retry time exhausted");
          }
          if (options.attempt > 10) {
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        },
      });

      redisClient.on("error", (err) => {
        console.error("Redis Client Error:", err);
      });

      redisClient.on("connect", () => {
        console.log("✅ Connected to Redis");
      });

      await redisClient.connect();

      // Promisify Redis commands
      getAsync = promisify(redisClient.get).bind(redisClient);
      setAsync = promisify(redisClient.set).bind(redisClient);
      delAsync = promisify(redisClient.del).bind(redisClient);
      expireAsync = promisify(redisClient.expire).bind(redisClient);
    } else {
      console.log("⚠️ Redis not configured, caching disabled");
    }
  } catch (error) {
    console.error("❌ Redis connection failed:", error.message);
    console.log("⚠️ Running without Redis caching");
  }
};

// Cache middleware
const cache = (duration = 300) => {
  return async (req, res, next) => {
    if (!redisClient || !getAsync) {
      return next();
    }

    try {
      // Create cache key from request
      const key = `cache:${req.method}:${req.originalUrl}:${JSON.stringify(
        req.query
      )}:${JSON.stringify(req.body)}`;

      // Try to get cached response
      const cachedResponse = await getAsync(key);

      if (cachedResponse) {
        const parsed = JSON.parse(cachedResponse);
        res.json(parsed);
        return;
      }

      // Store original send method
      const originalSend = res.json;

      // Override send method to cache response
      res.json = function (data) {
        // Cache the response
        if (redisClient && setAsync) {
          setAsync(key, JSON.stringify(data), "EX", duration).catch((err) =>
            console.error("Cache set error:", err)
          );
        }

        // Call original send method
        originalSend.call(this, data);
      };

      next();
    } catch (error) {
      console.error("Cache middleware error:", error);
      next();
    }
  };
};

// Cache specific data with custom key
const cacheData = async (key, data, duration = 300) => {
  if (!redisClient || !setAsync) {
    return false;
  }

  try {
    await setAsync(key, JSON.stringify(data), "EX", duration);
    return true;
  } catch (error) {
    console.error("Cache data error:", error);
    return false;
  }
};

// Get cached data
const getCachedData = async (key) => {
  if (!redisClient || !getAsync) {
    return null;
  }

  try {
    const data = await getAsync(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Get cached data error:", error);
    return null;
  }
};

// Delete cached data
const deleteCachedData = async (key) => {
  if (!redisClient || !delAsync) {
    return false;
  }

  try {
    await delAsync(key);
    return true;
  } catch (error) {
    console.error("Delete cached data error:", error);
    return false;
  }
};

// Clear cache by pattern
const clearCacheByPattern = async (pattern) => {
  if (!redisClient) {
    return false;
  }

  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(
        `Cleared ${keys.length} cache entries matching pattern: ${pattern}`
      );
    }
    return true;
  } catch (error) {
    console.error("Clear cache by pattern error:", error);
    return false;
  }
};

// Cache warming for frequently accessed data
const warmCache = async () => {
  if (!redisClient) {
    return;
  }

  try {
    // Cache common career data
    const commonCareers = [
      "Data Scientist",
      "Software Engineer",
      "Web Developer",
      "DevOps Engineer",
      "Product Manager",
    ];

    for (const career of commonCareers) {
      const key = `career:${career.toLowerCase().replace(/\s+/g, "-")}`;
      const existing = await getCachedData(key);

      if (!existing) {
        // Cache placeholder data
        await cacheData(
          key,
          {
            career,
            cached: true,
            timestamp: new Date().toISOString(),
          },
          3600
        ); // 1 hour
      }
    }

    console.log("✅ Cache warming completed");
  } catch (error) {
    console.error("Cache warming error:", error);
  }
};

// Cache statistics
const getCacheStats = async () => {
  if (!redisClient) {
    return {
      connected: false,
      message: "Redis not configured",
    };
  }

  try {
    const info = await redisClient.info();
    const keys = await redisClient.dbSize();

    return {
      connected: true,
      keys,
      info: info.split("\r\n").reduce((acc, line) => {
        const [key, value] = line.split(":");
        if (key && value) {
          acc[key] = value;
        }
        return acc;
      }, {}),
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message,
    };
  }
};

// Memory-based fallback cache (when Redis is not available)
const memoryCache = new Map();
const memoryCacheTTL = new Map();

const setMemoryCache = (key, data, duration = 300) => {
  memoryCache.set(key, data);
  memoryCacheTTL.set(key, Date.now() + duration * 1000);

  // Clean up expired entries
  setTimeout(() => {
    memoryCache.delete(key);
    memoryCacheTTL.delete(key);
  }, duration * 1000);
};

const getMemoryCache = (key) => {
  const ttl = memoryCacheTTL.get(key);
  if (ttl && Date.now() < ttl) {
    return memoryCache.get(key);
  }

  // Clean up expired entry
  memoryCache.delete(key);
  memoryCacheTTL.delete(key);
  return null;
};

// Hybrid cache middleware (Redis + Memory fallback)
const hybridCache = (duration = 300) => {
  return async (req, res, next) => {
    const key = `cache:${req.method}:${req.originalUrl}:${JSON.stringify(
      req.query
    )}:${JSON.stringify(req.body)}`;

    try {
      // Try Redis first
      if (redisClient && getAsync) {
        const cachedResponse = await getAsync(key);
        if (cachedResponse) {
          const parsed = JSON.parse(cachedResponse);
          res.json(parsed);
          return;
        }
      }

      // Fallback to memory cache
      const memoryCached = getMemoryCache(key);
      if (memoryCached) {
        res.json(memoryCached);
        return;
      }

      // Store original send method
      const originalSend = res.json;

      // Override send method to cache response
      res.json = function (data) {
        // Cache in Redis
        if (redisClient && setAsync) {
          setAsync(key, JSON.stringify(data), "EX", duration).catch((err) =>
            console.error("Redis cache set error:", err)
          );
        }

        // Cache in memory as fallback
        setMemoryCache(key, data, duration);

        // Call original send method
        originalSend.call(this, data);
      };

      next();
    } catch (error) {
      console.error("Hybrid cache middleware error:", error);
      next();
    }
  };
};

module.exports = {
  initializeRedis,
  cache,
  cacheData,
  getCachedData,
  deleteCachedData,
  clearCacheByPattern,
  warmCache,
  getCacheStats,
  hybridCache,
  setMemoryCache,
  getMemoryCache,
};
