"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, X } from "lucide-react";
import { isValidIndianMobile, normalizeMobile } from "@/backend/lib/auth";
import {
  CAREER_TRACKS,
  getTrackMeta,
  type CareerTrack,
} from "@/backend/lib/tracks";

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

  const inputClass =
    "w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={handleResetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clarity-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="light-portal bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 w-full max-w-lg max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {selectedPlan ? `Selected Plan: ${selectedPlan}` : "Free 7-Day Discovery Week"}
            </p>
            <h3
              id="clarity-modal-title"
              className="text-xl font-bold tracking-tight text-slate-950 mt-0.5"
            >
              {selectedPlan ? "Join Discovery Week" : "Book Career Clarity Session"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-950">
                Request Received!
              </h4>
              <p className="text-sm text-slate-600 mt-1.5 max-w-sm mx-auto leading-relaxed">
                {savedToDb
                  ? "Your details are saved safely. You can also message us on WhatsApp for faster confirmation."
                  : "Tap below to send your details straight to our mentorship team on WhatsApp."}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition"
              >
                <MessageCircle className="h-4 w-4" />
                Continue on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Riya Kumari"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Class *
                </label>
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className={inputClass}
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Board *
                </label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className={inputClass}
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Primary Goal / Track *
                </label>
                <select
                  value={careerTrack}
                  onChange={(e) => setCareerTrack(e.target.value as CareerTrack)}
                  className={inputClass}
                >
                  {CAREER_TRACKS.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.label}
                    </option>
                  ))}
                </select>
              </div>

              {(classLevel === "10" || classLevel === "12") &&
                careerTrack !== "board_excellence" && (
                  <label className="sm:col-span-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boardFocus}
                      onChange={(e) => setBoardFocus(e.target.checked)}
                      className="accent-slate-900"
                    />
                    Also focus on Class {classLevel} {board} Board Exams
                  </label>
                )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Father&apos;s Name *
                </label>
                <input
                  type="text"
                  required
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Parent's full name"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  City / Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Town / Village, District, State"
                  className={inputClass}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-slate-950 hover:bg-slate-800 py-3 text-sm font-semibold text-white transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Request Free Clarity Session"}
            </button>

            <p className="text-center text-[11px] text-slate-500">
              No payment required now • We&apos;ll confirm on WhatsApp within 24 hours.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
