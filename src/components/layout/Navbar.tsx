"use client";

import { usePathname } from "next/navigation";
import { Menu, ChevronRight } from "lucide-react";
import { useAppSelector } from "@/store/hooks";

interface NavbarProps {
  onOpenMobileMenu?: () => void;
}

export default function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const pathname = usePathname();
  const { user } = useAppSelector((state) => state.auth);

  const getBreadcrumbLabel = () => {
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname === "/projects") return "Projects";
    if (pathname.startsWith("/projects/")) return "Project Details";
    if (pathname === "/tasks") return "Tasks";
    return "Overview";
  };

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-20 h-[74px] w-full bg-[#1C1C1C] border-b border-[#303030] px-4 sm:px-6 lg:px-9 flex items-center justify-between shrink-0">
      {/* Left: Mobile Menu Toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2 text-[14px] min-w-0">
          <span className="text-[#71717A] font-medium truncate">
            Mini Project Manager
          </span>
          <ChevronRight className="w-4 h-4 text-[#71717A] shrink-0" />
          <span className="text-[#F5F5F5] font-medium truncate">
            {getBreadcrumbLabel()}
          </span>
        </div>
      </div>

      {/* Right: Compact Circular User Initial Avatar Only */}
      <div className="flex items-center shrink-0">
        <div
          aria-label={user?.name || "User profile"}
          className="w-9 h-9 rounded-full bg-[#293431] border border-[#5EEAD4]/25 text-[#5EEAD4] flex items-center justify-center text-[13px] font-semibold uppercase select-none"
        >
          {userInitial}
        </div>
      </div>
    </header>
  );
}
