"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  LogOut,
  ChevronUp,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logoutUser } from "@/store/slices/authSlice";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await dispatch(logoutUser());
    router.push("/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1C1C1C] border-r border-[#303030] select-none">
      {/* Top Brand Section */}
      <div className="flex items-center justify-between h-[74px] px-6 border-b border-[#303030] shrink-0">
        <Link
          href="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/25 flex items-center justify-center text-[#5EEAD4] shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold tracking-tight text-[#F5F5F5] leading-tight">
              Mini Project Manager
            </span>
            <span className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#71717A] mt-0.5">
              DASHBOARD
            </span>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Middle Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-medium transition-colors ${
                isActive
                  ? "bg-[#293431] text-[#5EEAD4]"
                  : "text-[#A1A1AA] hover:bg-[#252525] hover:text-[#F5F5F5]"
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? "text-[#5EEAD4]" : "text-[#71717A]"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Section */}
      <div className="p-4 border-t border-[#303030] relative shrink-0" ref={menuRef}>
        {menuOpen && (
          <div className="absolute bottom-[calc(100%+8px)] left-4 right-4 bg-[#1D1D1D] border border-[#303030] rounded-xl shadow-2xl p-1.5 z-50">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] font-medium text-[#F87171] hover:bg-[#252525] transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{loading ? "Signing Out..." : "Sign Out"}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#252525]/60 hover:bg-[#252525] border border-[#303030] transition-colors text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#293431] border border-[#5EEAD4]/20 flex items-center justify-center text-[#5EEAD4] shrink-0">
              <UserIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-medium text-[#F5F5F5] truncate">
                {user?.name || "Account"}
              </p>
              <p className="text-[12px] text-[#71717A] truncate">
                {user?.email || ""}
              </p>
            </div>
          </div>
          <ChevronUp
            className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform duration-150 ${
              menuOpen ? "rotate-180 text-[#5EEAD4]" : ""
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[300px] shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
