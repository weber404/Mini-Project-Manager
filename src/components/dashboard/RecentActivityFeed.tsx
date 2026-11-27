"use client";

import Link from "next/link";
import { DashboardActivityItem, ActivityType } from "@/types";
import {
  FolderPlus,
  FolderSync,
  Clock,
  CheckSquare,
  CheckCircle2,
  History,
} from "lucide-react";

interface RecentActivityFeedProps {
  activities: DashboardActivityItem[];
  loading: boolean;
}

export default function RecentActivityFeed({
  activities,
  loading,
}: RecentActivityFeedProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse">
        <div className="h-5 w-40 bg-[#252525] rounded mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 bg-[#252525] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const getActivityMeta = (type: ActivityType) => {
    switch (type) {
      case "project_created":
        return {
          icon: FolderPlus,
          style: "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20",
          label: "Project created",
        };
      case "project_updated":
        return {
          icon: FolderSync,
          style: "bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20",
          label: "Project updated",
        };
      case "task_created":
        return {
          icon: CheckSquare,
          style: "bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20",
          label: "Task created",
        };
      case "task_completed":
        return {
          icon: CheckCircle2,
          style: "bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20",
          label: "Task completed",
        };
      case "task_updated":
      default:
        return {
          icon: Clock,
          style: "bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/20",
          label: "Task updated",
        };
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-[16px] font-medium text-[#F5F5F5]">
            Recent Activity
          </h3>
          <p className="text-[12px] text-[#71717A] mt-0.5">
            Latest changes across your workspace
          </p>
        </div>
        <History className="w-4 h-4 text-[#71717A]" />
      </div>

      {!activities || activities.length === 0 ? (
        <div className="py-10 text-center rounded-xl bg-[#252525]/40 border border-[#303030]">
          <p className="text-[14px] font-medium text-[#F5F5F5]">
            No recent activity
          </p>
          <p className="text-[12px] text-[#71717A] mt-1">
            Create a project or task to start tracking events.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {activities.slice(0, 6).map((item) => {
            const meta = getActivityMeta(item.type);
            const Icon = meta.icon;
            const formattedTimestamp = new Date(
              item.timestamp
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "UTC",
            });

            return (
              <Link
                key={`${item.id}-${item.timestamp}`}
                href={item.link || "/dashboard"}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#252525]/60 border border-[#303030] hover:bg-[#252525] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.style}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#F5F5F5] truncate">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-[#71717A] truncate">
                      {item.subtitle || meta.label}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-[#71717A] whitespace-nowrap shrink-0">
                  {formattedTimestamp} UTC
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
