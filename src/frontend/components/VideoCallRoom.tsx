"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, PhoneOff, Video } from "lucide-react";

interface VideoCallRoomProps {
  sessionTitle: string;
  mentorName: string;
  scheduledLabel: string;
  roomUrl: string;
  backHref: string;
}

export function VideoCallRoom({
  sessionTitle,
  mentorName,
  scheduledLabel,
  roomUrl,
  backHref,
}: VideoCallRoomProps) {
  // Append Jitsi config flags so the embedded call opens cleanly with minimal clutter.
  const embedUrl = roomUrl.includes("meet.jit.si")
    ? `${roomUrl}#config.prejoinPageEnabled=true&config.disableDeepLinking=true&interfaceConfig.SHOW_JITSI_WATERMARK=false&interfaceConfig.MOBILE_APP_PROMO=false`
    : roomUrl;

  return (
    <div className="h-dvh bg-[#060608] text-zinc-100 flex flex-col overflow-hidden">
      {/* Compact Call Header */}
      <header className="shrink-0 border-b border-white/10 bg-[#09090d] px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={backHref}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Video className="h-3.5 w-3.5 text-[#03AED2] shrink-0" />
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate">
                {sessionTitle}
              </h1>
            </div>
            <p className="text-[11px] text-zinc-400 truncate">
              {mentorName} • {scheduledLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={roomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Full Tab
          </a>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D12052] px-3 sm:px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave Call</span>
          </Link>
        </div>
      </header>

      {/* Embedded Jitsi Video Call */}
      <div className="flex-1 relative bg-black">
        <iframe
          src={embedUrl}
          title={sessionTitle}
          allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>

      {/* Mobile Fullscreen Fallback Hint */}
      <div className="sm:hidden shrink-0 border-t border-white/10 bg-[#09090d] px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between text-[11px] text-zinc-400">
        <span>Audio/video issue on phone?</span>
        <a
          href={roomUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#03AED2] underline underline-offset-2"
        >
          Open in full browser
        </a>
      </div>
    </div>
  );
}
