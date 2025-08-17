const request = require("supertest");
const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const authRoutes = require("../routes/auth");

// Create test app
const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

describe("Authentication Routes", () => {
  beforeEach(async () => {
    await testUtils.cleanupTestData();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const userData = {
        name: "John Doe",
        email: "john@example.com",
        password: "SecurePass123!",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.name).toBe(userData.name);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.token).toBeDefined();

      // Verify user was saved to database
      const savedUser = await User.findOne({ email: userData.email });
      expect(savedUser).toBeDefined();
      expect(savedUser.name).toBe(userData.name);
      expect(savedUser.password).not.toBe(userData.password); // Should be hashed
    });

    it("should fail with invalid email format", async () => {
      const userData = {
        name: "John Doe",
        email: "invalid-email",
        password: "SecurePass123!",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
    });

    it("should fail with weak password", async () => {
      const userData = {
        name: "John Doe",
        email: "john@example.com",
        password: "weak",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
    });

    it("should fail if user already exists", async () => {
      // Create first user
      const userData = {
        name: "John Doe",
        email: "john@example.com",
        password: "SecurePass123!",
      };

      await request(app).post("/api/auth/register").send(userData).expect(201);

      // Try to register same email again
      const response = await request(app)
        .post("/api/auth/register")
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("User with this email already exists");
    });
  });

  describe("POST /api/auth/login", () => {
    let testUser;

    beforeEach(async () => {
      testUser = await testUtils.createTestUser(User);
    });

    it("should login successfully with valid credentials", async () => {
      const loginData = {
        email: "test@example.com",
        password: "TestPassword123!",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it("should fail with invalid email", async () => {
      const loginData = {
        email: "nonexistent@example.com",
        password: "TestPassword123!",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid credentials");
    });

    it("should fail with invalid password", async () => {
      const loginData = {
        email: "test@example.com",
        password: "WrongPassword123!",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid credentials");
    });

    it("should lock account after multiple failed attempts", async () => {
      const loginData = {
        email: "test@example.com",
        password: "WrongPassword123!",
      };

      // Attempt login 5 times with wrong password
      for (let i = 0; i < 5; i++) {
        await request(app).post("/api/auth/login").send(loginData).expect(401);
      }

      // Next attempt should be locked
      const response = await request(app)
        .post("/api/auth/login")
        .send(loginData)
        .expect(423);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Account is locked");
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should logout successfully", async () => {
      const response = await request(app).post("/api/auth/logout").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Logout successful");
    });
  });

  describe("GET /api/auth/me", () => {
    let testUser;
    let authToken;

    beforeEach(async () => {
      testUser = await testUtils.createTestUser(User);
      authToken = testUtils.generateTestToken(testUser);
    });

    it("should get user profile with valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.user.password).toBeUndefined();
    });

    it("should fail without token", async () => {
      const response = await request(app).get("/api/auth/me").expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Access denied. No token provided.");
    });

    it("should fail with invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid token.");
    });
  });
});

describe("User Model", () => {
  beforeEach(async () => {
    await testUtils.cleanupTestData();
  });

  it("should hash password before saving", async () => {
    const userData = {
      name: "Test User",
      email: "test@example.com",
      password: "TestPassword123!",
    };

    const user = new User(userData);
    await user.save();

    expect(user.password).not.toBe(userData.password);
    expect(user.password).toHaveLength(60); // bcrypt hash length
  });

  it("should validate email format", async () => {
    const userData = {
      name: "Test User",
      email: "invalid-email",
      password: "TestPassword123!",
    };

    const user = new User(userData);

    try {
      await user.save();
      fail("Should have thrown validation error");
    } catch (error) {
      expect(error.name).toBe("ValidationError");
      expect(error.message).toContain("Please enter a valid email");
    }
  });

  it("should validate password strength", async () => {
    const userData = {
      name: "Test User",
      email: "test@example.com",
      password: "weak",
    };

    const user = new User(userData);

    try {
      await user.save();
      fail("Should have thrown validation error");
    } catch (error) {
      expect(error.name).toBe("ValidationError");
      expect(error.message).toContain(
        "Password must be at least 8 characters long"
      );
    }
  });

  it("should generate valid JWT token", async () => {
    const user = await testUtils.createTestUser(User);
    const token = user.generateAuthToken();

    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3); // JWT has 3 parts
  });

  it("should compare passwords correctly", async () => {
    const user = await testUtils.createTestUser(User);

    const isCorrect = await user.comparePassword("TestPassword123!");
    const isIncorrect = await user.comparePassword("WrongPassword");

    expect(isCorrect).toBe(true);
    expect(isIncorrect).toBe(false);
  });
});
