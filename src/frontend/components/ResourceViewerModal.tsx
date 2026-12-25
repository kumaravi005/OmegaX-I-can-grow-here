"use client";

import { useEffect } from "react";
import { BookOpen, ExternalLink, X } from "lucide-react";
import type { ResourceItem } from "@/frontend/lib/mock-data";

interface ResourceViewerModalProps {
  resource: ResourceItem | null;
  onClose: () => void;
}

function getYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "").trim();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
      const match = u.pathname.match(/^\/embed\/([^/?]+)/);
      if (match?.[1]) return `https://www.youtube-nocookie.com/embed/${match[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function ResourceViewerModal({
  resource,
  onClose,
}: ResourceViewerModalProps) {
  useEffect(() => {
    if (!resource) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [resource, onClose]);

  if (!resource) return null;

  const embedUrl =
    resource.kind === "video" ? getYouTubeEmbedUrl(resource.url) : null;
  const hasExternalUrl =
    resource.url &&
    resource.url.startsWith("http") &&
    !resource.url.includes("youtube.com/results");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
              <span className="uppercase tracking-wider font-semibold text-indigo-600">
                {resource.kind}
              </span>
              <span>•</span>
              <span>{resource.category}</span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 leading-snug">
              {resource.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resource viewer"
            className="text-slate-400 hover:text-slate-900 cursor-pointer shrink-0 p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {embedUrl ? (
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-200">
            <iframe
              src={embedUrl}
              title={resource.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 leading-relaxed space-y-2">
              <p>{resource.description}</p>
              {!hasExternalUrl && (
                <p className="text-xs text-slate-500">
                  Tip: When your mentor shares a direct YouTube video (`watch?v=...` or `youtu.be/...`), it plays right inside OmegaX without leaving the app.
                </p>
              )}
            </div>
          </div>
        )}

        {embedUrl && (
          <p className="text-sm text-slate-600 leading-relaxed">
            {resource.description}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {hasExternalUrl ? (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Original Source
            </a>
          ) : (
            <span className="text-[11px] text-slate-400">
              In-app OmegaX resource
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
