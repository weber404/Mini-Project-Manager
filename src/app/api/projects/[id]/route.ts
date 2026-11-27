import { NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import Task from "@/models/Task";
import { getAuthenticatedUser } from "@/lib/auth";
import { updateProjectSchema, isValidObjectId } from "@/schemas/project";
import { successResponse, errorResponse } from "@/lib/api-response";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid project ID format", 400);
    }

    await connectDB();

    // Query scoped strictly to the authenticated user's ID
    const project = await Project.findOne({
      _id: id,
      ownerId: user._id,
    }).lean();

    if (!project) {
      return errorResponse("Project not found", 404);
    }

    const taskCount = await Task.countDocuments({
      projectId: id,
      ownerId: user._id,
    });

    const enrichedProject = {
      ...project,
      _id: project._id.toString(),
      ownerId: project.ownerId.toString(),
      taskCount,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };

    return successResponse(enrichedProject, "Project retrieved successfully", 200);
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return errorResponse("An unexpected error occurred while fetching project", 500);
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid project ID format", 400);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON payload", 400);
    }

    const validationResult = updateProjectSchema.safeParse(body);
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

    // Whitelist only editable fields to prevent client tampering of ownerId, _id, or timestamps
    const updateData: { title?: string; description?: string } = {};
    if (validationResult.data.title !== undefined) {
      updateData.title = validationResult.data.title;
    }
    if (validationResult.data.description !== undefined) {
      updateData.description = validationResult.data.description;
    }

    const updatedProject = await Project.findOneAndUpdate(
      { _id: id, ownerId: user._id },
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedProject) {
      return errorResponse("Project not found or unauthorized", 404);
    }

    const taskCount = await Task.countDocuments({
      projectId: id,
      ownerId: user._id,
    });

    const responseProject = {
      ...updatedProject,
      _id: updatedProject._id.toString(),
      ownerId: updatedProject.ownerId.toString(),
      taskCount,
      createdAt: updatedProject.createdAt.toISOString(),
      updatedAt: updatedProject.updatedAt.toISOString(),
    };

    return successResponse(responseProject, "Project updated successfully", 200);
  } catch (error) {
    console.error("PATCH /api/projects/[id] error:", error);
    return errorResponse("An unexpected error occurred while updating project", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid project ID format", 400);
    }

    await connectDB();

    // Find and delete the project only if owned by the authenticated user
    const deletedProject = await Project.findOneAndDelete({
      _id: id,
      ownerId: user._id,
    }).lean();

    if (!deletedProject) {
      return errorResponse("Project not found or unauthorized", 404);
    }

    // Cascade delete associated tasks to prevent orphaned task records
    const deleteTasksResult = await Task.deleteMany({
      projectId: id,
      ownerId: user._id,
    });

    return successResponse(
      {
        projectId: id,
        deletedTasksCount: deleteTasksResult.deletedCount,
      },
      "Project and its associated tasks deleted successfully",
      200
    );
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return errorResponse("An unexpected error occurred while deleting project", 500);
  }
}
