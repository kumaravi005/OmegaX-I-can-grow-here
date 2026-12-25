"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Bell, LogOut, Sparkles } from "lucide-react";
import { createClient } from "@/backend/supabase/client";
import { SignOutButton } from "@/frontend/components/SignOutButton";

export interface NavItem {
  id: string;
  label: string;
  mobileLabel?: string;
  section?: string;
  icon: LucideIcon;
  badge?: number;
  badgeTone?: string;
}

interface DashboardShellProps {
  roleLabel: string;
  roleAccent: string;
  title: string;
  subtitle: string;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  currentUserId?: string;
  previewMode?: boolean;
  children: ReactNode;
}

interface ShellNotification {
  id: string;
  title: string;
  desc: string;
  read: boolean;
  time: string;
}

export function DashboardShell({
  roleLabel,
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  currentUserId,
  previewMode = false,
  children,
}: DashboardShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ShellNotification[]>(
    previewMode
      ? [
          {
            id: "n-1",
            title: "Welcome to OmegaX",
            desc: "Your dashboard is ready to use.",
            read: false,
            time: "Just now",
          },
          {
            id: "n-2",
            title: "Weekly Cycle Active",
            desc: "Week 2: 1-on-1 check-in is live.",
            read: false,
            time: "2h ago",
          },
        ]
      : []
  );

  useEffect(() => {
    if (previewMode || !currentUserId) return;
    let active = true;

    void fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.notifications) return;
        setNotifications(
          (
            data.notifications as {
              id: string;
              title: string;
              message: string;
              is_read: boolean;
              created_at: string;
            }[]
          ).map((n) => ({
            id: n.id,
            title: n.title,
            desc: n.message,
            read: n.is_read,
            time: new Date(n.created_at).toLocaleDateString(),
          }))
        );
      })
      .catch(() => {});

    const supabase = createClient();
    const channel = supabase
      .channel(`notifications-${currentUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${currentUserId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            title: string;
            message: string;
            is_read: boolean;
            created_at: string;
          };
          setNotifications((prev) => {
            if (prev.some((n) => n.id === row.id)) return prev;
            return [
              {
                id: row.id,
                title: row.title,
                desc: row.message,
                read: row.is_read,
                time: "Just now",
              },
              ...prev,
            ];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [previewMode, currentUserId]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!previewMode && currentUserId) {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      }).catch(() => {});
    }
  }

  useEffect(() => {
    if (!notifOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notifOpen]);

  return (
    <div className="light-portal min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Sidebar (fixed so ancestor overflow never breaks it) */}
      <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:z-30 md:w-64 lg:w-68 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="px-6 h-[68px] flex items-center bg-[#F8DE22] border-b border-black/10">
          <Link href="/" className="inline-flex flex-col items-center w-fit leading-none">
            <span className="text-[28px] font-black tracking-tighter text-slate-950 leading-[0.95] whitespace-nowrap">
              Omega<span className="text-[#D12052]">X</span>
            </span>
            <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-slate-900/80 mt-[5px] whitespace-nowrap">
              Look Beyond Limits
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const prevSection = idx > 0 ? navItems[idx - 1].section : undefined;
            const showSection = item.section && item.section !== prevSection;
            return (
              <div key={item.id}>
                {showSection && (
                  <p className="px-3 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    {item.section}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13px] transition cursor-pointer ${
                    isActive
                      ? "bg-slate-100 text-slate-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-indigo-600" : "text-slate-400"
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span
                      className={`inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold ${
                        item.badgeTone === "#D12052"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              </div>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-100 space-y-2.5">
          {previewMode && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 flex items-start gap-2 leading-snug">
              <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
              <span>Preview mode with sample data.</span>
            </div>
          )}
          {previewMode ? (
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Go to Login
            </Link>
          ) : (
            <SignOutButton />
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-0 md:pl-64 lg:pl-68">
        {/* Top Header (pure OmegaX signature yellow brand bar) */}
        <header className="sticky top-0 z-20 border-b border-black/10 bg-[#F8DE22] px-4 sm:px-8 h-[68px] flex items-center">
          <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="min-w-0 flex items-center">
              {/* Mobile brand lockup */}
              <Link
                href="/"
                className="md:hidden inline-flex flex-col items-center w-fit leading-none"
              >
                <span className="text-[26px] font-black tracking-tighter text-slate-950 leading-[0.95] whitespace-nowrap">
                  Omega<span className="text-[#D12052]">X</span>
                </span>
                <span className="text-[7px] font-semibold uppercase tracking-[0.12em] text-slate-900/80 mt-[4px] whitespace-nowrap">
                  Look Beyond Limits
                </span>
              </Link>

              {/* Desktop role label */}
              <span className="hidden md:inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-950/80">
                {roleLabel}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 bg-black/[0.06] text-slate-950 hover:bg-black/10 transition cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#D12052]" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-11 z-50 w-72 sm:w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                      <span className="text-xs font-semibold text-slate-900">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-medium text-indigo-600 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto mt-1">
                      {notifications.length === 0 ? (
                        <p className="px-2 py-4 text-xs text-slate-500 text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`px-2 py-2.5 text-xs ${n.read ? "opacity-60" : ""}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.time}</span>
                            </div>
                            <p className="text-slate-600 mt-0.5">{n.desc}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
              <div className="flex md:hidden">
                {previewMode ? (
                  <Link
                    href="/login"
                    className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                  >
                    Login
                  </Link>
                ) : (
                  <SignOutButton variant="dark" />
                )}
              </div>
            </div>
          </div>
        </header>

        {previewMode && (
          <div className="md:hidden border-b border-amber-200/70 bg-amber-50/70 px-4 py-1.5 text-[11px] text-amber-800 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>Preview mode with sample data</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 py-4 sm:py-6">
          <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5">
            {/* Page greeting placed cleanly below the yellow brand bar */}
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                  {title}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {subtitle}
                </p>
              </div>
              <span className="md:hidden shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                {roleLabel}
              </span>
            </div>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-lg px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 min-w-[52px] min-h-[48px] px-2 pt-2 pb-1 text-[10px] tracking-wide transition active:scale-95 cursor-pointer ${
                isActive ? "text-indigo-600 font-semibold" : "text-slate-500 font-medium"
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-6 rounded-full bg-indigo-600" />
              )}
              <span className="relative">
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.2 : 1.7}
                />
                {item.badge && item.badge > 0 ? (
                  <span
                    className={`absolute -top-1.5 -right-2 h-3.5 min-w-3.5 rounded-full px-1 text-[8px] font-bold flex items-center justify-center leading-none ${
                      item.badgeTone === "#D12052"
                        ? "bg-rose-600 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span>{item.mobileLabel ?? item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
