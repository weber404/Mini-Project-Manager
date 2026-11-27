import { NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Task from "@/models/Task";
import Project from "@/models/Project";
import { getAuthenticatedUser } from "@/lib/auth";
import { createTaskSchema, taskQuerySchema } from "@/schemas/task";
import { successResponse, errorResponse } from "@/lib/api-response";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const { searchParams } = new URL(req.url);
    const queryInput = {
      status: searchParams.get("status") || "all",
      projectId: searchParams.get("projectId") || "all",
      sortBy: searchParams.get("sortBy") || "dueDate-asc",
    };

    const validationResult = taskQuerySchema.safeParse(queryInput);
    if (!validationResult.success) {
      return errorResponse("Invalid query parameters", 400);
    }

    const { status, projectId, sortBy } = validationResult.data;

    await connectDB();

    // Strict user scoping: every query is filtered by authenticated ownerId
    const filter: Record<string, unknown> = {
      ownerId: user._id,
    };

    if (status && status !== "all") {
      filter.status = status;
    }

    if (projectId && projectId !== "all") {
      filter.projectId = new mongoose.Types.ObjectId(projectId);
    }

    // Determine sorting options
    let sortOptions: Record<string, 1 | -1> = { dueDate: 1, createdAt: -1 };
    if (sortBy === "dueDate-desc") {
      sortOptions = { dueDate: -1, createdAt: -1 };
    } else if (sortBy === "created-desc") {
      sortOptions = { createdAt: -1 };
    }

    const tasks = await Task.find(filter)
      .sort(sortOptions)
      .populate("projectId", "title")
      .lean();

    // Map tasks and handle null/missing due dates consistently
    let formattedTasks = tasks.map((task) => {
      const proj = task.projectId as { _id?: unknown; title?: string } | null;
      return {
        _id: task._id.toString(),
        title: task.title,
        description: task.description || "",
        status: task.status,
        dueDate: task.dueDate ? task.dueDate.toISOString() : null,
        projectId: proj && proj._id ? proj._id.toString() : task.projectId.toString(),
        projectName: proj && proj.title ? proj.title : "Untitled Project",
        ownerId: task.ownerId.toString(),
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      };
    });

    // When sorting by dueDate-asc, keep tasks without due dates at the end
    if (sortBy === "dueDate-asc") {
      formattedTasks = formattedTasks.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    }

    return successResponse(formattedTasks, "Tasks retrieved successfully", 200);
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return errorResponse("An unexpected error occurred while fetching tasks", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON payload", 400);
    }

    const validationResult = createTaskSchema.safeParse(body);
    if (!validationResult.success) {
      const fieldErrors: Record<string, string[]> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        if (!fieldErrors[field]) fieldErrors[field] = [];
        fieldErrors[field].push(issue.message);
      });
      return errorResponse("Validation failed", 400, fieldErrors);
    }

    const { title, description, status, projectId, dueDate } = validationResult.data;

    await connectDB();

    // Validate that the project exists AND belongs to the authenticated user
    const project = await Project.findOne({
      _id: projectId,
      ownerId: user._id,
    }).lean();

    if (!project) {
      return errorResponse("Selected project not found or does not belong to you", 404);
    }

    // Derive ownerId strictly from server-side authenticated user
    const newTask = await Task.create({
      title,
      description: description || "",
      status: status || "todo",
      projectId: new mongoose.Types.ObjectId(projectId),
      dueDate: dueDate ? new Date(dueDate) : undefined,
      ownerId: user._id,
    });

    const responseTask = {
      _id: newTask._id.toString(),
      title: newTask.title,
      description: newTask.description,
      status: newTask.status,
      projectId: project._id.toString(),
      projectName: project.title,
      dueDate: newTask.dueDate ? newTask.dueDate.toISOString() : null,
      ownerId: newTask.ownerId.toString(),
      createdAt: newTask.createdAt.toISOString(),
      updatedAt: newTask.updatedAt.toISOString(),
    };

    return successResponse(responseTask, "Task created successfully", 201);
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return errorResponse("An unexpected error occurred while creating task", 500);
  }
}
