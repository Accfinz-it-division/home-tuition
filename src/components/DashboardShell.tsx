"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  badge?: string | number;
};

type DashboardShellProps = {
  roleLabel: string;
  userName: string;
  userSubtext?: string;
  taglineTitle: string;
  taglineBody: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: ReactNode;
};

export function DashboardShell({
  roleLabel,
  userName,
  userSubtext,
  taglineTitle,
  taglineBody,
  navItems,
  activeTab,
  onSelectTab,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      {/* LEFT SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-black tracking-tight leading-none">HomeTuition.lk</p>
                <p className="text-[11px] font-semibold text-[var(--text-muted)] mt-1">
                  Learn · Grow · Excel
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const rowClass = `w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition ${
                isActive
                  ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
              }`;

              if (item.href) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={rowClass}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={rowClass}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isActive
                          ? "bg-[var(--accent-contrast)]/15 text-[var(--accent-contrast)]"
                          : "bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 space-y-3 border-t border-[var(--border-subtle)]">
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-3.5 border border-[var(--border-subtle)]">
            <p className="text-xs font-extrabold text-[var(--accent-primary)]">{taglineTitle}</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">{taglineBody}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent-primary)] transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate">
              <span className="text-base sm:text-lg font-black tracking-tight">{roleLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
            </button>
            <div className="flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-2 pr-3.5 py-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)] text-xs font-black text-[var(--accent-contrast)]">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-extrabold leading-none">{userName}</p>
                {userSubtext && (
                  <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{userSubtext}</p>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 max-w-7xl w-full mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
}
