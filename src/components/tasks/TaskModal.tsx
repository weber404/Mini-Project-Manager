"use client";

import { useState } from "react";
import { X, Loader2, CheckSquare, Edit3, AlertCircle } from "lucide-react";
import { ITask, IProject, TaskStatus } from "@/types";

interface TaskModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialTask?: ITask | null;
  projects: IProject[];
  defaultProjectId?: string;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    projectId: string;
    dueDate: string | null;
  }) => Promise<boolean>;
  loading: boolean;
  error?: string | null;
}

function TaskModalContent({
  mode,
  initialTask,
  projects,
  defaultProjectId,
  onClose,
  onSubmit,
  loading,
  error,
}: Omit<TaskModalProps, "isOpen">) {
  const [title, setTitle] = useState(
    mode === "edit" && initialTask ? initialTask.title : ""
  );
  const [description, setDescription] = useState(
    mode === "edit" && initialTask ? initialTask.description || "" : ""
  );
  const [status, setStatus] = useState<TaskStatus>(
    mode === "edit" && initialTask ? initialTask.status : "todo"
  );
  const [projectId, setProjectId] = useState(
    mode === "edit" && initialTask
      ? initialTask.projectId
      : defaultProjectId || projects[0]?._id || ""
  );
  const [dueDate, setDueDate] = useState(
    mode === "edit" && initialTask && initialTask.dueDate
      ? new Date(initialTask.dueDate).toISOString().split("T")[0]
      : ""
  );
  const [clientError, setClientError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setClientError("Task title is required");
      return;
    }
    if (!projectId) {
      setClientError("Please select a project");
      return;
    }
    setClientError("");
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      status,
      projectId,
      dueDate: dueDate ? dueDate : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#1D1D1D] border border-[#303030] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#303030]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center">
              {mode === "create" ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Edit3 className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#F5F5F5]">
                {mode === "create" ? "Create Task" : "Edit Task"}
              </h2>
              <p className="text-[12px] text-[#71717A]">
                {mode === "create"
                  ? "Add a new task to a project"
                  : "Update task details"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {(error || clientError) && (
            <div className="p-3.5 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <p className="text-[13px] font-medium text-[#F87171]">
                {clientError || error}
              </p>
            </div>
          )}

          <div>
            <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
              Task Title <span className="text-[#F87171]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Implement API endpoints"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task requirements..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
                Project <span className="text-[#F87171]">*</span>
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                disabled={Boolean(defaultProjectId && mode === "create")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors disabled:opacity-60"
              >
                <option value="" disabled>
                  Select project
                </option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
              >
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#303030]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#A1A1AA] bg-[#252525] border border-[#303030] hover:text-[#F5F5F5] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{mode === "create" ? "Create Task" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TaskModal(props: TaskModalProps) {
  if (!props.isOpen) return null;

  return (
    <TaskModalContent
      key={`${props.mode}-${props.initialTask?._id || "new"}-${props.defaultProjectId || ""}`}
      mode={props.mode}
      initialTask={props.initialTask}
      projects={props.projects}
      defaultProjectId={props.defaultProjectId}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
      loading={props.loading}
      error={props.error}
    />
  );
}
