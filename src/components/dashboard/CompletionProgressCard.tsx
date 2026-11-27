"use client";

import { DashboardStats } from "@/types";
import { TrendingUp } from "lucide-react";

interface CompletionProgressCardProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export default function CompletionProgressCard({
  stats,
  loading,
}: CompletionProgressCardProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse h-64">
        <div className="h-5 w-40 bg-[#252525] rounded mb-4" />
        <div className="h-10 w-24 bg-[#252525] rounded mb-4" />
        <div className="h-3 w-full bg-[#252525] rounded" />
      </div>
    );
  }

  const rate = stats?.completionRate ?? 0;
  const total = stats?.totalTasks ?? 0;
  const completed = stats?.completedTasks ?? 0;
  const pending = stats?.pendingTasks ?? 0;
  const overdue = stats?.overdueTasks ?? 0;

  let statusLabel = "Getting Started";
  let badgeClass = "bg-[#252525] text-[#A1A1AA] border border-[#303030]";

  if (total > 0) {
    if (rate >= 80) {
      statusLabel = "On Track";
      badgeClass =
        "bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20";
    } else if (rate >= 40) {
      statusLabel = "In Progress";
      badgeClass = "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20";
    } else {
      statusLabel = "Needs Focus";
      badgeClass =
        "bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20";
    }
  }

  return (
    <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#293431] border border-[#5EEAD4]/20 flex items-center justify-center text-[#5EEAD4]">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-medium text-[#F5F5F5]">
                Completion Progress
              </h3>
              <p className="text-[12px] text-[#71717A]">
                Overall task completion velocity
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-[12px] font-medium ${badgeClass}`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-[36px] font-semibold tracking-tight text-[#F5F5F5]">
            {rate}%
          </span>
          <span className="text-[13px] text-[#71717A]">
            ({completed} of {total} completed)
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#252525] overflow-hidden mb-6">
          <div
            style={{ width: `${rate}%` }}
            className="h-full bg-[#5EEAD4] rounded-full transition-all duration-300"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#303030]">
        <div>
          <p className="text-[12px] text-[#71717A]">Completed</p>
          <p className="text-[15px] font-medium text-[#34D399] mt-0.5">
            {completed}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#71717A]">Pending</p>
          <p className="text-[15px] font-medium text-[#F5F5F5] mt-0.5">
            {pending}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#71717A]">Overdue</p>
          <p
            className={`text-[15px] font-medium mt-0.5 ${
              overdue > 0 ? "text-[#F87171]" : "text-[#A1A1AA]"
            }`}
          >
            {overdue}
          </p>
        </div>
      </div>
    </div>
  );
}
