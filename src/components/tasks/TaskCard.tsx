"use client";

import Link from "next/link";
import {
  Calendar,
  FolderKanban,
  Edit2,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { ITask, TaskStatus } from "@/types";
import TaskStatusBadge from "./TaskStatusBadge";

interface TaskCardProps {
  task: ITask;
  onEdit: (task: ITask) => void;
  onDelete: (task: ITask) => void;
  onStatusChange?: (task: ITask, newStatus: TaskStatus) => void;
  hideProjectLink?: boolean;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  hideProjectLink = false,
}: TaskCardProps) {
  const isOverdue = (() => {
    if (!task.dueDate || task.status === "done") return false;
    const due = new Date(task.dueDate);
    const now = new Date();
    const startOfTodayUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    return due < startOfTodayUTC;
  })();

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  const cycleStatus = () => {
    if (!onStatusChange) return;
    const nextStatus: Record<TaskStatus, TaskStatus> = {
      todo: "in-progress",
      "in-progress": "done",
      done: "todo",
    };
    onStatusChange(task, nextStatus[task.status]);
  };

  return (
    <div
      className={`p-5 bg-[#1D1D1D] rounded-2xl border transition-colors ${
        isOverdue
          ? "border-[#F87171]/40"
          : "border-[#303030] hover:border-[#5EEAD4]/40"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            {onStatusChange ? (
              <button
                type="button"
                onClick={cycleStatus}
                title="Click to cycle status"
                className="cursor-pointer"
              >
                <TaskStatusBadge status={task.status} />
              </button>
            ) : (
              <TaskStatusBadge status={task.status} />
            )}

            {isOverdue && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F87171]/10 text-[#F87171] border border-[#F87171]/25">
                <AlertCircle className="w-3 h-3" />
                <span>Overdue</span>
              </span>
            )}
          </div>

          <h3
            className={`text-[15px] font-medium mt-2 ${
              task.status === "done"
                ? "text-[#71717A] line-through"
                : "text-[#F5F5F5]"
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1.5 text-[13px] text-[#A1A1AA] line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit Task"
            className="p-2 rounded-lg text-[#71717A] hover:text-[#5EEAD4] hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            title="Delete Task"
            className="p-2 rounded-lg text-[#71717A] hover:text-[#F87171] hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#303030] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#71717A]">
        {!hideProjectLink && task.projectId ? (
          <Link
            href={`/projects/${task.projectId}`}
            className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:underline font-medium"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>{task.projectName || "View Project"}</span>
          </Link>
        ) : (
          <span />
        )}

        {formattedDueDate && (
          <span
            className={`inline-flex items-center gap-1.5 ${
              isOverdue ? "text-[#F87171] font-medium" : "text-[#A1A1AA]"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Due {formattedDueDate}</span>
          </span>
        )}
      </div>
    </div>
  );
}
