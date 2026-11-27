"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Plus,
  Search,
  AlertCircle,
  FolderOpen,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  clearProjectError,
} from "@/store/slices/projectSlice";
import { IProject } from "@/types";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectModal from "@/components/projects/ProjectModal";
import DeleteConfirmModal from "@/components/projects/DeleteConfirmModal";

export default function ProjectsPage() {
  const dispatch = useAppDispatch();
  const { projects, loading, actionLoading, error } = useAppSelector(
    (state) => state.projects
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<IProject | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<IProject | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const showFeedback = (text: string, type: "success" | "error" = "success") => {
    setFeedbackMessage({ text, type });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const query = searchQuery.toLowerCase();
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
    );
  }, [projects, searchQuery]);

  const openCreateModal = () => {
    dispatch(clearProjectError());
    setModalMode("create");
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const openEditModal = (project: IProject) => {
    dispatch(clearProjectError());
    setModalMode("edit");
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const openDeleteModal = (project: IProject) => {
    dispatch(clearProjectError());
    setProjectToDelete(project);
    setIsDeleteModalOpen(true);
  };

  const handleModalSubmit = async (data: {
    title: string;
    description: string;
  }): Promise<boolean> => {
    if (modalMode === "create") {
      const result = await dispatch(createProject(data));
      if (createProject.fulfilled.match(result)) {
        setIsModalOpen(false);
        showFeedback("Project created successfully");
        return true;
      }
      return false;
    } else if (selectedProject) {
      const result = await dispatch(
        updateProject({ id: selectedProject._id, data })
      );
      if (updateProject.fulfilled.match(result)) {
        setIsModalOpen(false);
        showFeedback("Project updated successfully");
        return true;
      }
      return false;
    }
    return false;
  };

  const handleDeleteConfirm = async () => {
    if (!projectToDelete) return;
    const result = await dispatch(deleteProject(projectToDelete._id));
    if (deleteProject.fulfilled.match(result)) {
      setIsDeleteModalOpen(false);
      setProjectToDelete(null);
      showFeedback("Project deleted successfully");
    } else {
      showFeedback("Failed to delete project", "error");
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#303030] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[30px] sm:text-[32px] font-semibold tracking-tight text-[#F5F5F5] leading-tight">
              Projects
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20">
              {projects.length}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] text-[#A1A1AA]">
            Organize, manage, and track all your project workspaces.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch(fetchProjects())}
            disabled={loading}
            title="Refresh projects"
            className="p-2.5 rounded-xl bg-[#1D1D1D] border border-[#303030] text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            feedbackMessage.type === "success"
              ? "bg-[#34D399]/10 border-[#34D399]/25 text-[#34D399]"
              : "bg-[#F87171]/10 border-[#F87171]/25 text-[#F87171]"
          }`}
        >
          {feedbackMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="text-[13px] font-medium">{feedbackMessage.text}</span>
        </div>
      )}

      {/* API Error Banner */}
      {error && !isModalOpen && (
        <div className="p-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
          <p className="text-[13px] font-medium text-[#F87171]">{error}</p>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects by title or description..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#252525] border border-[#303030] text-[14px] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] transition-colors"
        />
      </div>

      {/* Content */}
      {loading && projects.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-[#1D1D1D] border border-[#303030] animate-pulse p-6"
            >
              <div className="w-10 h-10 bg-[#252525] rounded-xl mb-4" />
              <div className="h-5 w-2/3 bg-[#252525] rounded mb-2" />
              <div className="h-4 w-full bg-[#252525] rounded" />
            </div>
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#1D1D1D] border border-[#303030] text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#252525] border border-[#303030] flex items-center justify-center text-[#71717A] mx-auto mb-4">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h3 className="text-[16px] font-medium text-[#F5F5F5]">
            {searchQuery ? "No matching projects" : "No projects yet"}
          </h3>
          <p className="mt-1.5 text-[13px] text-[#A1A1AA] max-w-sm mx-auto">
            {searchQuery
              ? "Try adjusting your search query."
              : "Create your first project workspace to start organizing tasks."}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onEdit={openEditModal}
              onDelete={openDeleteModal}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ProjectModal
        isOpen={isModalOpen}
        mode={modalMode}
        initialProject={selectedProject}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        loading={actionLoading}
        error={error}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        projectTitle={projectToDelete?.title || ""}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProjectToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        loading={actionLoading}
      />
    </div>
  );
}
