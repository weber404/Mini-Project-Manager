"use client";

import { useEffect, useState, use, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FolderKanban,
  Calendar,
  CheckSquare,
  Edit2,
  Trash2,
  AlertCircle,
  Loader2,
  Plus,
  CheckCircle2,
  ListTodo,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchProjectById,
  updateProject,
  deleteProject,
} from "@/store/slices/projectSlice";
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from "@/store/slices/taskSlice";
import { ITask, TaskStatus } from "@/types";
import ProjectModal from "@/components/projects/ProjectModal";
import DeleteConfirmModal from "@/components/projects/DeleteConfirmModal";
import TaskCard from "@/components/tasks/TaskCard";
import TaskModal from "@/components/tasks/TaskModal";
import DeleteTaskModal from "@/components/tasks/DeleteTaskModal";

interface ProjectDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default function ProjectDetailsPage({
  params,
}: ProjectDetailsPageProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    currentProject,
    loading: projectLoading,
    actionLoading: projectActionLoading,
    error: projectError,
  } = useAppSelector((state) => state.projects);
  const {
    tasks,
    loading: tasksLoading,
    actionLoading: taskActionLoading,
    error: taskError,
  } = useAppSelector((state) => state.tasks);

  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskModalMode, setTaskModalMode] = useState<"create" | "edit">(
    "create"
  );
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);
  const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<ITask | null>(null);

  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (projectId) {
      dispatch(fetchProjectById(projectId));
      dispatch(fetchTasks({ projectId }));
    }
  }, [dispatch, projectId]);

  const showFeedback = (text: string, type: "success" | "error" = "success") => {
    setFeedbackMessage({ text, type });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const projectTasks = useMemo(() => {
    const list = tasks.filter((t) => t.projectId === projectId);
    if (statusFilter === "all") return list;
    return list.filter((t) => t.status === statusFilter);
  }, [tasks, projectId, statusFilter]);

  const taskCounts = useMemo(() => {
    const list = tasks.filter((t) => t.projectId === projectId);
    return {
      total: list.length,
      todo: list.filter((t) => t.status === "todo").length,
      inProgress: list.filter((t) => t.status === "in-progress").length,
      done: list.filter((t) => t.status === "done").length,
    };
  }, [tasks, projectId]);

  const handleUpdateProject = async (data: {
    title: string;
    description: string;
  }): Promise<boolean> => {
    if (!currentProject) return false;
    const result = await dispatch(
      updateProject({ id: currentProject._id, data })
    );
    if (updateProject.fulfilled.match(result)) {
      setIsEditModalOpen(false);
      showFeedback("Project updated successfully");
      return true;
    }
    return false;
  };

  const handleDeleteProject = async () => {
    if (!currentProject) return;
    const result = await dispatch(deleteProject(currentProject._id));
    if (deleteProject.fulfilled.match(result)) {
      router.push("/projects");
    } else {
      showFeedback("Failed to delete project", "error");
    }
  };

  const handleTaskSubmit = async (data: {
    title: string;
    description: string;
    status: TaskStatus;
    projectId: string;
    dueDate: string | null;
  }): Promise<boolean> => {
    if (taskModalMode === "create") {
      const result = await dispatch(createTask(data));
      if (createTask.fulfilled.match(result)) {
        setIsTaskModalOpen(false);
        dispatch(fetchProjectById(projectId));
        showFeedback("Task created successfully");
        return true;
      }
      return false;
    } else if (selectedTask) {
      const result = await dispatch(
        updateTask({ id: selectedTask._id, data })
      );
      if (updateTask.fulfilled.match(result)) {
        setIsTaskModalOpen(false);
        dispatch(fetchProjectById(projectId));
        showFeedback("Task updated successfully");
        return true;
      }
      return false;
    }
    return false;
  };

  const handleStatusChange = async (task: ITask, newStatus: TaskStatus) => {
    const result = await dispatch(
      updateTask({ id: task._id, data: { status: newStatus } })
    );
    if (updateTask.fulfilled.match(result)) {
      showFeedback(`Task marked as ${newStatus}`);
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    const result = await dispatch(deleteTask(taskToDelete._id));
    if (deleteTask.fulfilled.match(result)) {
      setIsDeleteTaskModalOpen(false);
      setTaskToDelete(null);
      dispatch(fetchProjectById(projectId));
      showFeedback("Task deleted successfully");
    }
  };

  if (projectLoading && !currentProject) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-7 h-7 animate-spin text-[#5EEAD4]" />
      </div>
    );
  }

  if (projectError && !currentProject) {
    return (
      <div className="p-8 rounded-2xl bg-[#1D1D1D] border border-[#303030] text-center max-w-lg mx-auto mt-10">
        <AlertCircle className="w-10 h-10 text-[#F87171] mx-auto mb-3" />
        <h2 className="text-[18px] font-semibold text-[#F5F5F5]">
          Project Not Found
        </h2>
        <p className="mt-1.5 text-[13px] text-[#A1A1AA]">{projectError}</p>
        <Link
          href="/projects"
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  if (!currentProject) return null;

  const createdDate = new Date(currentProject.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }
  );

  return (
    <div className="space-y-7">
      {/* Back link */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A1A1AA] hover:text-[#5EEAD4] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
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

      {/* Project Overview Card */}
      <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center shrink-0">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-[26px] font-semibold tracking-tight text-[#F5F5F5]">
                {currentProject.title}
              </h1>
              <p className="mt-1.5 text-[14px] text-[#A1A1AA] max-w-2xl leading-relaxed">
                {currentProject.description || "No description provided."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] text-[#71717A]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Created {createdDate}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
                  <CheckSquare className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>{taskCounts.total} total tasks</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#F5F5F5] bg-[#252525] border border-[#303030] hover:border-[#5EEAD4]/40 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#F87171] bg-[#F87171]/10 border border-[#F87171]/25 hover:bg-[#F87171]/20 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { key: "all", label: `All (${taskCounts.total})` },
                { key: "todo", label: `Todo (${taskCounts.todo})` },
                {
                  key: "in-progress",
                  label: `In Progress (${taskCounts.inProgress})`,
                },
                { key: "done", label: `Done (${taskCounts.done})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.key
                    ? "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/25"
                    : "bg-[#1D1D1D] text-[#A1A1AA] border border-[#303030] hover:text-[#F5F5F5]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setTaskModalMode("create");
              setSelectedTask(null);
              setIsTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>

        {tasksLoading && projectTasks.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse"
              />
            ))}
          </div>
        ) : projectTasks.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#1D1D1D] border border-[#303030] text-center">
            <ListTodo className="w-8 h-8 text-[#71717A] mx-auto mb-3" />
            <p className="text-[15px] font-medium text-[#F5F5F5]">
              No tasks found
            </p>
            <p className="mt-1 text-[13px] text-[#A1A1AA]">
              Add a task to start tracking progress in this project.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                hideProjectLink
                onEdit={(t) => {
                  setTaskModalMode("edit");
                  setSelectedTask(t);
                  setIsTaskModalOpen(true);
                }}
                onDelete={(t) => {
                  setTaskToDelete(t);
                  setIsDeleteTaskModalOpen(true);
                }}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <ProjectModal
        isOpen={isEditModalOpen}
        mode="edit"
        initialProject={currentProject}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateProject}
        loading={projectActionLoading}
        error={projectError}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        projectTitle={currentProject.title}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteProject}
        loading={projectActionLoading}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        mode={taskModalMode}
        initialTask={selectedTask}
        projects={[currentProject]}
        defaultProjectId={currentProject._id}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleTaskSubmit}
        loading={taskActionLoading}
        error={taskError}
      />

      <DeleteTaskModal
        isOpen={isDeleteTaskModalOpen}
        taskTitle={taskToDelete?.title || ""}
        onClose={() => {
          setIsDeleteTaskModalOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteTask}
        loading={taskActionLoading}
      />
    </div>
  );
}
