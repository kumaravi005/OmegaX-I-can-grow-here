"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { isValidIndianMobile, normalizeMobile } from "@/backend/lib/auth";
import {
  CAREER_TRACKS,
  getTrackMeta,
  type CareerTrack,
} from "@/backend/lib/tracks";
import {
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  TEL_URL,
  WHATSAPP_URL,
} from "@/frontend/lib/site-content";

const BOARDS = ["CBSE", "BSEB", "ICSE", "Other State Board"] as const;
const CLASSES = ["8", "9", "10", "11", "12"] as const;

export default function ContactPage() {
  const [name, setName] = useState("");
  const [classLevel, setClassLevel] = useState("10");
  const [board, setBoard] = useState<string>("CBSE");
  const [careerTrack, setCareerTrack] = useState<CareerTrack>("explorer");
  const [boardFocus, setBoardFocus] = useState(false);
  const [mobile, setMobile] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [address, setAddress] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Discovery Week (Free)");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);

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
  const whatsappText = encodeURIComponent(
    `Hi OmegaX! I'm interested in ${selectedPlan}.\n` +
      `Name: ${name.trim()}\n` +
      `Class: ${classLevel}\n` +
      `Board: ${board}\n` +
      `Goal Track: ${getTrackMeta(careerTrack).label}\n` +
      `Mobile: +91 ${normalizedPhone}\n` +
      `Father's Name: ${fatherName.trim()}\n` +
      `Address: ${address.trim()}`
  );

  const inputClass =
    "w-full rounded-lg bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

  return (
    <PublicPageShell>
      <section className="py-10 sm:py-14 bg-slate-50 min-h-[70vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Direct Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
                Contact &amp; Enrollment
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Book your free clarity session
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Fill out the short form and our team will connect with you on WhatsApp or call to start your free Discovery Week.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 transition"
              >
                <MessageCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>WhatsApp: {CONTACT_PHONE_DISPLAY}</span>
              </a>
              <a
                href={TEL_URL}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition"
              >
                <Phone className="h-5 w-5 text-slate-600 shrink-0" />
                <span>Call Us: {CONTACT_PHONE}</span>
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-950 mb-1">
                What happens next?
              </p>
              <p>
                Our Core Admin reviews your form, creates your student mobile login, and shares your first Discovery Week session details on WhatsApp.
              </p>
            </div>
          </div>

          {/* Right: Registration Form */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
            {submitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-950">
                  Request Received!
                </h2>
                <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {savedToDb
                    ? "Your details are saved in OmegaX. You can also send them directly on WhatsApp for faster confirmation."
                    : "Tap below to send your details straight to our team on WhatsApp."}
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
                  <a
                    href={`${WHATSAPP_URL}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter full name"
                      className={inputClass}
                    />
                  </div>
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
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Goal Track *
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
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Interested Plan
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Discovery Week (Free)">Discovery Week (Free)</option>
                      <option value="1-Month Starter (₹599 / month)">1-Month Starter (₹599)</option>
                      <option value="3-Month Growth (₹1,499 / 3 months)">3-Month Growth (₹1,499)</option>
                      <option value="6-Month Transform (₹2,499 / 6 months)">6-Month Transform (₹2,499)</option>
                      <option value="1-Year Mastery (₹4,499 / year)">1-Year Mastery (₹4,499)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Father&apos;s Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="Enter father's name"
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
                      placeholder="Village / Town, District, State"
                      className={inputClass}
                    />
                  </div>
                </div>

                {(classLevel === "10" || classLevel === "12") &&
                  careerTrack !== "board_excellence" && (
                    <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={boardFocus}
                        onChange={(e) => setBoardFocus(e.target.checked)}
                        className="accent-slate-900"
                      />
                      Also prioritize Class {classLevel} {board} Board exam preparation
                    </label>
                  )}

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
                  {submitting ? "Submitting..." : "Book Free Career Clarity Session"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
