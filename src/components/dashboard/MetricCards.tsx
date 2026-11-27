"use client";

import {
  FolderKanban,
  CheckSquare,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { DashboardStats } from "@/types";

interface MetricCardsProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export default function MetricCards({ stats, loading }: MetricCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 w-24 bg-[#252525] rounded" />
              <div className="w-9 h-9 rounded-xl bg-[#252525]" />
            </div>
            <div className="h-8 w-16 bg-[#252525] rounded mb-2" />
            <div className="h-3 w-32 bg-[#252525] rounded" />
          </div>
        ))}
      </div>
    );
  }

  const totalProjects = stats?.totalProjects ?? 0;
  const recentProjects = stats?.recentlyCreatedProjects ?? 0;
  const totalTasks = stats?.totalTasks ?? 0;
  const pendingTasks = stats?.pendingTasks ?? 0;
  const completedTasks = stats?.completedTasks ?? 0;
  const completionRate = stats?.completionRate ?? 0;
  const overdueTasks = stats?.overdueTasks ?? 0;
  const tasksDueToday = stats?.tasksDueToday ?? 0;

  const cards = [
    {
      title: "Total Projects",
      value: totalProjects,
      subtitle:
        recentProjects > 0
          ? `+${recentProjects} created in last 7 days`
          : "Active workspaces",
      icon: FolderKanban,
      iconClass: "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20",
    },
    {
      title: "Total Tasks",
      value: totalTasks,
      subtitle:
        tasksDueToday > 0
          ? `${tasksDueToday} due today`
          : "Across all projects",
      icon: CheckSquare,
      iconClass: "bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      subtitle: `${completionRate}% completion rate`,
      icon: CheckCircle2,
      iconClass: "bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      subtitle:
        overdueTasks > 0
          ? `${overdueTasks} overdue`
          : "On track with deadlines",
      icon: AlertCircle,
      iconClass:
        overdueTasks > 0
          ? "bg-[#F87171]/10 text-[#F87171] border border-[#F87171]/20"
          : "bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="p-5 rounded-2xl bg-[#1D1D1D] border border-[#303030] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[13px] font-medium text-[#A1A1AA]">
                {card.title}
              </span>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </div>
            </div>

            <div>
              <div className="text-[28px] font-semibold tracking-tight text-[#F5F5F5] leading-none mb-2">
                {card.value}
              </div>
              <p className="text-[12px] text-[#71717A]">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
