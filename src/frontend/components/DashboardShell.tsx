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
  icon: LucideIcon;
  badge?: number;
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
  roleAccent,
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
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col border-r border-white/10 bg-[#09090d] sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-white/10">
          <Link href="/" className="inline-flex flex-col items-center w-fit leading-none">
            <span className="text-[28px] font-black tracking-tighter text-white leading-[0.95] whitespace-nowrap">
              Omega<span className="text-[#D12052]">X</span>
            </span>
            <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mt-[5px] whitespace-nowrap">
              Look Beyond Limits
            </span>
          </Link>
          <p
            className="text-[11px] font-bold uppercase tracking-widest mt-2.5"
            style={{ color: roleAccent }}
          >
            {roleLabel}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? "bg-white/10 text-white border border-white/15"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={isActive ? { color: roleAccent } : undefined}
                  />
                  {item.label}
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className="inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1.5 text-[10px] font-black text-zinc-950"
                    style={{ backgroundColor: roleAccent }}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {previewMode && (
            <div className="rounded-xl border border-[#F8DE22]/25 bg-[#F8DE22]/10 px-3 py-2 text-[11px] text-[#F8DE22] flex items-start gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>Preview Mode — using sample data until Supabase keys are added.</span>
            </div>
          )}
          {previewMode ? (
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
              Go to Login
            </Link>
          ) : (
            <SignOutButton />
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060608]/90 backdrop-blur-md px-4 sm:px-8 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 md:hidden mb-0.5">
                <Link href="/" className="text-lg font-black tracking-tighter text-white">
                  Omega<span className="text-[#D12052]">X</span>
                </Link>
                <span
                  className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/5 border border-white/10"
                  style={{ color: roleAccent }}
                >
                  {roleLabel}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 truncate hidden sm:block">
                {subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 transition cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span
                    className="absolute top-2 right-2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: roleAccent }}
                  />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-12 z-50 w-72 sm:w-80 rounded-2xl border border-white/10 bg-[#0d0d14]/95 backdrop-blur-xl p-3 shadow-2xl">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-semibold text-[#03AED2] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-white/5 max-h-64 overflow-y-auto mt-1">
                      {notifications.length === 0 ? (
                        <p className="px-2 py-4 text-xs text-zinc-500 text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`px-2 py-2.5 text-xs ${n.read ? "opacity-60" : ""}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-white">{n.title}</span>
                              <span className="text-[10px] text-zinc-500">{n.time}</span>
                            </div>
                            <p className="text-zinc-400 mt-0.5">{n.desc}</p>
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
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10"
                  >
                    Login
                  </Link>
                ) : (
                  <SignOutButton />
                )}
              </div>
            </div>
          </div>
        </header>

        {previewMode && (
          <div className="md:hidden mx-4 mt-4 rounded-xl border border-[#F8DE22]/25 bg-[#F8DE22]/10 px-3 py-2 text-xs text-[#F8DE22] flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Preview Mode — showing sample data.</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#09090d]/95 backdrop-blur-lg px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl min-w-[56px] min-h-[48px] px-2 py-1.5 text-[10px] font-bold transition active:scale-95 cursor-pointer ${
                isActive ? "text-white bg-white/[0.06]" : "text-zinc-500"
              }`}
            >
              <Icon
                className="h-5 w-5"
                style={isActive ? { color: roleAccent } : undefined}
              />
              <span>{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span
                  className="absolute top-0.5 right-1.5 h-4 min-w-4 rounded-full px-1 text-[9px] font-black text-zinc-950 flex items-center justify-center"
                  style={{ backgroundColor: roleAccent }}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
