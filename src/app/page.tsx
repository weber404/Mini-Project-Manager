import Link from "next/link";
import {
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  FolderKanban,
  CheckSquare,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#111111] text-[#F5F5F5] flex flex-col">
      {/* Minimal Public Header */}
      <header className="h-[74px] border-b border-[#303030] bg-[#1C1C1C]">
        <div className="max-w-6xl mx-auto h-full px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#293431] border border-[#5EEAD4]/25 flex items-center justify-center text-[#5EEAD4]">
              <FolderKanban className="w-5 h-5" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#F5F5F5]">
              Mini Project Manager
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#252525] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
        <h1 className="text-[36px] sm:text-[48px] font-semibold tracking-tight text-[#F5F5F5] max-w-3xl mx-auto leading-tight">
          Manage Projects & Tasks with{" "}
          <span className="text-[#5EEAD4]">Precision and Speed</span>
        </h1>

        <p className="mt-4 text-[15px] text-[#A1A1AA] max-w-xl mx-auto leading-relaxed">
          Production-grade Next.js 16 full-stack architecture with MongoDB Atlas,
          Mongoose ODM, Redux Toolkit, and JWT HttpOnly authentication.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[14px] font-medium text-[#111111] bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 transition-colors"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[14px] font-medium text-[#F5F5F5] bg-[#1D1D1D] border border-[#303030] hover:bg-[#252525] transition-colors"
          >
            <span>Sign In</span>
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-5 text-left max-w-4xl mx-auto">
          <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
            <div className="p-2.5 bg-[#293431] border border-[#5EEAD4]/20 text-[#5EEAD4] rounded-xl w-fit mb-4">
              <FolderKanban className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-[16px] text-[#F5F5F5]">
              Project Workspaces
            </h3>
            <p className="mt-1.5 text-[13px] text-[#A1A1AA] leading-relaxed">
              Create, organize, and manage isolated projects with live task
              counters and cascading cleanup.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-[12px] font-medium text-[#34D399]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full CRUD Enabled</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
            <div className="p-2.5 bg-[#38BDF8]/10 border border-[#38BDF8]/20 text-[#38BDF8] rounded-xl w-fit mb-4">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-[16px] text-[#F5F5F5]">
              Task Management
            </h3>
            <p className="mt-1.5 text-[13px] text-[#A1A1AA] leading-relaxed">
              Filter by status, project, and due dates with instant status
              cycling and deadline alerts.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-[12px] font-medium text-[#34D399]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Real-time Filtering</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#1D1D1D] border border-[#303030]">
            <div className="p-2.5 bg-[#34D399]/10 border border-[#34D399]/20 text-[#34D399] rounded-xl w-fit mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-[16px] text-[#F5F5F5]">
              Security & Isolation
            </h3>
            <p className="mt-1.5 text-[13px] text-[#A1A1AA] leading-relaxed">
              HttpOnly JWT session cookies, bcryptjs password hashing, Zod
              schema validation, and multi-tenant isolation.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-[12px] font-medium text-[#34D399]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Strict Data Scoping</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
