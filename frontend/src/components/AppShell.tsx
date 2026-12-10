
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  FileText,
  Bookmark,
  Bell,
  Sparkles,
  Settings,
  UserRound,
  BrainCircuit,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AuthGuard from "@/components/AuthGuard";

const links = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Find Jobs", href: "/jobs", icon: Search },
  { label: "My Resumes", href: "/resumes", icon: FileText },
  { label: "AI Recommendations", href: "/recommendations", icon: Sparkles },
  { label: "Saved Jobs", href: "/saved-jobs", icon: Bookmark },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

const accountLinks = [
  { label: "Profile", href: "/profile", icon: UserRound },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function AppShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const initials =
    user?.full_name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const renderLink = (item: {
    label: string;
    href: string;
    icon: React.ElementType;
  }) => {
    const Icon = item.icon;
    const active =
      pathname === item.href ||
      (item.href !== "/" && pathname.startsWith(item.href + "/"));

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
          active
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        <Icon size={18} />
        {item.label}
      </Link>
    );
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="w-full border-b border-slate-200 bg-white p-4 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r md:p-5">
        <Link href="/" className="flex items-center gap-3 px-2 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <BrainCircuit size={22} />
          </span>
          <span className="text-xl font-bold text-slate-900">
            JobScout <span className="text-indigo-600">AI</span>
          </span>
        </Link>

        <p className="mb-3 mt-7 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="grid grid-cols-2 gap-1 md:block">
          {links.map(renderLink)}
        </nav>

        <p className="mb-3 mt-7 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Account
        </p>

        <nav className="grid grid-cols-2 gap-1 md:block">
          {accountLinks.map(renderLink)}
        </nav>

        <div className="mt-8 hidden rounded-2xl bg-indigo-50 p-4 md:block">
          <Sparkles className="text-indigo-600" />
          <p className="mt-2 text-sm font-semibold text-slate-800">
            Your AI career assistant
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Discover opportunities matched to your skills.
          </p>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.full_name || "Loading user"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-slate-400">JobScout AI / Workspace</p>
            <h2 className="font-semibold text-slate-800">{title}</h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={20} />
            </Link>

            <Link
              href="/profile"
              aria-label="My profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700"
            >
              {initials}
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 md:p-8">{children}</main>
      </div>
      </div>
    </AuthGuard>
  );
}
