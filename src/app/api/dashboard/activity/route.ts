import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import Project from "@/models/Project";
import Task from "@/models/Task";
import { errorResponse } from "@/lib/api-response";
import { DashboardActivityItem } from "@/types";

export const dynamic = "force-dynamic";

interface LeanProject {
  _id: mongoose.Types.ObjectId;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

interface LeanTask {
  _id: mongoose.Types.ObjectId;
  projectId: { _id?: mongoose.Types.ObjectId; title?: string } | mongoose.Types.ObjectId;
  title: string;
  status: "todo" | "in-progress" | "done";
  createdAt: Date;
  updatedAt: Date;
}

/**
 * GET /api/dashboard/activity
 * Returns recent activity events derived directly from Project and Task timestamps.
 * 
 * Activity types:
 * - project_created: Project createdAt === updatedAt
 * - project_updated: Project updatedAt > createdAt
 * - task_created: Task createdAt === updatedAt
 * - task_updated: Task updatedAt > createdAt
 */
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Authentication required to access activity feed", 401);
    }

    await connectDB();
    const userId = new mongoose.Types.ObjectId(user._id.toString());

    // Fetch latest 6 projects and latest 10 tasks for the user
    const [recentProjects, recentTasks] = (await Promise.all([
      Project.find({ ownerId: userId })
        .sort({ updatedAt: -1 })
        .limit(6)
        .lean(),
      Task.find({ ownerId: userId })
        .populate("projectId", "title")
        .sort({ updatedAt: -1 })
        .limit(10)
        .lean(),
    ])) as [LeanProject[], LeanTask[]];

    const activities: DashboardActivityItem[] = [];

    for (const p of recentProjects) {
      const createdTime = new Date(p.createdAt).getTime();
      const updatedTime = new Date(p.updatedAt).getTime();
      const isCreated = createdTime === updatedTime;

      activities.push({
        id: `project-${p._id.toString()}-${isCreated ? "created" : "updated"}`,
        type: isCreated ? "project_created" : "project_updated",
        title: p.title,
        subtitle: isCreated ? "New project created" : "Project details updated",
        timestamp: new Date(p.updatedAt).toISOString(),
        link: `/projects/${p._id.toString()}`,
      });
    }

    for (const t of recentTasks) {
      const createdTime = new Date(t.createdAt).getTime();
      const updatedTime = new Date(t.updatedAt).getTime();
      const isCreated = createdTime === updatedTime;
      const proj = t.projectId as { _id?: mongoose.Types.ObjectId; title?: string } | undefined;
      const projectName = proj?.title || "Project";
      const projectId = proj?._id ? proj._id.toString() : t.projectId?.toString() || "";

      const type: DashboardActivityItem["type"] = isCreated ? "task_created" : "task_updated";
      const subtitle = isCreated ? `Created in ${projectName}` : `Updated in ${projectName}`;

      activities.push({
        id: `task-${t._id.toString()}-${type}`,
        type,
        title: t.title,
        subtitle,
        timestamp: new Date(t.updatedAt).toISOString(),
        link: projectId ? `/projects/${projectId}` : "/tasks",
        status: t.status,
      });
    }

    // Sort by latest timestamp descending and limit to top 10 activities
    activities.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const limitedActivities = activities.slice(0, 10);

    return NextResponse.json({
      success: true,
      data: limitedActivities,
    });
  } catch (error) {
    console.error("GET /api/dashboard/activity error:", error);
    return errorResponse("Failed to fetch activity feed", 500);
  }
}
