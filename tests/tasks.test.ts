import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from "../src/schemas/task";
import { GET as getTasks, POST as createTaskHandler } from "../src/app/api/tasks/route";
import {
  GET as getTaskById,
  PATCH as patchTask,
  DELETE as deleteTaskHandler,
} from "../src/app/api/tasks/[id]/route";
import { NextRequest } from "next/server";

// Set test environment
process.env.JWT_SECRET = "test_super_secret_jwt_key_at_least_32_chars_long";
(process.env as Record<string, string>).NODE_ENV = "test";

describe("1. Task Zod Validation & Schema Tests", () => {
  it("should validate and accept valid task creation input", () => {
    const valid = {
      title: "  Design landing page mockups  ",
      description: "Prepare Figma drafts",
      status: "in-progress" as const,
      projectId: "64b1f2e3d4c5b6a789012345",
      dueDate: "2026-12-01",
    };
    const result = createTaskSchema.safeParse(valid);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.title, "Design landing page mockups");
      assert.equal(result.data.status, "in-progress");
      assert.equal(result.data.dueDate, "2026-12-01");
    }
  });

  it("should default status to 'todo' and dueDate to null when omitted", () => {
    const minimal = {
      title: "Minimal Task",
      projectId: "64b1f2e3d4c5b6a789012345",
    };
    const result = createTaskSchema.safeParse(minimal);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.status, "todo");
      assert.equal(result.data.dueDate, null);
    }
  });

  it("should reject task creation with empty title", () => {
    const invalid = {
      title: "   ",
      projectId: "64b1f2e3d4c5b6a789012345",
    };
    const result = createTaskSchema.safeParse(invalid);
    assert.equal(result.success, false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "title");
      assert.ok(issue);
    }
  });

  it("should reject task creation with invalid status", () => {
    const invalidStatus = {
      title: "Valid Title",
      projectId: "64b1f2e3d4c5b6a789012345",
      status: "completed", // not an allowed status
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = createTaskSchema.safeParse(invalidStatus as any);
    assert.equal(result.success, false);
  });

  it("should reject task creation with invalid dueDate format", () => {
    const invalidDate = {
      title: "Valid Title",
      projectId: "64b1f2e3d4c5b6a789012345",
      dueDate: "not-a-valid-date",
    };
    const result = createTaskSchema.safeParse(invalidDate);
    assert.equal(result.success, false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "dueDate");
      assert.ok(issue);
    }
  });

  it("should reject task creation with malformed projectId", () => {
    const invalidProjectId = {
      title: "Valid Title",
      projectId: "invalid-mongo-id",
    };
    const result = createTaskSchema.safeParse(invalidProjectId);
    assert.equal(result.success, false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "projectId");
      assert.ok(issue);
    }
  });

  it("should accept valid task update input", () => {
    const validUpdate = {
      status: "done" as const,
    };
    const result = updateTaskSchema.safeParse(validUpdate);
    assert.equal(result.success, true);
  });

  it("should reject empty task update when no fields provided", () => {
    const emptyUpdate = {};
    const result = updateTaskSchema.safeParse(emptyUpdate);
    assert.equal(result.success, false);
  });
});

describe("2. Task Query Parameters Validation Tests", () => {
  it("should validate and apply default query parameters", () => {
    const query = {};
    const result = taskQuerySchema.safeParse(query);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.status, "all");
      assert.equal(result.data.projectId, "all");
      assert.equal(result.data.sortBy, "dueDate-asc");
    }
  });

  it("should accept valid status filter and sorting option", () => {
    const query = {
      status: "in-progress",
      sortBy: "dueDate-desc",
      projectId: "64b1f2e3d4c5b6a789012345",
    };
    const result = taskQuerySchema.safeParse(query);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.status, "in-progress");
      assert.equal(result.data.sortBy, "dueDate-desc");
      assert.equal(result.data.projectId, "64b1f2e3d4c5b6a789012345");
    }
  });

  it("should reject invalid status in query parameters", () => {
    const query = { status: "pending" };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = taskQuerySchema.safeParse(query as any);
    assert.equal(result.success, false);
  });
});

describe("3. Task API Route Handlers Security & Ownership Tests", () => {
  it("GET /api/tasks should return 401 when request is unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks");
    const res = await getTasks(req);
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error, /Unauthorized/i);
  });

  it("POST /api/tasks should return 401 when request is unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Test Task",
        projectId: "64b1f2e3d4c5b6a789012345",
      }),
    });
    const res = await createTaskHandler(req);
    assert.equal(res.status, 401);
  });

  it("GET /api/tasks/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks/64b1f2e3d4c5b6a789012345");
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });
    const res = await getTaskById(req, { params });
    assert.equal(res.status, 401);
  });

  it("GET /api/tasks/[id] with malformed ID should return 400 or 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks/invalid-task-id");
    const params = Promise.resolve({ id: "invalid-task-id" });
    const res = await getTaskById(req, { params });
    assert.ok(res.status === 400 || res.status === 401);
  });

  it("PATCH /api/tasks/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks/64b1f2e3d4c5b6a789012345", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });
    const res = await patchTask(req, { params });
    assert.equal(res.status, 401);
  });

  it("DELETE /api/tasks/[id] should return 401 when unauthenticated", async () => {
    const req = new NextRequest("http://localhost:3000/api/tasks/64b1f2e3d4c5b6a789012345", {
      method: "DELETE",
    });
    const params = Promise.resolve({ id: "64b1f2e3d4c5b6a789012345" });
    const res = await deleteTaskHandler(req, { params });
    assert.equal(res.status, 401);
  });
});

describe("4. Task Sorting and Date Handling Logic Tests", () => {
  it("should sort tasks with due dates in chronological order and nulls at the end", () => {
    const mockTasks = [
      { id: "1", dueDate: null },
      { id: "2", dueDate: "2026-12-15T00:00:00.000Z" },
      { id: "3", dueDate: "2026-11-30T00:00:00.000Z" },
      { id: "4", dueDate: null },
      { id: "5", dueDate: "2026-12-01T00:00:00.000Z" },
    ];

    const sorted = [...mockTasks].sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    assert.equal(sorted[0].id, "3"); // Nov 30
    assert.equal(sorted[1].id, "5"); // Dec 1
    assert.equal(sorted[2].id, "2"); // Dec 15
    assert.equal(sorted[3].dueDate, null);
    assert.equal(sorted[4].dueDate, null);
  });
});
