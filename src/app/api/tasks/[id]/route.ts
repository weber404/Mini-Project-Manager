import { NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Task from "@/models/Task";
import Project from "@/models/Project";
import { getAuthenticatedUser } from "@/lib/auth";
import { updateTaskSchema } from "@/schemas/task";
import { isValidObjectId } from "@/schemas/project";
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
      return errorResponse("Invalid task ID format", 400);
    }

    await connectDB();

    // Scoped strictly to the authenticated user
    const task = await Task.findOne({
      _id: id,
      ownerId: user._id,
    })
      .populate("projectId", "title")
      .lean();

    if (!task) {
      return errorResponse("Task not found or unauthorized", 404);
    }

    const proj = task.projectId as { _id?: unknown; title?: string } | null;
    const formattedTask = {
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

    return successResponse(formattedTask, "Task retrieved successfully", 200);
  } catch (error) {
    console.error("GET /api/tasks/[id] error:", error);
    return errorResponse("An unexpected error occurred while fetching task", 500);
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
      return errorResponse("Invalid task ID format", 400);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON payload", 400);
    }

    const validationResult = updateTaskSchema.safeParse(body);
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

    // If projectId is being changed, verify that the new project belongs to the user
    if (validationResult.data.projectId) {
      const projectExists = await Project.findOne({
        _id: validationResult.data.projectId,
        ownerId: user._id,
      }).lean();

      if (!projectExists) {
        return errorResponse("Target project not found or does not belong to you", 404);
      }
    }

    // Whitelist editable fields (never allow ownerId or _id)
    const updateData: Record<string, unknown> = {};
    if (validationResult.data.title !== undefined) updateData.title = validationResult.data.title;
    if (validationResult.data.description !== undefined) updateData.description = validationResult.data.description;
    if (validationResult.data.status !== undefined) updateData.status = validationResult.data.status;
    if (validationResult.data.projectId !== undefined) updateData.projectId = validationResult.data.projectId;
    if (validationResult.data.dueDate !== undefined) {
      updateData.dueDate = validationResult.data.dueDate ? new Date(validationResult.data.dueDate) : null;
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, ownerId: user._id },
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate("projectId", "title")
      .lean();

    if (!updatedTask) {
      return errorResponse("Task not found or unauthorized", 404);
    }

    const proj = updatedTask.projectId as { _id?: unknown; title?: string } | null;
    const responseTask = {
      _id: updatedTask._id.toString(),
      title: updatedTask.title,
      description: updatedTask.description || "",
      status: updatedTask.status,
      dueDate: updatedTask.dueDate ? updatedTask.dueDate.toISOString() : null,
      projectId: proj && proj._id ? proj._id.toString() : updatedTask.projectId.toString(),
      projectName: proj && proj.title ? proj.title : "Untitled Project",
      ownerId: updatedTask.ownerId.toString(),
      createdAt: updatedTask.createdAt.toISOString(),
      updatedAt: updatedTask.updatedAt.toISOString(),
    };

    return successResponse(responseTask, "Task updated successfully", 200);
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return errorResponse("An unexpected error occurred while updating task", 500);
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
      return errorResponse("Invalid task ID format", 400);
    }

    await connectDB();

    // Scoped strictly to the authenticated user
    const deletedTask = await Task.findOneAndDelete({
      _id: id,
      ownerId: user._id,
    }).lean();

    if (!deletedTask) {
      return errorResponse("Task not found or unauthorized", 404);
    }

    return successResponse({ taskId: id }, "Task deleted successfully", 200);
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return errorResponse("An unexpected error occurred while deleting task", 500);
  }
}
