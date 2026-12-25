"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Flame, Send, ShieldCheck, Trash2, Users } from "lucide-react";
import { createClient } from "@/backend/supabase/client";
import { getTrackMeta, type CareerTrack } from "@/backend/lib/tracks";

export interface CohortMemberItem {
  studentId: string;
  fullName: string;
  classLevel: number;
  board?: string;
  streakDays: number;
  consistencyScore: number;
  boardFocus?: boolean;
}

export interface CohortMessageItem {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "student" | "mentor" | "core_admin";
  content: string;
  timeLabel: string;
}

export interface CohortGroupData {
  id: string;
  name: string;
  careerTrack: CareerTrack;
  classBand: string;
  boardScope?: string | null;
  mentorId?: string | null;
  members: CohortMemberItem[];
  messages: CohortMessageItem[];
}

interface CohortGroupPanelProps {
  cohort: CohortGroupData | null;
  currentUserId?: string;
  currentUserName: string;
  currentUserRole: "student" | "mentor" | "core_admin";
  previewMode?: boolean;
  onToast?: (msg: string) => void;
}

export function CohortGroupPanel({
  cohort,
  currentUserId,
  currentUserName,
  currentUserRole,
  previewMode = false,
  onToast,
}: CohortGroupPanelProps) {
  const [messages, setMessages] = useState<CohortMessageItem[]>(
    cohort?.messages ?? []
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const cohortId = cohort?.id;

  useEffect(() => {
    if (previewMode || !cohortId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`cohort-chat-${cohortId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "cohort_messages",
          filter: `cohort_id=eq.${cohortId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            sender_id: string;
            sender_name: string;
            sender_role: "student" | "mentor" | "core_admin";
            content: string;
            sent_at: string;
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                senderId: row.sender_id,
                senderName: row.sender_name,
                senderRole: row.sender_role,
                content: row.content,
                timeLabel: new Date(row.sent_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "cohort_messages",
          filter: `cohort_id=eq.${cohortId}`,
        },
        (payload) => {
          const oldRow = payload.old as { id?: string };
          if (oldRow.id) {
            setMessages((prev) => prev.filter((m) => m.id !== oldRow.id));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [previewMode, cohortId]);

  if (!cohort) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs space-y-2">
        <Users className="h-6 w-6 text-slate-400 mx-auto" />
        <p className="text-sm font-semibold text-slate-900">
          No cohort group assigned yet
        </p>
        <p className="text-xs text-slate-500">
          Once a Career Track is selected, you&apos;ll automatically join peers from the same class band and goal.
        </p>
      </div>
    );
  }

  const trackMeta = getTrackMeta(cohort.careerTrack);
  const canModerate =
    currentUserRole === "mentor" || currentUserRole === "core_admin";
  const rankedMembers = [...cohort.members].sort(
    (a, b) => b.streakDays - a.streakDays || b.consistencyScore - a.consistencyScore
  );

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !cohort) return;

    const text = draft.trim();
    setSending(true);
    try {
      let msgId = `cmsg-${Date.now()}`;
      if (!previewMode) {
        const res = await fetch("/api/cohorts/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cohortId: cohort.id, content: text }),
        });
        const data = await res.json();
        if (!res.ok) {
          onToast?.(data.error ?? "Could not send message.");
          return;
        }
        msgId = data.message.id;
      }

      setMessages((prev) =>
        prev.some((m) => m.id === msgId)
          ? prev
          : [
              ...prev,
              {
                id: msgId,
                senderId: currentUserId ?? "me",
                senderName: currentUserName,
                senderRole: currentUserRole,
                content: text,
                timeLabel: "Just now",
              },
            ]
      );
      setDraft("");
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(messageId: string) {
    if (!previewMode) {
      const res = await fetch("/api/cohorts/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      });
      if (!res.ok) {
        onToast?.("Could not remove message.");
        return;
      }
    }
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    onToast?.("Message removed.");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Peer Streak Board */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                {trackMeta.shortLabel} Cohort
              </p>
              <h3 className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                {cohort.name}
              </h3>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums">
              {cohort.members.length} peers
            </span>
          </div>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            Mentor-moderated group • No private student DMs
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Peer Streaks
            </span>
            <span className="text-[10px] text-slate-400">Class {cohort.classBand}</span>
          </div>
          <div className="divide-y divide-slate-100">
            {rankedMembers.map((member, idx) => {
              const initials = member.fullName
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={member.studentId}
                  className="px-3.5 py-2.5 flex items-center gap-2.5"
                >
                  <span className="text-[11px] font-semibold text-slate-400 w-4 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700 flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate flex items-center gap-1.5">
                      <span className="truncate">{member.fullName}</span>
                      {member.boardFocus && (
                        <span className="shrink-0 rounded bg-amber-50 border border-amber-200 px-1 py-0 text-[9px] font-semibold text-amber-700">
                          Board
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      Class {member.classLevel} • {member.consistencyScore} pts
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-orange-600 tabular-nums">
                    <Flame className="h-3 w-3" />
                    {member.streakDays}d
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Moderated Group Chat */}
      <div className="lg:col-span-8 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col h-[460px] lg:h-[520px] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-900 truncate">
              Group Discussion
            </h4>
            <p className="text-[11px] text-slate-500">
              Ask doubts, share study wins, and stay accountable together
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-10">
              No messages yet. Say hi to your cohort!
            </p>
          ) : (
            messages.map((msg) => {
              const isMine = currentUserId
                ? msg.senderId === currentUserId
                : msg.senderName === currentUserName;
              const isMentorOrAdmin =
                msg.senderRole === "mentor" || msg.senderRole === "core_admin";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-semibold text-slate-500">
                      {isMine ? "You" : msg.senderName}
                    </span>
                    {isMentorOrAdmin && (
                      <span className="rounded bg-indigo-50 border border-indigo-200 px-1 py-0 text-[9px] font-semibold text-indigo-700 capitalize">
                        {msg.senderRole === "core_admin" ? "Admin" : "Mentor"}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      {msg.timeLabel}
                    </span>
                    {canModerate && (
                      <button
                        type="button"
                        onClick={() => handleDelete(msg.id)}
                        aria-label="Remove message"
                        className="text-slate-400 hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed ${
                      isMine
                        ? "bg-slate-900 text-white"
                        : isMentorOrAdmin
                        ? "bg-indigo-50 border border-indigo-200 text-slate-900"
                        : "bg-white border border-slate-200 text-slate-800"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Share a win or ask your cohort..."
            className="flex-1 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white disabled:opacity-40 cursor-pointer shrink-0 hover:bg-slate-800"
            aria-label="Send group message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
