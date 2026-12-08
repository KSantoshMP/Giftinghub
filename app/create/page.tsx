"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Diya, Mandala, Toran, GaneshaLine } from "@/components/ornaments";
import { QRImage } from "@/components/QRCodeBox";
import { QRDownloadButtons } from "@/components/QRDownload";
import { goalIcon } from "@/components/icons";
import type { CelebrationKind, CoupleInput, ThemeKey } from "@/lib/types";
import { KIND_DEFAULT_EVENTS, KIND_EVENT_OFFSETS, KIND_FORMS, KIND_GOAL_TEMPLATES } from "@/lib/celebration";
import { formatINR } from "@/lib/upi";

/** Blank event drafts for a kind's default list. */
function defaultEventsFor(kind: CelebrationKind): EventDraft[] {
  return KIND_DEFAULT_EVENTS[kind].map((e) => ({ name: e.name, date: "", time: e.time, venue: "", address: "" }));
}

const GOAL_TEMPLATES: { title: string; description: string; icon: string; target: number; kind: "fund" | "item"; quantity?: number }[] = [
  {
    title: "Our Honeymoon",
    description: "Our first journey together as husband and wife.",
    icon: "honeymoon",
    target: 200000,
    kind: "fund",
  },
  {
    title: "Our First Home",
    description: "Help us turn our first house into a home.",
    icon: "home",
    target: 500000,
    kind: "fund",
  },
  {
    title: "Kitchen & Home Appliances",
    description: "A good mixer, a better coffee machine, and everything in between.",
    icon: "kitchen",
    target: 75000,
    kind: "fund",
  },
  {
    title: "Meals for the Needy, In Our Name",
    description: "Instead of anything else, feed someone — we will serve together on our first Sunday as a married couple.",
    icon: "charity",
    target: 50000,
    kind: "fund",
  },
  {
    title: "Traditional Dinner Set",
    description: "Guests who prefer handing over a wrapped box can reserve this and bring it in person — no duplicates, no online payment.",
    icon: "dinner",
    target: 8000,
    kind: "item",
    quantity: 2,
  },
  {
    title: "Wedding Bedding & Linen Set",
    description: "For elders and relatives who would rather bless with a wrapped gift at the mandap.",
    icon: "custom",
    target: 6000,
    kind: "item",
    quantity: 2,
  },
];

const THEMES: { key: ThemeKey; label: string; main: string; accent: string; cream: string }[] = [
  { key: "marigold", label: "Marigold & Maroon", main: "#6d1a36", accent: "#c9a227", cream: "#fff8ee" },
  { key: "peacock", label: "Peacock Teal", main: "#12525c", accent: "#c9a227", cream: "#f0f7f6" },
  { key: "rose", label: "Rose & Gold", main: "#9d2a4f", accent: "#c99250", cream: "#fdf3f5" },
];

type EventDraft = { name: string; date: string; time: string; venue: string; address: string };
type GoalDraft = { title: string; description: string; icon: string; targetAmount: string; kind: "fund" | "item"; quantity: string };

const STEP_LABELS = ["Occasion", "Events", "Gifts", "Shagun UPI", "Done"];

/** Shift an ISO date (YYYY-MM-DD) by N days, timezone-safe. */
function shiftDate(iso: string, days: number): string {
  try {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
  } catch {
    return iso;
  }
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-sm font-bold text-maroon">{children}</label>;
}

const inputCls =
  "w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 text-ink placeholder:text-ink-soft/50 focus:border-maroon focus:outline-none focus:ring-2 focus:ring-marigold/30 transition";

export default function CreatePage() {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);

  const [kind, setKind] = useState<CelebrationKind>("wedding");
  const [couple, setCouple] = useState({
    host1: "",
    host2: "",
    milestone: "",
    date: "",
    city: "",
    phone: "",
    story: "",
  });
  const [theme, setTheme] = useState<ThemeKey>("marigold");
  const [events, setEvents] = useState<EventDraft[]>(defaultEventsFor("wedding"));
  const [goals, setGoals] = useState<GoalDraft[]>([]);
  const [upi, setUpi] = useState({ upiId: "", upiName: "" });
  const [invalid, setInvalid] = useState<string[]>([]);
  const eventDateTouched = useRef<boolean[]>([]);

  const shareLink = useMemo(
    () => (slug && typeof window !== "undefined" ? `${window.location.origin}/i/${slug}` : ""),
    [slug]
  );

  const badCls = (id: string) =>
    invalid.includes(id) ? " ring-2 ring-red-400 bg-red-50" : "";

  function clearInvalid(id: string) {
    setInvalid((list) => (list.includes(id) ? list.filter((x) => x !== id) : list));
  }

  function focusFirstBad(bad: string[]) {
    if (!bad.length) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(bad[0]);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    });
  }

  function updateCouple(k: keyof typeof couple, v: string) {
    setCouple((c) => ({ ...c, [k]: v }));
    const idByField: Partial<Record<keyof typeof couple, string>> = {
      host1: "c-host1",
      host2: "c-host2",
      date: "c-date",
      city: "c-city",
    };
    const id = idByField[k];
    if (id) clearInvalid(id);
    if (k === "date" && v) autoDateEventsFor(kind, v);
  }

  /** Choosing the occasion swaps the default events to match it. */
  function pickKind(k: CelebrationKind) {
    setKind(k);
    setEvents(defaultEventsFor(k));
    eventDateTouched.current = [];
    if (couple.date) autoDateEventsFor(k, couple.date);
  }

  /** Pre-fill the default events from the main date (weddings: Mehendi -3, Haldi -2, Sangeet -1). */
  function autoDateEventsFor(k: CelebrationKind, date: string) {
    const defaults = defaultEventsFor(k);
    const offsets = KIND_EVENT_OFFSETS[k];
    setEvents((list) =>
      list.map((e, idx) => {
        const isDefault =
          idx < defaults.length &&
          e.name === defaults[idx].name &&
          !eventDateTouched.current[idx];
        if (!isDefault) return e;
        return { ...e, date: shiftDate(date, offsets[idx] ?? 0) };
      })
    );
  }

  function updateEvent(i: number, k: keyof EventDraft, v: string) {
    if (k === "date") {
      eventDateTouched.current[i] = true;
      clearInvalid(`ev-date-${i}`);
    }
    setEvents((list) => list.map((e, idx) => (idx === i ? { ...e, [k]: v } : e)));
  }
  function updateGoal(i: number, k: keyof GoalDraft, v: string) {
    setGoals((list) => list.map((g, idx) => (idx === i ? { ...g, [k]: v } : g)));
  }
  function addGoalTemplate(t: (typeof GOAL_TEMPLATES)[number]) {
    setGoals((list) =>
      list.some((g) => g.title === t.title)
        ? list
        : [
            ...list,
            {
              title: t.title,
              description: t.description,
              icon: t.icon,
              targetAmount: String(t.target),
              kind: t.kind,
              quantity: t.quantity ? String(t.quantity) : "",
            },
          ]
    );
  }

  function validateStep(s: number): { msg: string; bad: string[] } {
    const bad: string[] = [];
    let msg = "";
    if (s === 0) {
      const f = KIND_FORMS[kind];
      if (!couple.host1.trim()) bad.push("c-host1");
      if (f.host2Required && !couple.host2.trim()) bad.push("c-host2");
      if (!couple.date) bad.push("c-date");
      if (!couple.city.trim()) bad.push("c-city");
      if (bad.length) {
        msg = bad.includes("c-host1")
          ? `Please fill in: ${f.host1Label}.`
          : bad.includes("c-host2")
            ? `Please fill in: ${f.host2Label}.`
            : bad.includes("c-date")
              ? `Please choose your ${f.dateLabel.toLowerCase()}.`
              : "Please enter your city.";
      }
    }
    if (s === 1 && !msg) {
      const named = events.map((e, i) => ({ e, i })).filter(({ e }) => e.name.trim());
      if (!named.some(({ e }) => e.date)) {
        msg = "Please give at least one event a date — tap a date field in the cards above.";
        named.forEach(({ e, i }) => {
          if (!e.date) bad.push(`ev-date-${i}`);
        });
      }
    }
    if (s === 3 && !msg) {
      if (!upi.upiId.trim()) bad.push("u-id");
      if (!upi.upiName.trim()) bad.push("u-name");
      if (bad.length) {
        msg = bad.includes("u-id")
          ? "Please enter your UPI ID (e.g. name@okicici)."
          : "Please enter the payee name registered with your UPI.";
      }
    }
    return { msg, bad };
  }

  function next() {
    const { msg, bad } = validateStep(step);
    if (msg) {
      setError(msg);
      setInvalid(bad);
      focusFirstBad(bad);
      return;
    }
    setError("");
    setInvalid([]);
    setStep((s) => Math.min(s + 1, 4));
  }

  async function submit() {
    const { msg, bad } = validateStep(3);
    if (msg) {
      setError(msg);
      setInvalid(bad);
      focusFirstBad(bad);
      return;
    }
    setError("");
    setInvalid([]);
    setSubmitting(true);
    try {
      const payload: CoupleInput = {
        kind,
        hosts: [couple.host1, couple.host2].map((h) => h.trim()).filter(Boolean),
        milestone: couple.milestone ? Number(couple.milestone) : undefined,
        date: couple.date,
        city: couple.city,
        phone: couple.phone || undefined,
        story: couple.story || undefined,
        theme,
        events: events
          .filter((e) => e.name.trim() && e.date)
          .map((e) => ({ name: e.name, date: e.date, time: e.time, venue: e.venue, address: e.address || undefined })),
        goals: goals
          .filter((g) => g.title.trim() && (g.kind === "item" || Number(g.targetAmount) > 0))
          .map((g) => ({
            title: g.title,
            description: g.description,
            icon: g.icon,
            targetAmount: Number(g.targetAmount) || 0,
            kind: g.kind,
            quantity: g.kind === "item" ? Math.max(1, Number(g.quantity) || 1) : undefined,
          })),
        upiId: upi.upiId,
        upiName: upi.upiName,
      };
      const res = await fetch("/api/couples", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Creation failed");
      const data = (await res.json()) as { slug: string };
      setSlug(data.slug);
      setStep(4);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const whText = shareLink
    ? `You're warmly invited to our ${KIND_FORMS[kind].label.toLowerCase()}! Open the invitation: ${shareLink}`
    : "";

  return (
    <div className="paper-texture min-h-screen">
      {/* header */}
      <header className="border-b border-gold/25 bg-cream/90 backdrop-blur sticky top-0 z-40">
        <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Diya className="w-7 h-7 text-marigold" />
            <span className="font-display text-xl text-maroon">Shagun</span>
          </Link>
          <span className="text-xs font-bold tracking-widest uppercase text-ink-soft">
            Step {Math.min(step + 1, 5)} of 5
          </span>
        </div>
      </header>

      {/* progress */}
      <div className="bg-maroon-deep/95">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between gap-1">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-1">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  i < step || step === 4
                    ? "bg-gold text-maroon-deep"
                    : i === step
                      ? "bg-marigold text-white ring-2 ring-gold-soft/60"
                      : "bg-white/15 text-cream/60"
                }`}
              >
                {i < step || step === 4 ? "✓" : i + 1}
              </span>
              <span
                className={`hidden sm:block text-xs font-bold ${
                  i === step ? "text-gold-soft" : "text-cream/50"
                }`}
              >
                {label}
              </span>
              {i < 4 && <span className="w-4 h-px bg-cream/25 mx-1 hidden sm:block" />}
            </div>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 py-10 pb-24">

        {/* ---------------- STEP 1: Occasion + details ---------------- */}
        {step === 0 && (
          <section className="fade-up">
            <h1 className="font-display text-3xl sm:text-4xl text-maroon">Which celebration?</h1>
            <p className="mt-2 text-ink-soft">Pick the occasion — the form below changes to match it.</p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(Object.keys(KIND_FORMS) as CelebrationKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => pickKind(k)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    kind === k
                      ? "border-gold bg-gold/10 shadow-md scale-[1.02]"
                      : "border-maroon/15 bg-white/80 hover:border-maroon/40"
                  }`}
                >
                  <span className="block font-display text-lg text-maroon leading-tight">{KIND_FORMS[k].label}</span>
                  <span className="mt-1 block text-xs text-ink-soft leading-snug">{KIND_FORMS[k].blurb}</span>
                </button>
              ))}
            </div>

            <h2 className="mt-10 font-display text-2xl sm:text-3xl text-maroon">{KIND_FORMS[kind].label} details</h2>
            <div className="mt-6 grid sm:grid-cols-2 gap-5">
              <div>
                <Label>{KIND_FORMS[kind].host1Label}</Label>
                <input id="c-host1" className={inputCls + badCls("c-host1")} placeholder={KIND_FORMS[kind].host1Placeholder} value={couple.host1} onChange={(e) => updateCouple("host1", e.target.value)} />
              </div>
              {KIND_FORMS[kind].host2Label && (
                <div>
                  <Label>
                    {KIND_FORMS[kind].host2Label}
                    {KIND_FORMS[kind].host2Required ? "" : " (optional)"}
                  </Label>
                  <input id="c-host2" className={inputCls + badCls("c-host2")} placeholder={KIND_FORMS[kind].host2Placeholder} value={couple.host2} onChange={(e) => updateCouple("host2", e.target.value)} />
                </div>
              )}
              {KIND_FORMS[kind].milestoneLabel && (
                <div>
                  <Label>{KIND_FORMS[kind].milestoneLabel}</Label>
                  <input id="c-milestone" type="number" min="0" className={inputCls} placeholder={KIND_FORMS[kind].milestonePlaceholder} value={couple.milestone} onChange={(e) => updateCouple("milestone", e.target.value)} />
                </div>
              )}
              <div>
                <Label>{KIND_FORMS[kind].dateLabel}</Label>
                <input type="date" id="c-date" className={inputCls + badCls("c-date")} value={couple.date} onChange={(e) => updateCouple("date", e.target.value)} />
              </div>
              <div>
                <Label>City</Label>
                <input id="c-city" className={inputCls + badCls("c-city")} placeholder="e.g. Jaipur" value={couple.city} onChange={(e) => updateCouple("city", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Label>Phone (optional — for your own records)</Label>
                <input className={inputCls} placeholder="e.g. +91 98765 43210" value={couple.phone} onChange={(e) => updateCouple("phone", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Label>Your story / invite note (optional)</Label>
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder={KIND_FORMS[kind].storyPlaceholder}
                  value={couple.story}
                  onChange={(e) => updateCouple("story", e.target.value)}
                />
              </div>
            </div>
          </section>
        )}

        {/* ---------------- STEP 2: Events ---------------- */}
        {step === 1 && (
          <section className="fade-up">
            <h1 className="font-display text-3xl sm:text-4xl text-maroon">{KIND_FORMS[kind].label} events</h1>
            <p className="mt-2 text-ink-soft">Your invitation will show every celebration with date, time and venue.</p>
            <p className="mt-1 text-xs text-ink-soft/80">
              We pre-filled the dates from your {KIND_FORMS[kind].dateLabel.toLowerCase()} — change any of them if you like.
            </p>

            <div className="mt-8">
              <Label>Card theme</Label>
              <div className="grid grid-cols-3 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTheme(t.key)}
                    className={`rounded-2xl border-2 p-3 text-left transition ${
                      theme === t.key ? "border-gold shadow-md scale-[1.02]" : "border-transparent hover:border-gold/40"
                    }`}
                    style={{ background: t.cream }}
                  >
                    <span className="block h-8 w-full rounded-lg mb-2" style={{ background: `linear-gradient(135deg, ${t.main}, ${t.accent})` }} />
                    <span className="text-xs font-bold text-ink">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-4">
              {events.map((ev, i) => (
                <div key={i} className="rounded-2xl border border-maroon/20 bg-white/80 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      className="font-display text-lg text-maroon bg-transparent border-b border-transparent focus:border-maroon/40 outline-none w-full"
                      value={ev.name}
                      onChange={(e) => updateEvent(i, "name", e.target.value)}
                      placeholder="Event name"
                    />
                    {events.length > 1 && (
                      <button
                        type="button"
                        className="text-xs font-bold text-ink-soft hover:text-maroon"
                        onClick={() => setEvents((list) => list.filter((_, idx) => idx !== i))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="mt-4 grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Date</label>
                      <input type="date" id={`ev-date-${i}`} className={inputCls + badCls(`ev-date-${i}`)} value={ev.date} onChange={(e) => updateEvent(i, "date", e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Time</label>
                      <input className={inputCls} placeholder="7:30 PM" value={ev.time} onChange={(e) => updateEvent(i, "time", e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Venue</label>
                      <input className={inputCls} placeholder="e.g. Crystal Hall, Hotel Grandeur" value={ev.venue} onChange={(e) => updateEvent(i, "venue", e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Address (optional)</label>
                      <input className={inputCls} placeholder="Area, city" value={ev.address} onChange={(e) => updateEvent(i, "address", e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setEvents((list) => [...list, { name: "", date: "", time: "", venue: "", address: "" }])}
                className="w-full rounded-2xl border-2 border-dashed border-maroon/30 py-4 font-bold text-maroon hover:bg-maroon/5 transition"
              >
                + Add another event
              </button>
            </div>
          </section>
        )}

        {/* ---------------- STEP 3: Goals ---------------- */}
        {step === 2 && (
          <section className="fade-up">
            <h1 className="font-display text-3xl sm:text-4xl text-maroon">Your gift goals</h1>
            <p className="mt-2 text-ink-soft">
              What do you really need? Guests contribute to these goals instead of buying another
              pressure cooker. You can skip this — an invitation-only page is fine too.
            </p>

            <div className="mt-6">
              <Label>Popular goals — tap to add</Label>
              <div className="grid sm:grid-cols-2 gap-3">
                {(kind === "wedding" ? GOAL_TEMPLATES : KIND_GOAL_TEMPLATES[kind]).map((t) => {
                  const Icon = goalIcon(t.icon);
                  const added = goals.some((g) => g.title === t.title);
                  return (
                    <button
                      key={t.title}
                      type="button"
                      onClick={() => addGoalTemplate(t)}
                      disabled={added}
                      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                        added
                          ? "border-gold bg-gold/10 opacity-70"
                          : "border-maroon/20 bg-white/80 hover:border-maroon/50 hover:shadow-sm"
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-maroon text-gold-soft">
                        <Icon className="w-6 h-6" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold text-maroon text-sm">{t.title}</span>
                        <span className="block text-xs text-ink-soft truncate">
                          {t.kind === "item"
                            ? `Bring in person · limit ${t.quantity ?? 1} guest${(t.quantity ?? 1) > 1 ? "s" : ""}`
                            : `Money pool · suggested ${formatINR(t.target)}`}
                        </span>
                      </span>
                      <span className="ml-auto text-xs font-bold text-marigold shrink-0">{added ? "Added" : "+ Add"}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setGoals((list) => [...list, { title: "", description: "", icon: "custom", targetAmount: "", kind: "fund", quantity: "" }])}
                  className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-maroon/30 p-4 text-left text-maroon font-bold hover:bg-maroon/5 transition"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-maroon/30 text-maroon text-xl">+</span>
                  Custom goal
                </button>
              </div>
            </div>

            {goals.length > 0 && (
              <div className="mt-6 space-y-4">
                <Label>Your goals ({goals.length})</Label>
                {goals.map((g, i) => {
                  const Icon = goalIcon(g.icon);
                  return (
                    <div key={i} className="rounded-2xl border border-maroon/20 bg-white/80 p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon text-gold-soft">
                          <Icon className="w-5 h-5" />
                        </span>
                        <input
                          className="font-bold text-maroon bg-transparent border-b border-transparent focus:border-maroon/40 outline-none w-full"
                          placeholder="Goal title"
                          value={g.title}
                          onChange={(e) => updateGoal(i, "title", e.target.value)}
                        />
                        <button
                          type="button"
                          className="text-xs font-bold text-ink-soft hover:text-maroon shrink-0"
                          onClick={() => setGoals((list) => list.filter((_, idx) => idx !== i))}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(["fund", "item"] as const).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => updateGoal(i, "kind", k)}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                              g.kind === k
                                ? "bg-maroon text-cream"
                                : "border border-maroon/25 text-maroon hover:bg-maroon/5"
                            }`}
                          >
                            {k === "fund" ? "Money pool" : "Bring in person"}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-ink-soft">
                        {g.kind === "fund"
                          ? "Guests contribute shagun towards this goal via UPI."
                          : "Guests reserve the item and hand it over in person — no online payment. Prevents duplicates."}
                      </p>
                      <div className="mt-3 grid sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Description</label>
                          <input className={inputCls} placeholder="Shown to guests under the goal" value={g.description} onChange={(e) => updateGoal(i, "description", e.target.value)} />
                        </div>
                        {g.kind === "fund" ? (
                          <div>
                            <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">Target (₹)</label>
                            <input type="number" min="100" className={inputCls} placeholder="50000" value={g.targetAmount} onChange={(e) => updateGoal(i, "targetAmount", e.target.value)} />
                          </div>
                        ) : (
                          <div>
                            <label className="mb-1 block text-xs font-bold text-ink-soft uppercase tracking-wide">How many guests may bring this?</label>
                            <input type="number" min="1" max="10" className={inputCls} placeholder="2" value={g.quantity} onChange={(e) => updateGoal(i, "quantity", e.target.value)} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ---------------- STEP 4: UPI ---------------- */}
        {step === 3 && (
          <section className="fade-up">
            <h1 className="font-display text-3xl sm:text-4xl text-maroon">Shagun UPI details</h1>
            <p className="mt-2 text-ink-soft">Guests will bless you with shagun straight to your UPI.</p>

            <div className="mt-6 rounded-2xl border border-gold/40 bg-gold/10 p-5 flex gap-4">
              <Diya className="w-8 h-8 shrink-0 text-marigold" />
              <p className="text-sm leading-relaxed text-ink">
                <strong className="text-maroon">Your money stays yours.</strong> Guests scan your
                UPI QR and pay you directly from GPay, PhonePe or Paytm. Shagun never holds, moves
                or takes a cut of your money — this is a prototype, and even the real product will
                work this way.
              </p>
            </div>

            <div className="mt-8 grid sm:grid-cols-2 gap-5">
              <div>
                <Label>Your UPI ID</Label>
                <input id="u-id" className={inputCls + badCls("u-id")} placeholder="e.g. priya.sharma@okhdfcbank" value={upi.upiId} onChange={(e) => { setUpi((u) => ({ ...u, upiId: e.target.value })); clearInvalid("u-id"); }} />
                <p className="mt-1.5 text-xs text-ink-soft">Find it in your UPI app under your profile.</p>
              </div>
              <div>
                <Label>Payee name (as registered)</Label>
                <input id="u-name" className={inputCls + badCls("u-name")} placeholder="e.g. Priya Sharma" value={upi.upiName} onChange={(e) => { setUpi((u) => ({ ...u, upiName: e.target.value })); clearInvalid("u-name"); }} />
                <p className="mt-1.5 text-xs text-ink-soft">Guests will see this name before paying — it builds trust.</p>
              </div>
            </div>
          </section>
        )}

        {/* ---------------- STEP 5: Done ---------------- */}
        {step === 4 && slug && (
          <section className="fade-up text-center">
            <div className="relative rounded-3xl bg-maroon-deep card-frame p-8 sm:p-12 text-cream">
              <div className="absolute -top-2 left-0 right-0 text-gold-soft overflow-hidden rounded-t-3xl opacity-90">
                <Toran className="w-full h-6" />
              </div>
              <GaneshaLine className="mt-3 text-[11px] text-gold-soft tracking-[0.3em]" />
              <h1 className="mt-5 font-display text-3xl sm:text-4xl gold-grad-text">
                Your invitation is ready!
              </h1>
              <p className="mt-3 text-[color:var(--color-gold-pale)]/85">
                One link for everything — events, RSVP, wishes and shagun.
              </p>

              <div className="mt-8 inline-block rounded-2xl bg-cream p-4 shadow-xl">
                <QRImage text={shareLink} size={200} className="rounded-lg" />
                <p className="mt-2 text-[11px] font-bold text-ink-soft uppercase tracking-widest">
                  Your unique QR — scan opens the invitation
                </p>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/i/${slug}`}
                  className="rounded-full bg-marigold px-7 py-3 font-bold text-white shadow-lg hover:bg-[color:#d97a12] transition"
                >
                  View invitation
                </Link>
                <Link
                  href={`/dashboard/${slug}`}
                  className="rounded-full border-2 border-gold/60 px-7 py-3 font-bold text-gold-soft hover:bg-gold/10 transition"
                >
                  Open dashboard
                </Link>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(whText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-[color:#25D366] px-7 py-3 font-bold text-white shadow-lg hover:brightness-95 transition"
                >
                  Share on WhatsApp
                </a>
              </div>
            </div>

            {/* physical card downloads */}
            <div className="mt-6 rounded-2xl border border-gold/40 bg-white/85 p-5 shadow-sm text-left">
              <p className="font-display text-lg text-maroon">For your physical invitation card</p>
              <p className="mt-1 text-sm text-ink-soft">
                Every invitation gets its own unique QR. Download it and give the file to your card
                printer. Guests scan it with any phone camera and your invitation opens.
              </p>
              <div className="mt-4">
                <QRDownloadButtons
                  showCopy
                  info={{
                    url: shareLink,
                    slug,
                    title: `${KIND_FORMS[kind].label} Invitation`,
                    names: [couple.host1, couple.host2].map((h) => h.trim()).filter(Boolean).join(" & "),
                    dateIso: couple.date,
                    city: couple.city,
                  }}
                />
              </div>
            </div>

            <p className="mt-6 text-sm text-ink-soft break-all">
              Your link: <span className="font-bold text-maroon">{shareLink}</span>
            </p>
          </section>
        )}

        {/* ---------------- Nav buttons ---------------- */}
        {step < 4 && (
          <div className="mt-10">
            {error && (
              <p
                role="alert"
                className="mb-5 rounded-xl border-2 border-red-400 bg-red-50 px-4 py-3 text-sm font-bold text-maroon"
              >
                {error}
              </p>
            )}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="rounded-full px-6 py-3 font-bold text-ink-soft disabled:opacity-40 hover:text-maroon transition"
              >
                ← Back
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={next}
                  className="rounded-full bg-maroon px-9 py-3.5 font-bold text-cream shadow-lg shadow-maroon/25 hover:bg-maroon-deep transition"
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="rounded-full bg-marigold px-9 py-3.5 font-bold text-white shadow-lg shadow-marigold/30 hover:bg-[color:#d97a12] disabled:opacity-60 transition"
                >
                  {submitting ? "Creating..." : "Create my invitation"}
                </button>
              )}
            </div>
            {step === 2 && goals.length === 0 && (
              <p className="mt-3 text-center text-xs text-ink-soft">
                No gift goals yet? That's fine — continue for an invitation-only page.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
