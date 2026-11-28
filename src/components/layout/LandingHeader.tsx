"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FolderKanban, Menu, X } from "lucide-react";

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#303030] bg-[#1C1C1C]"
    >
      <div className="max-w-6xl mx-auto h-[74px] px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: App Icon + Brand Name */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 min-w-0 shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/25 flex items-center justify-center text-[#5EEAD4] shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#F5F5F5] leading-tight">
            <span className="block md:inline whitespace-nowrap">
              Mini Project
            </span>{" "}
            <span className="block md:inline whitespace-nowrap">Manager</span>
          </span>
        </Link>

        {/* Right: Tablet & Desktop Navigation */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors whitespace-nowrap"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors whitespace-nowrap"
          >
            Get Started
          </Link>
        </div>

        {/* Right: Mobile Hamburger Button (320px - 767px) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-landing-menu"
          className="md:hidden w-11 h-11 rounded-xl bg-[#252525]/70 border border-[#303030] hover:border-[#5EEAD4]/40 flex items-center justify-center text-[#5EEAD4] transition-colors shrink-0 cursor-pointer"
        >
          {menuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Slide-Down Navigation Panel */}
      <div
        id="mobile-landing-menu"
        aria-hidden={!menuOpen}
        className={`md:hidden absolute top-full left-0 right-0 z-30 bg-[#1C1C1C] border-b border-[#303030] transition-all duration-200 ease-out overflow-hidden ${
          menuOpen
            ? "max-h-56 opacity-100 visible"
            : "max-h-0 opacity-0 invisible pointer-events-none"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="px-4 py-4 flex flex-col gap-2.5 max-w-full"
        >
          <Link
            href="/login"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="w-full py-2.5 px-4 rounded-xl text-[14px] font-medium text-center text-[#F5F5F5] bg-[#252525] border border-[#303030] hover:border-[#5EEAD4]/40 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="w-full py-2.5 px-4 rounded-xl text-[14px] font-medium text-center text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors"
          >
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
