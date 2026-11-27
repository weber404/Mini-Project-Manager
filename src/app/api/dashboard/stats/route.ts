import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import Project from "@/models/Project";
import Task from "@/models/Task";
import { errorResponse } from "@/lib/api-response";
import { DashboardStats, IProject, ITask } from "@/types";

export const dynamic = "force-dynamic";

interface LeanProject {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  ownerId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

interface LeanTask {
  _id: mongoose.Types.ObjectId;
  projectId: { _id?: mongoose.Types.ObjectId; title?: string } | mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  dueDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * GET /api/dashboard/stats
 * Calculates comprehensive project and task metrics for the authenticated user.
 * 
 * Timezone convention:
 * Uses UTC date boundaries consistently across all calculations.
 * - overdueTasks: status in ['todo', 'in-progress'] and dueDate < now (UTC)
 * - tasksDueToday: status in ['todo', 'in-progress'] and dueDate >= startOfTodayUTC and dueDate < startOfTomorrowUTC
 * - upcomingTasks: status in ['todo', 'in-progress'] and dueDate >= startOfTomorrowUTC
 * - recentlyCreatedProjects: createdAt >= sevenDaysAgoUTC (last 7 days window)
 * - completionRate: completedTasks / totalTasks * 100 (0 if totalTasks is 0)
 */
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse("Authentication required to access dashboard statistics", 401);
    }

    await connectDB();
    const userId = new mongoose.Types.ObjectId(user._id.toString());

    const now = new Date();
    // UTC day boundaries
    const startOfTodayUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
    );
    const startOfTomorrowUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0)
    );
    const sevenDaysAgoUTC = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // 1. Projects statistics
    const [totalProjects, recentlyCreatedProjects] = await Promise.all([
      Project.countDocuments({ ownerId: userId }),
      Project.countDocuments({
        ownerId: userId,
        createdAt: { $gte: sevenDaysAgoUTC },
      }),
    ]);

    // 2. Tasks statistics using MongoDB aggregation facet
    const [taskStats] = await Task.aggregate([
      { $match: { ownerId: userId } },
      {
        $facet: {
          total: [{ $count: "count" }],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          overdue: [
            {
              $match: {
                status: { $in: ["todo", "in-progress"] },
                dueDate: { $ne: null, $lt: now },
              },
            },
            { $count: "count" },
          ],
          dueToday: [
            {
              $match: {
                status: { $in: ["todo", "in-progress"] },
                dueDate: { $gte: startOfTodayUTC, $lt: startOfTomorrowUTC },
              },
            },
            { $count: "count" },
          ],
          upcoming: [
            {
              $match: {
                status: { $in: ["todo", "in-progress"] },
                dueDate: { $gte: startOfTomorrowUTC },
              },
            },
            { $count: "count" },
          ],
        },
      },
    ]);

    const totalTasks = taskStats?.total?.[0]?.count || 0;
    const statusMap = (taskStats?.byStatus || []).reduce(
      (acc: Record<string, number>, item: { _id: string; count: number }) => {
        acc[item._id] = item.count;
        return acc;
      },
      {}
    );

    const todoTasks = statusMap["todo"] || 0;
    const inProgressTasks = statusMap["in-progress"] || 0;
    const completedTasks = statusMap["done"] || 0;
    const pendingTasks = todoTasks + inProgressTasks;
    const overdueTasks = taskStats?.overdue?.[0]?.count || 0;
    const tasksDueToday = taskStats?.dueToday?.[0]?.count || 0;
    const upcomingTasks = taskStats?.upcoming?.[0]?.count || 0;

    const rawRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const completionRate = Math.round(rawRate * 10) / 10;
    const completedTasksPercentage = completionRate;

    // 3. Upcoming Deadlines (Next 5 incomplete tasks sorted by due date)
    const upcomingTasksDocs = (await Task.find({
      ownerId: userId,
      status: { $in: ["todo", "in-progress"] },
      dueDate: { $ne: null, $gte: startOfTodayUTC },
    })
      .populate("projectId", "title")
      .sort({ dueDate: 1 })
      .limit(5)
      .lean()) as unknown as LeanTask[];

    const upcomingDeadlines: ITask[] = upcomingTasksDocs.map((doc) => {
      const proj = doc.projectId as { _id?: mongoose.Types.ObjectId; title?: string } | undefined;
      return {
        _id: doc._id.toString(),
        projectId: proj?._id ? proj._id.toString() : doc.projectId?.toString() || "",
        projectName: proj?.title || "Unknown Project",
        ownerId: doc.ownerId.toString(),
        title: doc.title,
        description: doc.description || "",
        status: doc.status,
        dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      };
    });

    // 4. Recent Projects (Latest 5)
    const recentProjectsDocs = (await Project.find({ ownerId: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()) as unknown as LeanProject[];

    const recentProjects: IProject[] = recentProjectsDocs.map((doc) => ({
      _id: doc._id.toString(),
      title: doc.title,
      description: doc.description || "",
      ownerId: doc.ownerId.toString(),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }));

    // 5. Recent Tasks (Latest 5)
    const recentTasksDocs = (await Task.find({ ownerId: userId })
      .populate("projectId", "title")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean()) as unknown as LeanTask[];

    const recentTasks: ITask[] = recentTasksDocs.map((doc) => {
      const proj = doc.projectId as { _id?: mongoose.Types.ObjectId; title?: string } | undefined;
      return {
        _id: doc._id.toString(),
        projectId: proj?._id ? proj._id.toString() : doc.projectId?.toString() || "",
        projectName: proj?.title || "Unknown Project",
        ownerId: doc.ownerId.toString(),
        title: doc.title,
        description: doc.description || "",
        status: doc.status,
        dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      };
    });

    const statsData: DashboardStats = {
      totalProjects,
      recentlyCreatedProjects,
      totalTasks,
      todoTasks,
      inProgressTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      tasksDueToday,
      upcomingTasks,
      completionRate,
      completedTasksPercentage,
      completionPercentage: completionRate,
      recentProjects,
      recentTasks,
      upcomingDeadlines,
    };

    return NextResponse.json({
      success: true,
      data: statsData,
    });
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error);
    return errorResponse("Failed to calculate dashboard statistics", 500);
  }
}
