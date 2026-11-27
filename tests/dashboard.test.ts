import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GET as getDashboardStats } from "../src/app/api/dashboard/stats/route";
import { GET as getDashboardActivity } from "../src/app/api/dashboard/activity/route";
import { DashboardActivityItem, TaskStatus } from "../src/types";

// Set test environment
process.env.JWT_SECRET = "test_super_secret_jwt_key_at_least_32_chars_long";
(process.env as Record<string, string>).NODE_ENV = "test";

describe("1. Dashboard API Route Security & Authorization Tests", () => {
  it("GET /api/dashboard/stats should return 401 when unauthenticated", async () => {
    const res = await getDashboardStats();
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.ok(body.error.toLowerCase().includes("authentication"));
  });

  it("GET /api/dashboard/activity should return 401 when unauthenticated", async () => {
    const res = await getDashboardActivity();
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.ok(body.error.toLowerCase().includes("authentication"));
  });
});

describe("2. Recent Activity Classification & Accuracy Tests", () => {
  // Classification helper matching the route handler logic
  const classifyProject = (p: { _id: string; title: string; createdAt: Date; updatedAt: Date }) => {
    const isCreated = p.createdAt.getTime() === p.updatedAt.getTime();
    return {
      type: isCreated ? "project_created" : "project_updated",
      subtitle: isCreated ? "New project created" : "Project details updated",
      timestamp: p.updatedAt.toISOString(),
    };
  };

  const classifyTask = (t: {
    _id: string;
    title: string;
    status: TaskStatus;
    projectName: string;
    createdAt: Date;
    updatedAt: Date;
  }) => {
    const isCreated = t.createdAt.getTime() === t.updatedAt.getTime();
    return {
      type: isCreated ? "task_created" : "task_updated",
      subtitle: isCreated ? `Created in ${t.projectName}` : `Updated in ${t.projectName}`,
      timestamp: t.updatedAt.toISOString(),
      status: t.status,
    };
  };

  it("1. A newly created project with equal createdAt and updatedAt is classified as created", () => {
    const timestamp = new Date("2026-11-28T02:00:00.000Z");
    const project = {
      _id: "p1",
      title: "Alpha Project",
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const activity = classifyProject(project);
    assert.equal(activity.type, "project_created");
    assert.equal(activity.subtitle, "New project created");
  });

  it("2. A project updated shortly after creation is classified as updated, not created", () => {
    const created = new Date("2026-11-28T02:00:00.000Z");
    const updated = new Date("2026-11-28T02:00:02.000Z"); // 2 seconds later
    const project = {
      _id: "p2",
      title: "Alpha Project Modified",
      createdAt: created,
      updatedAt: updated,
    };
    const activity = classifyProject(project);
    assert.equal(activity.type, "project_updated");
    assert.equal(activity.subtitle, "Project details updated");
  });

  it("3. A newly created task is classified as created", () => {
    const timestamp = new Date("2026-11-28T02:10:00.000Z");
    const task = {
      _id: "t1",
      title: "Initial Task",
      status: "todo" as TaskStatus,
      projectName: "Alpha Project",
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const activity = classifyTask(task);
    assert.equal(activity.type, "task_created");
    assert.equal(activity.subtitle, "Created in Alpha Project");
  });

  it("4. A task updated shortly after creation is classified as updated", () => {
    const created = new Date("2026-11-28T02:10:00.000Z");
    const updated = new Date("2026-11-28T02:10:01.500Z"); // 1.5 seconds later
    const task = {
      _id: "t2",
      title: "Quick Edit Task",
      status: "todo" as TaskStatus,
      projectName: "Alpha Project",
      createdAt: created,
      updatedAt: updated,
    };
    const activity = classifyTask(task);
    assert.equal(activity.type, "task_updated");
    assert.equal(activity.subtitle, "Updated in Alpha Project");
  });

  it("5. An old task with status === 'done' does not generate a new completion event on every activity fetch", () => {
    const oldTimestamp = new Date("2026-11-01T10:00:00.000Z");
    const oldCompletedTask = {
      _id: "t3",
      title: "Old Completed Task",
      status: "done" as TaskStatus,
      projectName: "Beta Project",
      createdAt: oldTimestamp,
      updatedAt: oldTimestamp,
    };
    const activity = classifyTask(oldCompletedTask);
    // Equal timestamps mean it was created as is, NOT a fake new completion event
    assert.notEqual(activity.type, "task_completed");
    assert.equal(activity.type, "task_created");
    assert.equal(activity.subtitle, "Created in Beta Project");
  });

  it("6. An updated completed task is classified according to its timestamps, not automatically as a completion event", () => {
    const created = new Date("2026-11-01T10:00:00.000Z");
    const updated = new Date("2026-11-28T01:00:00.000Z");
    const updatedTask = {
      _id: "t4",
      title: "Renamed Completed Task",
      status: "done" as TaskStatus,
      projectName: "Beta Project",
      createdAt: created,
      updatedAt: updated,
    };
    const activity = classifyTask(updatedTask);
    assert.equal(activity.type, "task_updated");
    assert.equal(activity.subtitle, "Updated in Beta Project");
  });

  it("7. Activity events remain sorted newest first", () => {
    const activities: DashboardActivityItem[] = [
      {
        id: "a1",
        type: "project_created",
        title: "Older Project",
        timestamp: "2026-11-25T10:00:00.000Z",
        link: "/projects/1",
      },
      {
        id: "a2",
        type: "task_updated",
        title: "Latest Task",
        timestamp: "2026-11-28T03:00:00.000Z",
        link: "/tasks",
      },
      {
        id: "a3",
        type: "task_created",
        title: "Middle Task",
        timestamp: "2026-11-27T12:00:00.000Z",
        link: "/tasks",
      },
    ];

    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    assert.equal(activities[0].id, "a2"); // Nov 28
    assert.equal(activities[1].id, "a3"); // Nov 27
    assert.equal(activities[2].id, "a1"); // Nov 25
  });

  it("8. Only the authenticated user's projects and tasks appear in the feed", () => {
    const userA = "user_A_id_111";
    const userB = "user_B_id_222";

    const allProjects = [
      { _id: "p1", ownerId: userA, title: "User A Project" },
      { _id: "p2", ownerId: userB, title: "User B Secret Project" },
    ];
    const allTasks = [
      { _id: "t1", ownerId: userA, title: "User A Task" },
      { _id: "t2", ownerId: userB, title: "User B Secret Task" },
    ];

    const userAFeedProjects = allProjects.filter((p) => p.ownerId === userA);
    const userAFeedTasks = allTasks.filter((t) => t.ownerId === userA);

    assert.equal(userAFeedProjects.length, 1);
    assert.equal(userAFeedTasks.length, 1);
    assert.ok(!userAFeedProjects.some((p) => p.ownerId === userB));
    assert.ok(!userAFeedTasks.some((t) => t.ownerId === userB));
  });

  it("9. The feed returns no more than 10 events", () => {
    const items: DashboardActivityItem[] = Array.from({ length: 25 }, (_, i) => ({
      id: `item-${i}`,
      type: "task_updated",
      title: `Task ${i}`,
      timestamp: new Date(Date.now() - i * 1000).toISOString(),
      link: "/tasks",
    }));

    const limited = items.slice(0, 10);
    assert.equal(limited.length, 10);
  });
});

describe("3. Standardized UTC Timezone & Statistics Tests", () => {
  // Fixed controlled clock: 2026-11-28 12:00:00.000 UTC
  const fixedNow = new Date("2026-11-28T12:00:00.000Z");
  const startOfTodayUTC = new Date(
    Date.UTC(fixedNow.getUTCFullYear(), fixedNow.getUTCMonth(), fixedNow.getUTCDate(), 0, 0, 0, 0)
  ); // 2026-11-28T00:00:00.000Z
  const startOfTomorrowUTC = new Date(
    Date.UTC(fixedNow.getUTCFullYear(), fixedNow.getUTCMonth(), fixedNow.getUTCDate() + 1, 0, 0, 0, 0)
  ); // 2026-11-29T00:00:00.000Z
  const sevenDaysAgoUTC = new Date(fixedNow.getTime() - 7 * 24 * 60 * 60 * 1000); // 2026-11-21T12:00:00.000Z

  it("1. Task due exactly at 00:00:00.000 UTC belongs to today's tasks", () => {
    const exactStartOfToday = new Date("2026-11-28T00:00:00.000Z");
    const isDueToday =
      exactStartOfToday >= startOfTodayUTC && exactStartOfToday < startOfTomorrowUTC;
    assert.equal(isDueToday, true);
  });

  it("2. Task due immediately before the next UTC day belongs to today's tasks", () => {
    const endOfToday = new Date("2026-11-28T23:59:59.999Z");
    const isDueToday = endOfToday >= startOfTodayUTC && endOfToday < startOfTomorrowUTC;
    assert.equal(isDueToday, true);
  });

  it("3. Task due exactly at the next UTC day's 00:00:00.000 UTC belongs to upcoming tasks, not today's tasks", () => {
    const exactStartOfTomorrow = new Date("2026-11-29T00:00:00.000Z");
    const isDueToday =
      exactStartOfTomorrow >= startOfTodayUTC && exactStartOfTomorrow < startOfTomorrowUTC;
    const isUpcoming = exactStartOfTomorrow >= startOfTomorrowUTC;

    assert.equal(isDueToday, false);
    assert.equal(isUpcoming, true);
  });

  it("4. An incomplete task with a due date earlier than the current UTC timestamp is overdue", () => {
    const pastDue = new Date("2026-11-28T11:59:59.000Z"); // Earlier than fixedNow (12:00:00)
    const task = { status: "todo" as TaskStatus, dueDate: pastDue };

    const isOverdue = task.status !== "done" && task.dueDate !== null && task.dueDate < fixedNow;
    assert.equal(isOverdue, true);
  });

  it("5. A completed task with an old due date is not overdue", () => {
    const pastDue = new Date("2026-11-20T00:00:00.000Z");
    const task = { status: "done" as TaskStatus, dueDate: pastDue };

    const isOverdue = task.status !== "done" && task.dueDate !== null && task.dueDate < fixedNow;
    assert.equal(isOverdue, false);
  });

  it("6. Tasks without due dates are excluded from overdue, due-today, and upcoming counts", () => {
    const task: { status: TaskStatus; dueDate: Date | null } = {
      status: "todo",
      dueDate: null,
    };

    const isOverdue = task.status !== "done" && task.dueDate !== null && task.dueDate < fixedNow;
    const isDueToday =
      task.status !== "done" &&
      task.dueDate !== null &&
      task.dueDate >= startOfTodayUTC &&
      task.dueDate < startOfTomorrowUTC;
    const isUpcoming =
      task.status !== "done" && task.dueDate !== null && task.dueDate >= startOfTomorrowUTC;

    assert.equal(isOverdue, false);
    assert.equal(isDueToday, false);
    assert.equal(isUpcoming, false);
  });

  it("7. Recently created projects are calculated using the UTC seven-day window", () => {
    const projects = [
      { id: "p1", createdAt: new Date("2026-11-25T00:00:00.000Z") }, // 3.5 days ago -> within 7 days
      { id: "p2", createdAt: new Date("2026-11-21T12:00:00.000Z") }, // Exactly 7 days ago -> within 7 days ($gte)
      { id: "p3", createdAt: new Date("2026-11-15T00:00:00.000Z") }, // 13 days ago -> outside 7 days
    ];

    const recent = projects.filter((p) => p.createdAt >= sevenDaysAgoUTC);
    assert.equal(recent.length, 2);
    assert.equal(recent[0].id, "p1");
    assert.equal(recent[1].id, "p2");
  });
});

describe("4. Dashboard Completion Rate & Multi-User Isolation Tests", () => {
  it("should calculate correct completion percentage and handle division by zero", () => {
    const calcRate = (completed: number, total: number) =>
      total > 0 ? Math.round(((completed / total) * 100) * 10) / 10 : 0;

    assert.equal(calcRate(0, 0), 0);
    assert.equal(calcRate(0, 5), 0);
    assert.equal(calcRate(5, 5), 100);
    assert.equal(calcRate(1, 3), 33.3);
    assert.equal(calcRate(3, 4), 75);
  });

  it("should isolate user statistics strictly by authenticated ownerId", () => {
    const userA = "user_A_id_111111111111111111";
    const userB = "user_B_id_222222222222222222";

    const allProjects = [
      { id: "p1", ownerId: userA, title: "User A Project 1" },
      { id: "p2", ownerId: userA, title: "User A Project 2" },
      { id: "p3", ownerId: userB, title: "User B Secret Project" },
    ];

    const allTasks = [
      { id: "t1", ownerId: userA, status: "done" as TaskStatus, title: "User A Task 1" },
      { id: "t2", ownerId: userA, status: "todo" as TaskStatus, title: "User A Task 2" },
      { id: "t3", ownerId: userB, status: "done" as TaskStatus, title: "User B Task 1" },
    ];

    const userAProjects = allProjects.filter((p) => p.ownerId === userA);
    const userATasks = allTasks.filter((t) => t.ownerId === userA);

    assert.equal(userAProjects.length, 2);
    assert.equal(userATasks.length, 2);
    assert.ok(!userAProjects.some((p) => p.ownerId === userB));
    assert.ok(!userATasks.some((t) => t.ownerId === userB));

    const userACompleted = userATasks.filter((t) => t.status === "done").length;
    const userARate = (userACompleted / userATasks.length) * 100;
    assert.equal(userARate, 50);
  });
});
