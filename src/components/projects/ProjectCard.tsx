"use client";

import Link from "next/link";
import {
  FolderKanban,
  CheckSquare,
  Calendar,
  Edit2,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { IProject } from "@/types";

interface ProjectCardProps {
  project: IProject;
  onEdit: (project: IProject) => void;
  onDelete: (project: IProject) => void;
}

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const formattedDate = new Date(project.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }
  );

  return (
    <div className="group flex flex-col justify-between p-6 bg-[#1D1D1D] rounded-2xl border border-[#303030] hover:border-[#5EEAD4]/40 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(project);
              }}
              title="Edit Project"
              className="p-2 rounded-lg text-[#71717A] hover:text-[#5EEAD4] hover:bg-[#252525] transition-colors cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(project);
              }}
              title="Delete Project"
              className="p-2 rounded-lg text-[#71717A] hover:text-[#F87171] hover:bg-[#252525] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <Link
          href={`/projects/${project._id}`}
          className="block group-hover:text-[#5EEAD4] transition-colors"
        >
          <h3 className="text-[16px] font-medium text-[#F5F5F5] group-hover:text-[#5EEAD4] line-clamp-1 mb-2 transition-colors">
            {project.title}
          </h3>
        </Link>

        <p className="text-[13px] text-[#A1A1AA] line-clamp-2 leading-relaxed min-h-[40px]">
          {project.description || "No description provided."}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#303030] flex items-center justify-between gap-2 text-[12px] text-[#71717A]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
            <CheckSquare className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>
              {project.taskCount ?? 0}{" "}
              {(project.taskCount ?? 0) === 1 ? "task" : "tasks"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </span>
        </div>

        <Link
          href={`/projects/${project._id}`}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5EEAD4] hover:underline"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
