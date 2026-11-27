"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchDashboardStats,
  fetchDashboardActivity,
  selectDashboardStats,
  selectDashboardActivities,
  selectDashboardStatsLoading,
  selectDashboardActivitiesLoading,
  selectDashboardError,
} from "@/store/slices/dashboardSlice";
import {
  fetchProjects,
  selectAllProjects,
  createProject,
} from "@/store/slices/projectSlice";
import { fetchTasks, createTask } from "@/store/slices/taskSlice";
import MetricCards from "@/components/dashboard/MetricCards";
import TaskStatusOverview from "@/components/dashboard/TaskStatusOverview";
import CompletionProgressCard from "@/components/dashboard/CompletionProgressCard";
import UpcomingDeadlines from "@/components/dashboard/UpcomingDeadlines";
import RecentActivityFeed from "@/components/dashboard/RecentActivityFeed";
import QuickActions from "@/components/dashboard/QuickActions";
import ProjectModal from "@/components/projects/ProjectModal";
import TaskModal from "@/components/tasks/TaskModal";
import TaskStatusBadge from "@/components/tasks/TaskStatusBadge";
import {
  RotateCw,
  AlertCircle,
  Database,
  ArrowRight,
  FolderKanban,
  Calendar,
} from "lucide-react";
import { TaskStatus } from "@/types";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const stats = useAppSelector(selectDashboardStats);
  const activities = useAppSelector(selectDashboardActivities);
  const statsLoading = useAppSelector(selectDashboardStatsLoading);
  const activitiesLoading = useAppSelector(selectDashboardActivitiesLoading);
  const error = useAppSelector(selectDashboardError);
  const projects = useAppSelector(selectAllProjects);
  const projectsLoading = useAppSelector((state) => state.projects.loading);
  const tasks = useAppSelector((state) => state.tasks.tasks);
  const tasksLoading = useAppSelector((state) => state.tasks.loading);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [projectSubmitting, setProjectSubmitting] = useState(false);
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchDashboardActivity());
    dispatch(fetchProjects());
    dispatch(fetchTasks({ sortBy: "created-desc" }));
  }, [dispatch]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      dispatch(fetchDashboardStats()),
      dispatch(fetchDashboardActivity()),
      dispatch(fetchProjects()),
      dispatch(fetchTasks({ sortBy: "created-desc" })),
    ]);
    setIsRefreshing(false);
  };

  const handleCreateProject = async (data: {
    title: string;
    description: string;
  }): Promise<boolean> => {
    setProjectSubmitting(true);
    setModalError(null);
    const result = await dispatch(createProject(data));
    setProjectSubmitting(false);

    if (createProject.fulfilled.match(result)) {
      setIsProjectModalOpen(false);
      dispatch(fetchDashboardStats());
      dispatch(fetchDashboardActivity());
      return true;
    } else {
      setModalError(
        (result.payload as string) || "Failed to create project"
      );
      return false;
    }
  };

  const handleCreateTask = async (data: {
    title: string;
    description: string;
    status: TaskStatus;
    dueDate: string | null;
    projectId: string;
  }): Promise<boolean> => {
    setTaskSubmitting(true);
    setModalError(null);
    const result = await dispatch(createTask(data));
    setTaskSubmitting(false);

    if (createTask.fulfilled.match(result)) {
      setIsTaskModalOpen(false);
      dispatch(fetchDashboardStats());
      dispatch(fetchDashboardActivity());
      return true;
    } else {
      setModalError((result.payload as string) || "Failed to create task");
      return false;
    }
  };

  const recentProjects = projects.slice(0, 4);
  const recentTasks = tasks.slice(0, 4);

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#303030] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[32px] font-semibold tracking-tight text-[#F5F5F5] leading-tight">
            Dashboard
          </h1>
          <p className="mt-1.5 text-[14px] text-[#A1A1AA]">
            Real-time project and task overview and performance metrics.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1D1D1D] border border-[#303030] text-[12px] text-[#A1A1AA]">
            <Database className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>MongoDB Atlas • Live</span>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || statsLoading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#1D1D1D] hover:bg-[#252525] border border-[#303030] text-[13px] font-medium text-[#F5F5F5] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RotateCw
              className={`w-3.5 h-3.5 text-[#5EEAD4] ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#F87171] shrink-0" />
          <p className="text-[13px] font-medium text-[#F87171]">{error}</p>
        </div>
      )}

      {/* 4 Metric Cards */}
      <MetricCards stats={stats} loading={statsLoading} />

      {/* Two-Column Recent Projects & Recent Tasks (Screenshot 2 Core Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent Projects */}
        <section className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[19px] font-semibold text-[#F5F5F5]">
                Recent Projects
              </h2>
              <p className="text-[12px] text-[#71717A] mt-0.5">
                Your latest active project workspaces
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#5EEAD4] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {projectsLoading && projects.length === 0 ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-[#252525] rounded-xl" />
              ))}
            </div>
          ) : recentProjects.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-[#252525]/40 border border-[#303030]">
              <FolderKanban className="w-7 h-7 text-[#71717A] mx-auto mb-2" />
              <p className="text-[14px] font-medium text-[#F5F5F5]">
                No projects yet
              </p>
              <p className="text-[12px] text-[#71717A] mt-1">
                Create your first project to organize tasks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => {
                const formattedDate = new Date(
                  project.updatedAt || project.createdAt
                ).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                });

                return (
                  <Link
                    key={project._id}
                    href={`/projects/${project._id}`}
                    className="block p-4 rounded-xl bg-[#252525]/60 border border-[#303030] hover:bg-[#252525] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-medium text-[#F5F5F5] truncate">
                          {project.title}
                        </h3>
                        <p className="text-[13px] text-[#A1A1AA] line-clamp-1 mt-1">
                          {project.description || "No description provided."}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20">
                        {project.taskCount ?? 0}{" "}
                        {(project.taskCount ?? 0) === 1 ? "task" : "tasks"}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 text-[12px] text-[#71717A]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Updated {formattedDate}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Recent Tasks */}
        <section className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[19px] font-semibold text-[#F5F5F5]">
                Recent Tasks
              </h2>
              <p className="text-[12px] text-[#71717A] mt-0.5">
                Latest tasks across your projects
              </p>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#5EEAD4] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {tasksLoading && tasks.length === 0 ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-[#252525] rounded-xl" />
              ))}
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-[#252525]/40 border border-[#303030]">
              <p className="text-[14px] font-medium text-[#F5F5F5]">
                No tasks yet
              </p>
              <p className="text-[12px] text-[#71717A] mt-1">
                Create a task inside any project to track progress.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task) => {
                const formattedDue = task.dueDate
                  ? new Date(task.dueDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "UTC",
                    })
                  : null;

                return (
                  <div
                    key={task._id}
                    className="p-4 rounded-xl bg-[#252525]/60 border border-[#303030]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-medium text-[#F5F5F5] truncate">
                          {task.title}
                        </h3>
                        <p className="text-[13px] text-[#A1A1AA] line-clamp-1 mt-1">
                          {task.description || "No description"}
                        </p>
                      </div>
                      <TaskStatusBadge status={task.status} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-[#71717A]">
                      {task.projectName && (
                        <span className="text-[#38BDF8] font-medium">
                          {task.projectName}
                        </span>
                      )}
                      {formattedDue && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Due {formattedDue}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Analytics & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskStatusOverview stats={stats} loading={statsLoading} />
        <CompletionProgressCard stats={stats} loading={statsLoading} />
      </div>

      {/* Deadlines & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingDeadlines
          tasks={stats?.upcomingDeadlines || []}
          loading={statsLoading}
        />
        <RecentActivityFeed
          activities={activities}
          loading={activitiesLoading}
        />
      </div>

      {/* Quick Actions */}
      <QuickActions
        onNewProject={() => {
          setModalError(null);
          setIsProjectModalOpen(true);
        }}
        onNewTask={() => {
          setModalError(null);
          setIsTaskModalOpen(true);
        }}
      />

      {/* Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        mode="create"
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleCreateProject}
        loading={projectSubmitting}
        error={modalError}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        mode="create"
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateTask}
        projects={projects}
        loading={taskSubmitting}
        error={modalError}
      />
    </div>
  );
}
