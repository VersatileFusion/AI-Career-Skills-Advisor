const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

// Setup MongoDB Memory Server for testing
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

// Clean up after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany();
  }
});

// Clean up after all tests
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

// Test utilities
global.testUtils = {
  // Create a test user
  createTestUser: async (User, userData = {}) => {
    const defaultUser = {
      name: "Test User",
      email: "test@example.com",
      password: "TestPassword123!",
      role: "user",
      isEmailVerified: true,
    };

    const user = new User({ ...defaultUser, ...userData });
    await user.save();
    return user;
  },

  // Create a test roadmap
  createTestRoadmap: async (Roadmap, roadmapData = {}) => {
    const defaultRoadmap = {
      career: "Test Career",
      skills: [
        {
          name: "Test Skill",
          level: "Beginner",
          importance: "Essential",
        },
      ],
      aiGeneratedPlan: "Test plan for becoming a Test Career professional.",
      jobMarketData: {
        averageSalary: "$50,000",
        topLocations: ["Test City"],
        demandTrend: "Growing",
      },
      courseRecommendations: [
        {
          title: "Test Course",
          platform: "Test Platform",
          url: "https://test.com",
          skill: "Test Skill",
        },
      ],
      userId: "test-user",
    };

    const roadmap = new Roadmap({ ...defaultRoadmap, ...roadmapData });
    await roadmap.save();
    return roadmap;
  },

  // Generate JWT token for testing
  generateTestToken: (user) => {
    const jwt = require("jsonwebtoken");
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "test-secret-key",
      { expiresIn: "1h" }
    );
  },

  // Mock request object
  mockRequest: (data = {}) => {
    const req = {
      body: {},
      query: {},
      params: {},
      headers: {},
      user: null,
      ...data,
    };
    return req;
  },

  // Mock response object
  mockResponse: () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    res.cookie = jest.fn().mockReturnValue(res);
    res.clearCookie = jest.fn().mockReturnValue(res);
    res.setHeader = jest.fn().mockReturnValue(res);
    res.removeHeader = jest.fn().mockReturnValue(res);
    return res;
  },

  // Mock next function
  mockNext: () => jest.fn(),

  // Wait for async operations
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),

  // Clean up test data
  cleanupTestData: async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany();
    }
  },
};

// Mock environment variables for testing
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key";
process.env.JWT_EXPIRES_IN = "1h";

// Suppress console logs during tests unless explicitly enabled
if (process.env.LOG_LEVEL !== "debug") {
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
}
