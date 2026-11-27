"use client";

import Link from "next/link";
import { Plus, FolderKanban, CheckSquare, ArrowUpRight } from "lucide-react";

interface QuickActionsProps {
  onNewProject: () => void;
  onNewTask: () => void;
}

export default function QuickActions({
  onNewProject,
  onNewTask,
}: QuickActionsProps) {
  return (
    <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
      <div className="mb-4">
        <h3 className="text-[16px] font-medium text-[#F5F5F5]">
          Quick Actions
        </h3>
        <p className="text-[12px] text-[#71717A] mt-0.5">
          Fast shortcuts to manage your workspace
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={onNewProject}
          className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#252525]/70 border border-[#303030] hover:border-[#5EEAD4]/50 hover:bg-[#252525] transition-colors text-center cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center mb-2.5">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-[13px] font-medium text-[#F5F5F5]">
            New Project
          </span>
        </button>

        <button
          type="button"
          onClick={onNewTask}
          className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#252525]/70 border border-[#303030] hover:border-[#38BDF8]/50 hover:bg-[#252525] transition-colors text-center cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center mb-2.5">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="text-[13px] font-medium text-[#F5F5F5]">
            New Task
          </span>
        </button>

        <Link
          href="/projects"
          className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#252525]/70 border border-[#303030] hover:border-[#5EEAD4]/50 hover:bg-[#252525] transition-colors text-center"
        >
          <div className="w-9 h-9 rounded-xl bg-[#252525] border border-[#303030] text-[#A1A1AA] flex items-center justify-center mb-2.5">
            <FolderKanban className="w-4 h-4" />
          </div>
          <span className="text-[13px] font-medium text-[#F5F5F5] inline-flex items-center gap-1">
            <span>All Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
          </span>
        </Link>

        <Link
          href="/tasks"
          className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#252525]/70 border border-[#303030] hover:border-[#38BDF8]/50 hover:bg-[#252525] transition-colors text-center"
        >
          <div className="w-9 h-9 rounded-xl bg-[#252525] border border-[#303030] text-[#A1A1AA] flex items-center justify-center mb-2.5">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="text-[13px] font-medium text-[#F5F5F5] inline-flex items-center gap-1">
            <span>All Tasks</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
          </span>
        </Link>
      </div>
    </div>
  );
}
