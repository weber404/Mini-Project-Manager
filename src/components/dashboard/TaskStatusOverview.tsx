"use client";

import { DashboardStats } from "@/types";
import { CheckCircle2, Clock, CircleDot } from "lucide-react";

interface TaskStatusOverviewProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export default function TaskStatusOverview({
  stats,
  loading,
}: TaskStatusOverviewProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse h-64">
        <div className="h-5 w-40 bg-[#252525] rounded mb-4" />
        <div className="h-3 w-full bg-[#252525] rounded mb-6" />
        <div className="space-y-3">
          <div className="h-9 bg-[#252525] rounded-xl" />
          <div className="h-9 bg-[#252525] rounded-xl" />
          <div className="h-9 bg-[#252525] rounded-xl" />
        </div>
      </div>
    );
  }

  const total = stats?.totalTasks ?? 0;
  const todo = stats?.todoTasks ?? 0;
  const inProgress = stats?.inProgressTasks ?? 0;
  const done = stats?.completedTasks ?? 0;

  const todoPercent = total > 0 ? Math.round((todo / total) * 100) : 0;
  const inProgressPercent =
    total > 0 ? Math.round((inProgress / total) * 100) : 0;
  const donePercent = total > 0 ? Math.round((done / total) * 100) : 0;

  const rows = [
    {
      label: "Todo",
      count: todo,
      percent: todoPercent,
      icon: CircleDot,
      iconColor: "text-[#71717A]",
      barColor: "bg-[#71717A]",
    },
    {
      label: "In Progress",
      count: inProgress,
      percent: inProgressPercent,
      icon: Clock,
      iconColor: "text-[#5EEAD4]",
      barColor: "bg-[#5EEAD4]",
    },
    {
      label: "Done",
      count: done,
      percent: donePercent,
      icon: CheckCircle2,
      iconColor: "text-[#34D399]",
      barColor: "bg-[#34D399]",
    },
  ];

  return (
    <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-[16px] font-medium text-[#F5F5F5]">
            Task Status Overview
          </h3>
          <p className="text-[12px] text-[#71717A] mt-0.5">
            Distribution across workflow stages
          </p>
        </div>
        <span className="text-[12px] font-medium text-[#A1A1AA] bg-[#252525] border border-[#303030] px-2.5 py-1 rounded-lg">
          {total} {total === 1 ? "task" : "tasks"}
        </span>
      </div>

      {/* Segmented Progress Bar */}
      <div className="w-full h-2.5 rounded-full bg-[#252525] overflow-hidden flex mb-6">
        {total > 0 ? (
          <>
            {done > 0 && (
              <div
                style={{ width: `${(done / total) * 100}%` }}
                className="bg-[#34D399] h-full transition-all duration-300"
              />
            )}
            {inProgress > 0 && (
              <div
                style={{ width: `${(inProgress / total) * 100}%` }}
                className="bg-[#5EEAD4] h-full transition-all duration-300"
              />
            )}
            {todo > 0 && (
              <div
                style={{ width: `${(todo / total) * 100}%` }}
                className="bg-[#71717A] h-full transition-all duration-300"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full bg-[#252525]" />
        )}
      </div>

      <div className="space-y-3">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#252525]/60 border border-[#303030]"
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${row.iconColor}`} />
                <span className="text-[13px] font-medium text-[#F5F5F5]">
                  {row.label}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-medium text-[#F5F5F5]">
                  {row.count}
                </span>
                <span className="text-[12px] text-[#71717A] w-10 text-right">
                  {row.percent}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
