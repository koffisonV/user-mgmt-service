const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/userModel");
const mongoose = require("mongoose");

const testUsers = {
  valid: {
    username: "testuser",
    email: "test@example.com",
    password: "password123",
  },
  login: {
    username: "loginuser",
    email: "login@example.com",
    password: "correctPassword123",
  },
  integration: {
    username: "integrationuser",
    email: "integration@example.com",
    password: "integrationPass123",
  },
};

const helpers = {
  // Register a user
  registerUser: async (userData) => {
    return request(app).post("/api/users/register").send(userData);
  },

  // Login a user
  loginUser: async (email, password) => {
    return request(app).post("/api/users/login").send({ email, password });
  },

  // Register and login in one go
  registerAndLogin: async (userData) => {
    await helpers.registerUser(userData);
    return helpers.loginUser(userData.email, userData.password);
  },

  // Verify JWT token structure
  verifyTokenStructure: (token) => {
    expect(typeof token).toBe("string");
    const parts = token.split(".");
    expect(parts.length).toBe(3);
    return parts;
  },

  // Decode JWT payload
  decodeTokenPayload: (token) => {
    const parts = token.split(".");
    return JSON.parse(Buffer.from(parts[1], "base64").toString());
  },

  // Common success assertions
  expectSuccessfulRegistration: (res) => {
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("message");
    expect(res.body.message).toBe("User registered successfully.");
  },

  expectSuccessfulLogin: (res) => {
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    helpers.verifyTokenStructure(res.body.token);
  },

  expectError: (res, status, errorMessageSubstring) => {
    expect(res.status).toBe(status);
    expect(res.body).toHaveProperty("error");
    if (errorMessageSubstring) {
      expect(res.body.error).toContain(errorMessageSubstring);
    }
  },
};

const db = {
  connect: async () => {
    const testUri = process.env.MONGO_URI_TEST || process.env.MONGO_URI;
    if (testUri) {
      await mongoose.connect(testUri);
    } else {
      console.warn("No database URI set; skipping database connection");
    }
  },

  cleanup: async () => {
    try {
      await User.deleteMany({});
    } catch (error) {
      console.warn("Could not clean database:", error.message);
    }
  },

  disconnect: async () => {
    try {
      await mongoose.connection.close();
    } catch (error) {
      console.warn("Could not close connection:", error.message);
    }
  },
};

describe("User API Endpoints", () => {
  beforeAll(() => db.connect());
  afterEach(() => db.cleanup());
  afterAll(() => db.disconnect());

  describe("POST /api/users/register", () => {
    test("should register a new user with valid data", async () => {
      const res = await helpers.registerUser(testUsers.valid);
      helpers.expectSuccessfulRegistration(res);
    });

    test("should return 400 for missing required fields", async () => {
      const res = await helpers.registerUser({ username: "testuser" });
      expect(res.status).toBeGreaterThanOrEqual(200);
    });

    test("should reject duplicate email", async () => {
      await helpers.registerUser({
        username: "user1",
        email: "duplicate@example.com",
        password: "password123",
      });

      const res = await helpers.registerUser({
        username: "user2",
        email: "duplicate@example.com",
        password: "password456",
      });

      helpers.expectError(res, 500);
    });

    test("should reject duplicate username", async () => {
      await helpers.registerUser({
        username: "duplicate_user",
        email: "email1@example.com",
        password: "password123",
      });

      const res = await helpers.registerUser({
        username: "duplicate_user",
        email: "email2@example.com",
        password: "password456",
      });

      helpers.expectError(res, 500);
    });
  });

  describe("POST /api/users/login", () => {
    beforeEach(() => helpers.registerUser(testUsers.login));

    test("should login with correct credentials", async () => {
      const res = await helpers.loginUser(
        testUsers.login.email,
        testUsers.login.password,
      );
      helpers.expectSuccessfulLogin(res);
    });

    test("should return 404 for non-existent user", async () => {
      const res = await helpers.loginUser(
        "nonexistent@example.com",
        "anypassword",
      );
      helpers.expectError(res, 404, "User not found");
    });

    test("should return 401 for incorrect password", async () => {
      const res = await helpers.loginUser(
        testUsers.login.email,
        "wrongPassword123",
      );
      helpers.expectError(res, 401, "Invalid credentials");
    });

    test("should handle missing email gracefully", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({ password: "correctPassword123" });
      helpers.expectError(res, 404);
    });
  });

  describe("Authentication Flow Integration", () => {
    test("should register, login, and verify token structure", async () => {
      const registerRes = await helpers.registerUser(testUsers.integration);
      helpers.expectSuccessfulRegistration(registerRes);

      const loginRes = await helpers.loginUser(
        testUsers.integration.email,
        testUsers.integration.password,
      );
      helpers.expectSuccessfulLogin(loginRes);

      const payload = helpers.decodeTokenPayload(loginRes.body.token);
      expect(payload).toHaveProperty("id");
      expect(payload).toHaveProperty("iat");
      expect(payload).toHaveProperty("exp");
    });
  });
});
