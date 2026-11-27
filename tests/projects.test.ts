import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createProjectSchema,
  updateProjectSchema,
  isValidObjectId,
} from "../src/schemas/project";
import { GET as getProjects, POST as createProjectHandler } from "../src/app/api/projects/route";
import {
  GET as getProjectById,
  PATCH as patchProject,
  DELETE as deleteProjectHandler,
} from "../src/app/api/projects/[id]/route";
import { NextRequest } from "next/server";

// Set environment for test
process.env.JWT_SECRET = "test_super_secret_jwt_key_at_least_32_chars_long";
(process.env as Record<string, string>).NODE_ENV = "test";

describe("1. Project Zod Validation & Schema Tests", () => {
  it("should accept valid project creation input", () => {
    const valid = {
      title: "  Alpha Project  ",
      description: "A description of the alpha project",
    };
    const result = createProjectSchema.safeParse(valid);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.title, "Alpha Project");
      assert.equal(result.data.description, "A description of the alpha project");
    }
  });

  it("should reject project creation with empty title", () => {
    const emptyTitle = {
      title: "    ",
      description: "Description",
    };
    const result = createProjectSchema.safeParse(emptyTitle);
    assert.equal(result.success, false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "title");
      assert.ok(issue);
    }
  });

  it("should reject project creation with title longer than 150 characters", () => {
    const longTitle = {
      title: "a".repeat(151),
    };
    const result = createProjectSchema.safeParse(longTitle);
    assert.equal(result.success, false);
  });

  it("should reject project creation with description longer than 1000 characters", () => {
    const longDesc = {
      title: "Valid Title",
      description: "d".repeat(1001),
    };
    const result = createProjectSchema.safeParse(longDesc);
    assert.equal(result.success, false);
  });

  it("should accept valid update project input with only title", () => {
    const update = { title: "Updated Title" };
    const result = updateProjectSchema.safeParse(update);
    assert.equal(result.success, true);
  });

  it("should accept valid update project input with only description", () => {
    const update = { description: "Updated Description" };
    const result = updateProjectSchema.safeParse(update);
    assert.equal(result.success, true);
  });

  it("should reject empty update project input when neither field is provided", () => {
    const emptyUpdate = {};
    const result = updateProjectSchema.safeParse(emptyUpdate);
    assert.equal(result.success, false);
  });
});

describe("2. MongoDB ObjectId Validation Helper Tests", () => {
  it("should validate legitimate 24-character hex MongoDB ObjectId", () => {
    assert.equal(isValidObjectId("64b1f2e3d4c5b6a789012345"), true);
    assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  });

  it("should reject malformed or non-hex string IDs", () => {
    assert.equal(isValidObjectId("invalid-id"), false);
    assert.equal(isValidObjectId("12345"), false);
    assert.equal(isValidObjectId(""), false);
    assert.equal(isValidObjectId("64b1f2e3d4c5b6a78901234z"), false);
  });
});

describe("3. Project API Route Handlers Security & Ownership Tests", () => {
  it("GET /api/projects should return 401 when request is unauthenticated", async () => {
    const res = await getProjects();
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error, /Unauthorized/i);
  });

  it("POST /api/projects should return 401 when request is unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Project" }),
    });

    const res = await createProjectHandler(req);
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  it("GET /api/projects/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/projects/64b1f2e3d4c5b6a789012345");
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });

    const res = await getProjectById(req, { params });
    assert.equal(res.status, 401);
  });

  it("GET /api/projects/[id] with malformed ID should return 400 or 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/projects/not-an-id");
    const params = Promise.resolve({ id: "not-an-id" });

    const res = await getProjectById(req, { params });
    // Without auth cookie, unauthenticated check returns 401 first
    assert.ok(res.status === 401 || res.status === 400);
  });

  it("PATCH /api/projects/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/projects/64b1f2e3d4c5b6a789012345", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated Title" }),
    });
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });

    const res = await patchProject(req, { params });
    assert.equal(res.status, 401);
  });

  it("DELETE /api/projects/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/projects/64b1f2e3d4c5b6a789012345", {
      method: "DELETE",
    });
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });

    const res = await deleteProjectHandler(req, { params });
    assert.equal(res.status, 401);
  });
});
