"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, X } from "lucide-react";
import { isValidIndianMobile, normalizeMobile } from "@/backend/lib/auth";
import { CAREER_TRACKS, getTrackMeta, type CareerTrack } from "@/backend/lib/tracks";

interface ClaritySessionModalProps {
  open: boolean;
  onClose: () => void;
  selectedPlan?: string | null;
  whatsappNumber?: string;
}

const BOARDS = ["CBSE", "BSEB", "ICSE", "Other State Board"] as const;
const CLASSES = ["8", "9", "10", "11", "12"] as const;

export function ClaritySessionModal({
  open,
  onClose,
  selectedPlan = null,
  whatsappNumber = "918789198034",
}: ClaritySessionModalProps) {
  const [name, setName] = useState("");
  const [classLevel, setClassLevel] = useState("10");
  const [board, setBoard] = useState<string>("CBSE");
  const [careerTrack, setCareerTrack] = useState<CareerTrack>("explorer");
  const [boardFocus, setBoardFocus] = useState(false);
  const [mobile, setMobile] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  function handleResetAndClose() {
    setSubmitted(false);
    setSavedToDb(false);
    setError(null);
    onClose();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter the student's full name.");
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (fatherName.trim().length < 2) {
      setError("Please enter father's name.");
      return;
    }
    if (address.trim().length < 5) {
      setError("Please enter your full address.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(),
          classLevel: Number(classLevel),
          board,
          careerTrack,
          boardFocus: careerTrack === "board_excellence" ? true : boardFocus,
          mobile,
          fatherName: fatherName.trim(),
          address: address.trim(),
          selectedPlan,
        }),
      });
      if (response.ok) {
        const result = await response.json();
        setSavedToDb(Boolean(result.saved));
      }
    } catch {
      // Even if saving fails offline, still let the user send via WhatsApp.
      setSavedToDb(false);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  }

  const normalizedPhone = normalizeMobile(mobile);
  const introLine = selectedPlan
    ? `Hi OmegaX! I'm interested in the ${selectedPlan} plan (starting with Free Discovery Week).`
    : `Hi OmegaX! I want to book a Free Career Clarity Session.`;
  const whatsappMessage = encodeURIComponent(
    `${introLine}\n` +
      `Name: ${name.trim()}\n` +
      `Class: ${classLevel}\n` +
      `Board: ${board}\n` +
      `Goal Track: ${getTrackMeta(careerTrack).label}${boardFocus || careerTrack === "board_excellence" ? " (+ Board Focus)" : ""}\n` +
      `Mobile: +91 ${normalizedPhone}\n` +
      `Father's Name: ${fatherName.trim()}\n` +
      `Address: ${address.trim()}`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleResetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clarity-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 w-full max-w-lg max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#F8DE22]">
              {selectedPlan ? `Plan: ${selectedPlan}` : "Free Session"}
            </p>
            <h3
              id="clarity-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-white mt-0.5"
            >
              {selectedPlan ? "Join Discovery Week" : "Book Career Clarity Session"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close form"
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-4 space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h4 className="text-lg font-extrabold text-white">
                Request {savedToDb ? "Saved" : "Ready"}, {name.trim()}!
              </h4>
              <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                {savedToDb
                  ? "Your details are saved with OmegaX. Tap below to message us on WhatsApp for faster scheduling."
                  : "Tap below to send your details directly on WhatsApp so the OmegaX team can schedule your free session."}
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-zinc-950 font-extrabold text-sm py-3.5 hover:brightness-110 transition"
              >
                <MessageCircle className="h-4 w-4" />
                Send Details on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/10 transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="clarity-name"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Student Name
              </label>
              <input
                id="clarity-name"
                type="text"
                required
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="clarity-class"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
                >
                  Class
                </label>
                <select
                  id="clarity-class"
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26] transition"
                >
                  {CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      Class {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="clarity-board"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
                >
                  Board
                </label>
                <select
                  id="clarity-board"
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26] transition"
                >
                  {BOARDS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="clarity-track"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Career / Exam Goal
              </label>
              <select
                id="clarity-track"
                value={careerTrack}
                onChange={(e) => {
                  const next = e.target.value as CareerTrack;
                  setCareerTrack(next);
                  if (next === "board_excellence") setBoardFocus(true);
                }}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26] transition"
              >
                {CAREER_TRACKS.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.label}
                  </option>
                ))}
              </select>
              {careerTrack !== "board_excellence" &&
                (classLevel === "10" || classLevel === "12") && (
                  <label className="mt-2 inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boardFocus}
                      onChange={(e) => setBoardFocus(e.target.checked)}
                      className="accent-[#F8DE22]"
                    />
                    Also focusing on 90%+ in Class {classLevel} Boards
                  </label>
                )}
            </div>

            <div>
              <label
                htmlFor="clarity-mobile"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Mobile Number
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-500 font-medium select-none">
                  +91
                </span>
                <input
                  id="clarity-mobile"
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={13}
                  placeholder="9876543210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950/90 border border-white/10 pl-12 pr-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="clarity-father"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Father&apos;s Name
              </label>
              <input
                id="clarity-father"
                type="text"
                required
                placeholder="Enter father's name"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
              />
            </div>

            <div>
              <label
                htmlFor="clarity-address"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Address
              </label>
              <textarea
                id="clarity-address"
                rows={2}
                required
                placeholder="Village / Locality, City, District"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#D12052]/40 bg-[#D12052]/10 px-4 py-2.5 text-xs text-rose-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] py-3.5 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer shadow-[0_10px_28px_-6px_rgba(244,91,38,0.45)]"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
