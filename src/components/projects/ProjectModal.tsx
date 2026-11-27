"use client";

import { useState } from "react";
import { X, Loader2, FolderPlus, Edit3, AlertCircle } from "lucide-react";
import { IProject } from "@/types";

interface ProjectModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialProject?: IProject | null;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string }) => Promise<boolean>;
  loading: boolean;
  error?: string | null;
}

function ProjectModalContent({
  mode,
  initialProject,
  onClose,
  onSubmit,
  loading,
  error,
}: Omit<ProjectModalProps, "isOpen">) {
  const [title, setTitle] = useState(
    mode === "edit" && initialProject ? initialProject.title : ""
  );
  const [description, setDescription] = useState(
    mode === "edit" && initialProject ? initialProject.description || "" : ""
  );
  const [clientError, setClientError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setClientError("Project title is required");
      return;
    }
    if (title.trim().length > 150) {
      setClientError("Title must not exceed 150 characters");
      return;
    }
    setClientError("");
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#1D1D1D] border border-[#303030] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#303030]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center">
              {mode === "create" ? (
                <FolderPlus className="w-4 h-4" />
              ) : (
                <Edit3 className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#F5F5F5]">
                {mode === "create" ? "Create Project" : "Edit Project"}
              </h2>
              <p className="text-[12px] text-[#71717A]">
                {mode === "create"
                  ? "Add a new project workspace"
                  : "Update project details"}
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
              Project Title <span className="text-[#F87171]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q4 Website Redesign"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the project scope, goals, or deliverables..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#303030]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#A1A1AA] bg-[#252525] hover:text-[#F5F5F5] border border-[#303030] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === "create" ? "Create Project" : "Save Changes"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectModal(props: ProjectModalProps) {
  if (!props.isOpen) return null;

  return (
    <ProjectModalContent
      key={`${props.mode}-${props.initialProject?._id || "new"}`}
      mode={props.mode}
      initialProject={props.initialProject}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
      loading={props.loading}
      error={props.error}
    />
  );
}
