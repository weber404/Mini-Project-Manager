"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  projectTitle: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
}

export default function DeleteConfirmModal({
  isOpen,
  projectTitle,
  onClose,
  onConfirm,
  loading,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#1D1D1D] rounded-2xl border border-[#303030] shadow-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-[#F87171]/10 border border-[#F87171]/25 text-[#F87171] rounded-xl shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[#F5F5F5]">
              Delete Project?
            </h3>
            <p className="mt-2 text-[13px] text-[#A1A1AA] leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-medium text-[#F5F5F5]">
                &quot;{projectTitle}&quot;
              </span>
              ? This will permanently remove the project and all associated
              tasks.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#A1A1AA] bg-[#252525] border border-[#303030] hover:text-[#F5F5F5] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#F87171] hover:bg-[#F87171]/90 transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Delete Project</span>
          </button>
        </div>
      </div>
    </div>
  );
}
