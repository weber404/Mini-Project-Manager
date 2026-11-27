"use client";

import Link from "next/link";
import { ITask } from "@/types";
import TaskStatusBadge from "@/components/tasks/TaskStatusBadge";
import { Calendar, ArrowRight, CheckCircle2 } from "lucide-react";

interface UpcomingDeadlinesProps {
  tasks: ITask[];
  loading: boolean;
}

export default function UpcomingDeadlines({
  tasks,
  loading,
}: UpcomingDeadlinesProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse">
        <div className="h-5 w-40 bg-[#252525] rounded mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-[#252525] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const now = new Date();
  const startOfTodayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  const startOfTomorrowUTC = new Date(startOfTodayUTC);
  startOfTomorrowUTC.setUTCDate(startOfTomorrowUTC.getUTCDate() + 1);

  const upcomingTasks = (tasks || [])
    .filter(
      (task) =>
        task.status !== "done" &&
        task.dueDate &&
        new Date(task.dueDate) >= startOfTodayUTC
    )
    .sort(
      (a, b) =>
        new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()
    )
    .slice(0, 5);

  return (
    <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-[16px] font-medium text-[#F5F5F5]">
              Upcoming Deadlines
            </h3>
            <p className="text-[12px] text-[#71717A] mt-0.5">
              Scheduled tasks due today or later (UTC)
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

        {upcomingTasks.length === 0 ? (
          <div className="py-10 text-center rounded-xl bg-[#252525]/40 border border-[#303030]">
            <CheckCircle2 className="w-7 h-7 text-[#34D399] mx-auto mb-2" />
            <p className="text-[14px] font-medium text-[#F5F5F5]">
              No upcoming deadlines
            </p>
            <p className="text-[12px] text-[#71717A] mt-1">
              All scheduled tasks are caught up.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {upcomingTasks.map((task) => {
              const due = new Date(task.dueDate!);
              const isDueToday =
                due >= startOfTodayUTC && due < startOfTomorrowUTC;
              const formattedDate = due.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
              });

              return (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#252525]/60 border border-[#303030]"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#F5F5F5] truncate">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[12px] text-[#71717A]">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{formattedDate}</span>
                      {isDueToday && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20">
                          Due Today
                        </span>
                      )}
                    </div>
                  </div>
                  <TaskStatusBadge status={task.status} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
