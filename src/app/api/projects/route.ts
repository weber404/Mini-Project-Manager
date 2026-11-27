import { NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import Task from "@/models/Task";
import { getAuthenticatedUser } from "@/lib/auth";
import { createProjectSchema } from "@/schemas/project";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    await connectDB();

    // Fetch projects belonging only to the authenticated user, newest first
    const projects = await Project.find({ ownerId: user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Calculate task counts per project using an aggregation pipeline scoped to ownerId
    const taskCounts = await Task.aggregate([
      { $match: { ownerId: user._id } },
      { $group: { _id: "$projectId", count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>(
      taskCounts.map((tc) => [tc._id.toString(), tc.count])
    );

    const enrichedProjects = projects.map((project) => ({
      ...project,
      _id: project._id.toString(),
      ownerId: project.ownerId.toString(),
      taskCount: countMap.get(project._id.toString()) || 0,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    }));

    return successResponse(enrichedProjects, "Projects retrieved successfully", 200);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return errorResponse("An unexpected error occurred while fetching projects", 500);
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

    const validationResult = createProjectSchema.safeParse(body);
    if (!validationResult.success) {
      const fieldErrors: Record<string, string[]> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        if (!fieldErrors[field]) fieldErrors[field] = [];
        fieldErrors[field].push(issue.message);
      });
      return errorResponse("Validation failed", 400, fieldErrors);
    }

    await connectDB();

    // Derive ownerId strictly from the authenticated user token (never trust client)
    const newProject = await Project.create({
      title: validationResult.data.title,
      description: validationResult.data.description || "",
      ownerId: user._id,
    });

    const responseProject = {
      _id: newProject._id.toString(),
      title: newProject.title,
      description: newProject.description,
      ownerId: newProject.ownerId.toString(),
      taskCount: 0,
      createdAt: newProject.createdAt.toISOString(),
      updatedAt: newProject.updatedAt.toISOString(),
    };

    return successResponse(responseProject, "Project created successfully", 201);
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return errorResponse("An unexpected error occurred while creating project", 500);
  }
}
