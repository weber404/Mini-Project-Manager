import { describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { signupSchema, loginSchema } from "../src/schemas/auth";
import { signToken, verifyToken, AUTH_COOKIE_NAME, TOKEN_EXPIRATION_SECONDS } from "../src/lib/jwt";
import { toSafeUser, getAuthCookieOptions } from "../src/lib/auth";
import mongoose from "mongoose";

// Set development secret for testing
process.env.JWT_SECRET = "test_super_secret_jwt_key_at_least_32_chars_long";
(process.env as Record<string, string>).NODE_ENV = "test";

describe("1. Signup Validation Tests", () => {
  it("should validate valid signup input successfully", () => {
    const validData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    };
    const result = signupSchema.safeParse(validData);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.email, "john@example.com");
      assert.equal(result.data.name, "John Doe");
    }
  });

  it("should normalize email to lowercase and trim whitespace", () => {
    const input = {
      name: "  Alice Smith  ",
      email: "  Alice.Smith@Example.COM  ",
      password: "securepassword",
    };
    const result = signupSchema.safeParse(input);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.email, "alice.smith@example.com");
      assert.equal(result.data.name, "Alice Smith");
    }
  });

  it("should reject signup with invalid email format", () => {
    const invalidData = {
      name: "Bad Email",
      email: "not-an-email",
      password: "password123",
    };
    const result = signupSchema.safeParse(invalidData);
    assert.equal(result.success, false);
    if (!result.success) {
      const emailError = result.error.issues.find((i) => i.path[0] === "email");
      assert.ok(emailError);
    }
  });

  it("should reject signup with password less than 6 characters", () => {
    const shortPassword = {
      name: "Short Pass",
      email: "short@example.com",
      password: "123",
    };
    const result = signupSchema.safeParse(shortPassword);
    assert.equal(result.success, false);
    if (!result.success) {
      const passError = result.error.issues.find((i) => i.path[0] === "password");
      assert.ok(passError);
      assert.match(passError.message, /at least 6 characters/i);
    }
  });

  it("should reject signup with empty name", () => {
    const emptyName = {
      name: "   ",
      email: "name@example.com",
      password: "password123",
    };
    const result = signupSchema.safeParse(emptyName);
    assert.equal(result.success, false);
  });
});

describe("2. Login Validation Tests", () => {
  it("should accept valid login input", () => {
    const validLogin = {
      email: "user@example.com",
      password: "mysecretpassword",
    };
    const result = loginSchema.safeParse(validLogin);
    assert.equal(result.success, true);
  });

  it("should reject login with invalid email", () => {
    const invalidLogin = {
      email: "invalid-email",
      password: "password123",
    };
    const result = loginSchema.safeParse(invalidLogin);
    assert.equal(result.success, false);
  });

  it("should reject login with empty password", () => {
    const missingPassword = {
      email: "user@example.com",
      password: "",
    };
    const result = loginSchema.safeParse(missingPassword);
    assert.equal(result.success, false);
  });
});

describe("3. Password Hashing and Comparison Tests", () => {
  it("should securely hash passwords and verify matching password", async () => {
    const plainPassword = "SuperSecurePassword987!";
    const hashedPassword = await bcrypt.hash(plainPassword, 12);

    assert.notEqual(hashedPassword, plainPassword);
    assert.ok(hashedPassword.startsWith("$2"));

    const matches = await bcrypt.compare(plainPassword, hashedPassword);
    assert.equal(matches, true);
  });

  it("should reject comparison with incorrect password", async () => {
    const plainPassword = "CorrectPassword123";
    const hashedPassword = await bcrypt.hash(plainPassword, 12);

    const matches = await bcrypt.compare("WrongPassword456", hashedPassword);
    assert.equal(matches, false);
  });
});

describe("4. JWT Generation and Verification Tests", () => {
  it("should sign and verify valid JWT token containing user details", () => {
    const mockUser = {
      userId: "64b1f2e3d4c5b6a789012345",
      email: "jwt.tester@example.com",
    };

    const token = signToken(mockUser);
    assert.ok(typeof token === "string");
    assert.ok(token.length > 20);

    const decoded = verifyToken(token);
    assert.ok(decoded);
    assert.equal(decoded.userId, mockUser.userId);
    assert.equal(decoded.email, mockUser.email);
  });

  it("should reject tampered or invalid JWT token", () => {
    const validToken = signToken({
      userId: "64b1f2e3d4c5b6a789012345",
      email: "tamper@example.com",
    });

    const tamperedToken = validToken.slice(0, -6) + "abcdef";
    const result = verifyToken(tamperedToken);
    assert.equal(result, null);
  });

  it("should reject completely malformed string as token", () => {
    const result = verifyToken("not.a.real.jwt.token");
    assert.equal(result, null);
  });
});

describe("5. Cookie Security and Safe Profile Helper Tests", () => {
  it("should configure secure HttpOnly cookie settings", () => {
    const options = getAuthCookieOptions();
    assert.equal(options.httpOnly, true);
    assert.equal(options.sameSite, "lax");
    assert.equal(options.path, "/");
    assert.equal(options.maxAge, TOKEN_EXPIRATION_SECONDS);
    assert.equal(AUTH_COOKIE_NAME, "auth_token");
  });

  it("should convert user document to safe user profile without exposing password", () => {
    const mockUserDoc = {
      _id: new mongoose.Types.ObjectId("64b1f2e3d4c5b6a789012345"),
      name: "Safe Profile User",
      email: "safeprofile@example.com",
      password: "$2a$12$hashedpasswordthatmustneverappearinapireplies",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const safe = toSafeUser(mockUserDoc as any);

    assert.equal(safe._id, "64b1f2e3d4c5b6a789012345");
    assert.equal(safe.name, "Safe Profile User");
    assert.equal(safe.email, "safeprofile@example.com");
    assert.equal(safe.createdAt, "2026-01-01T00:00:00.000Z");
    // Assert that password property is never present on the safe user profile
    assert.equal("password" in safe, false);
    assert.equal((safe as unknown as Record<string, unknown>).password, undefined);
  });
});
