"use client";

import { useEffect, useState, useMemo } from "react";
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  clearTaskError,
} from "@/store/slices/taskSlice";
import { fetchProjects } from "@/store/slices/projectSlice";
import { ITask, TaskStatus } from "@/types";
import TaskCard from "@/components/tasks/TaskCard";
import TaskModal from "@/components/tasks/TaskModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";

export default function TasksPage() {
  const dispatch = useAppDispatch();
  const { tasks, loading, error } = useAppSelector((state) => state.tasks);
  const { projects } = useAppSelector((state) => state.projects);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "dueDate-asc" | "dueDate-desc" | "created-desc"
  >("dueDate-asc");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<ITask | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchTasks({
        status: statusFilter !== "all" ? statusFilter : undefined,
        projectId: projectFilter !== "all" ? projectFilter : undefined,
        sortBy,
      })
    );
  }, [dispatch, statusFilter, projectFilter, sortBy]);

  const showFeedback = (text: string, type: "success" | "error" = "success") => {
    setFeedbackMessage({ text, type });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks;
    const query = searchQuery.toLowerCase();
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query)) ||
        (t.projectName && t.projectName.toLowerCase().includes(query))
    );
  }, [tasks, searchQuery]);

  const handleRefresh = () => {
    dispatch(
      fetchTasks({
        status: statusFilter !== "all" ? statusFilter : undefined,
        projectId: projectFilter !== "all" ? projectFilter : undefined,
        sortBy,
      })
    );
  };

  const openCreateModal = () => {
    dispatch(clearTaskError());
    setModalMode("create");
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: ITask) => {
    dispatch(clearTaskError());
    setModalMode("edit");
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const openDeleteModal = (task: ITask) => {
    dispatch(clearTaskError());
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  const handleModalSubmit = async (data: {
    title: string;
    description: string;
    status: TaskStatus;
    projectId: string;
    dueDate: string | null;
  }): Promise<boolean> => {
    setActionLoading(true);
    if (modalMode === "create") {
      const result = await dispatch(createTask(data));
      setActionLoading(false);
      if (createTask.fulfilled.match(result)) {
        setIsModalOpen(false);
        handleRefresh();
        showFeedback("Task created successfully");
        return true;
      }
      return false;
    } else if (selectedTask) {
      const result = await dispatch(
        updateTask({ id: selectedTask._id, data })
      );
      setActionLoading(false);
      if (updateTask.fulfilled.match(result)) {
        setIsModalOpen(false);
        handleRefresh();
        showFeedback("Task updated successfully");
        return true;
      }
      return false;
    }
    setActionLoading(false);
    return false;
  };

  const handleStatusChange = async (task: ITask, newStatus: TaskStatus) => {
    const result = await dispatch(
      updateTask({ id: task._id, data: { status: newStatus } })
    );
    if (updateTask.fulfilled.match(result)) {
      showFeedback(`Task status updated to ${newStatus}`);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    setActionLoading(true);
    const result = await dispatch(deleteTask(taskToDelete._id));
    setActionLoading(false);
    if (deleteTask.fulfilled.match(result)) {
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
      showFeedback("Task deleted successfully");
    } else {
      showFeedback("Failed to delete task", "error");
    }
  };

  const statusTabs: { key: TaskStatus | "all"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "todo", label: "Todo" },
    { key: "in-progress", label: "In Progress" },
    { key: "done", label: "Done" },
  ];

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#303030] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[30px] sm:text-[32px] font-semibold tracking-tight text-[#F5F5F5] leading-tight">
              Tasks
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20">
              {filteredTasks.length}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] text-[#A1A1AA]">
            Track, filter, and update tasks across all your projects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh tasks"
            className="p-2.5 rounded-xl bg-[#1D1D1D] border border-[#303030] text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={projects.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            feedbackMessage.type === "success"
              ? "bg-[#34D399]/10 border-[#34D399]/25 text-[#34D399]"
              : "bg-[#F87171]/10 border-[#F87171]/25 text-[#F87171]"
          }`}
        >
          {feedbackMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="text-[13px] font-medium">{feedbackMessage.text}</span>
        </div>
      )}

      {/* Error Banner */}
      {error && !isModalOpen && (
        <div className="p-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
          <p className="text-[13px] font-medium text-[#F87171]">{error}</p>
        </div>
      )}

      {/* Filters & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/25"
                  : "bg-[#1D1D1D] text-[#A1A1AA] border border-[#303030] hover:text-[#F5F5F5]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search, Project Filter, Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial min-w-[220px]">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#252525] border border-[#303030] text-[13px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#F5F5F5]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="pl-8 pr-4 py-2 rounded-xl bg-[#252525] border border-[#303030] text-[13px] text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4]"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "dueDate-asc"
                    | "dueDate-desc"
                    | "created-desc"
                )
              }
              className="pl-8 pr-4 py-2 rounded-xl bg-[#252525] border border-[#303030] text-[13px] text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4]"
            >
              <option value="dueDate-asc">Due Date (Earliest)</option>
              <option value="dueDate-desc">Due Date (Latest)</option>
              <option value="created-desc">Newest Created</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks Grid */}
      {projects.length === 0 && !loading ? (
        <div className="p-12 rounded-2xl bg-[#1D1D1D] border border-[#303030] text-center">
          <CheckSquare className="w-10 h-10 text-[#71717A] mx-auto mb-3" />
          <h3 className="text-[16px] font-medium text-[#F5F5F5]">
            Create a project first
          </h3>
          <p className="mt-1.5 text-[13px] text-[#A1A1AA]">
            Tasks belong to projects. Create a project before adding tasks.
          </p>
          <Link
            href="/projects"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors"
          >
            <span>Go to Projects</span>
          </Link>
        </div>
      ) : loading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse"
            />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#1D1D1D] border border-[#303030] text-center">
          <CheckSquare className="w-10 h-10 text-[#71717A] mx-auto mb-3" />
          <h3 className="text-[16px] font-medium text-[#F5F5F5]">
            No tasks found
          </h3>
          <p className="mt-1.5 text-[13px] text-[#A1A1AA]">
            {searchQuery || statusFilter !== "all" || projectFilter !== "all"
              ? "Try clearing or adjusting your active filters."
              : "Create your first task to start tracking your work."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={openEditModal}
              onDelete={openDeleteModal}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <TaskModal
        isOpen={isModalOpen}
        mode={modalMode}
        initialTask={selectedTask}
        projects={projects}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        loading={actionLoading}
        error={error}
      />

      <DeleteTaskModal
        isOpen={isDeleteModalOpen}
        taskTitle={taskToDelete?.title || ""}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        loading={actionLoading}
      />
    </div>
  );
}
