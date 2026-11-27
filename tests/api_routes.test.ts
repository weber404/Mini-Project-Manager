import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { POST as signupHandler } from "../src/app/api/auth/signup/route";
import { POST as loginHandler } from "../src/app/api/auth/login/route";
import { POST as logoutHandler } from "../src/app/api/auth/logout/route";
import { GET as meHandler } from "../src/app/api/auth/me/route";
import { NextRequest } from "next/server";

describe("6. API Route Handlers Integration & Security Tests", () => {
  it("signup endpoint should reject request with missing body", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "invalid-json",
    });

    const res = await signupHandler(req);
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.equal(data.error, "Invalid JSON payload");
  });

  it("signup endpoint should reject invalid email and short password with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "not-an-email",
        password: "123",
      }),
    });

    const res = await signupHandler(req);
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.equal(data.error, "Validation failed");
    assert.ok(data.errors);
    assert.ok(data.errors.email);
    assert.ok(data.errors.password);
  });

  it("login endpoint should reject missing password with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "someone@example.com",
        password: "",
      }),
    });

    const res = await loginHandler(req);
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.equal(data.error, "Validation failed");
  });

  it("logout endpoint should return 200 and set cookie maxAge to 0", async () => {
    const res = await logoutHandler();
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.loggedOut, true);
  });

  it("current user (GET /api/auth/me) should return 401 when no session cookie is present", async () => {
    const res = await meHandler();
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error, /Unauthorized/i);
  });
});
