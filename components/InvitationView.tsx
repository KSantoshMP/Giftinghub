"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Diya, Mandala, Toran, LotusDivider, GaneshaLine, Paisley } from "@/components/ornaments";
import { QRImage } from "@/components/QRCodeBox";
import { goalIcon, eventIcon } from "@/components/icons";
import { SecretGiftBoard } from "@/components/SecretGiftBoard";
import type { Couple, Goal, Side, Source } from "@/lib/types";
import { coupleDisplayName, heroCopy, kindHasSides, waInviteText } from "@/lib/celebration";
import {
  buildUpiUri,
  formatINR,
  formatDateLong,
  formatDateTimeShort,
  calendarLink,
  mapsLink,
  goalTotal,
} from "@/lib/upi";

/* ------------------------------------------------------------------ */
/* Countdown                                                           */
/* ------------------------------------------------------------------ */
function Countdown({ date }: { date: string }) {
  const target = useMemo(() => new Date(`${date}T00:00:00`).getTime(), [date]);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null) {
    return <div className="h-16" aria-hidden="true" />;
  }
  const diff = target - now;
  if (diff <= 0) {
    return (
      <p className="font-display text-2xl text-[color:var(--th-gold)]">
        Just Married!
      </p>
    );
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const cells = [
    { v: d, l: "days" },
    { v: h, l: "hours" },
    { v: m, l: "minutes" },
    { v: s, l: "seconds" },
  ];
  return (
    <div className="flex justify-center gap-3 sm:gap-4">
      {cells.map((c) => (
        <div
          key={c.l}
          className="min-w-[64px] rounded-xl border border-[color:var(--th-gold)]/50 bg-white/10 px-3 py-2 backdrop-blur-sm"
        >
          <p className="font-display text-2xl sm:text-3xl text-[color:var(--th-gold-soft)]">
            {String(c.v).padStart(2, "0")}
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--th-gold-pale,var(--color-gold-pale))] opacity-80">
            {c.l}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contribute modal                                                    */
/* ------------------------------------------------------------------ */
const SHAGUN_PRESETS = [501, 1001, 2101, 5001];
const NRI_FEE_RATE = 0.025;

/* ------------------------------------------------------------------ */
/* Side picker — Bride's / Groom's side / Common (family ledger)       */
/* ------------------------------------------------------------------ */
function SidePicker({ side, onChange }: { side: Side | null; onChange: (s: Side) => void }) {
  const options: { key: Side; label: string }[] = [
    { key: "bride", label: "Bride's side" },
    { key: "groom", label: "Groom's side" },
    { key: "common", label: "Common friend" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          className={`rounded-xl border-2 py-2 text-xs font-bold transition ${
            side === o.key
              ? "border-[color:var(--th-main)] bg-[color:var(--th-main)] text-white"
              : "border-maroon/20 bg-white text-ink hover:border-[color:var(--th-main)]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Digital Shagun Certificate (kept by NRI guests)                     */
/* ------------------------------------------------------------------ */
function ShagunCertificate({
  couple,
  guestName,
  amount,
  goalTitle,
  certId,
}: {
  couple: Couple;
  guestName: string;
  amount: number;
  goalTitle: string;
  certId: string;
}) {
  return (
    <div className="rounded-2xl border-2 border-[color:var(--th-gold)] bg-white p-2 shadow-inner">
      <div className="rounded-xl border border-[color:var(--th-gold)]/60 p-4 text-center">
        <GaneshaLine className="text-[9px] text-[color:var(--th-main)] tracking-[0.3em]" />
        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[color:var(--th-gold)]">
          Digital Shagun Certificate
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          This certifies that{" "}
          <strong className="text-ink">{guestName || "A well-wisher"}</strong> blessed{" "}
          <strong className="text-[color:var(--th-main)]">
            {coupleDisplayName(couple)}
          </strong>{" "}
          with <strong className="text-ink">{formatINR(amount)}</strong>
        </p>
        <p className="mt-1 text-xs text-ink-soft">towards {goalTitle}</p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-[color:var(--th-gold)]/60" />
          <Diya className="w-4 h-4 text-marigold" />
          <span className="h-px w-8 bg-[color:var(--th-gold)]/60" />
        </div>
        <p className="mt-2 text-[10px] text-ink-soft">
          Certificate {certId} ·{" "}
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        <p className="mt-1 text-[10px] text-ink-soft/80">
          Delivered instantly to the couple — a keepsake for you.
        </p>
      </div>
    </div>
  );
}

function ContributeModal({
  couple,
  goal,
  onClose,
  onDone,
}: {
  couple: Couple;
  goal: Goal;
  onClose: () => void;
  onDone: (updated: Couple) => void;
}) {
  const [stage, setStage] = useState<"details" | "pay" | "nri" | "thanks">("details");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number>(1001);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");
  const [side, setSide] = useState<Side | null>(null);
  const [source, setSource] = useState<Source>("upi");
  const [certId, setCertId] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [saveError, setSaveError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const needSide = kindHasSides(couple.kind);

  const effectiveAmount = custom.trim() ? Math.max(1, Math.round(Number(custom))) : amount;
  const nriFee = Math.round(effectiveAmount * NRI_FEE_RATE);
  const guestCode = name.trim() ? name.trim().replace(/\s+/g, "").slice(0, 12) : "Shagun";
  const upiUri = buildUpiUri(
    couple.upiId,
    couple.upiName,
    effectiveAmount,
    `Shagun-${guestCode} ${goal.title}`
  );

  /* Guests on phones used to see dead buttons here, because the buttons were
     disabled until the name and side were filled. Now every tap gets a clear
     message instead. */
  function tryStart(next: "pay" | "nri") {
    if (!name.trim()) {
      setFormError("Please add your name first, so the couple knows who blessed them.");
      nameRef.current?.focus();
      return;
    }
    if (needSide && !side) {
      setFormError("Please pick where you are blessing from.");
      return;
    }
    setFormError("");
    setSaveError("");
    setStage(next);
  }

  async function confirmSent(via: Source) {
    setBusy(true);
    setSaveError("");
    try {
      const res = await fetch(`/api/couples/${couple.slug}/contribute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: goal.id,
          guestName: name,
          amount: effectiveAmount,
          message,
          side: side ?? "common",
          source: via,
        }),
      });
      if (res.ok) {
        const updated = (await res.json()) as Couple;
        onDone(updated);
        if (via === "nri") {
          setCertId(`SHGN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
        }
        setSource(via);
        setStage("thanks");
      } else {
        setSaveError("Could not save your shagun. Please check your internet and try again.");
      }
    } catch {
      setSaveError("Could not save your shagun. Please check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-6"
      onClick={stage === "pay" ? undefined : onClose}
    >
      <div
        className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[color:var(--th-cream)] paper-texture shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[color:var(--th-main)] rounded-t-3xl px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl text-[color:var(--th-gold-soft)]">
              {stage === "thanks" ? "Thank you!" : goal.title}
            </h3>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded-full bg-white/15 h-8 w-8 text-lg leading-none text-white hover:bg-white/25"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {stage === "details" && (
            <>
              <p className="text-sm text-ink-soft">
                Your blessing goes <strong className="text-ink">directly to the couple's UPI</strong> —
                instantly and privately.
              </p>

              <label className="mt-5 block text-sm font-bold text-ink">Your name</label>
              <input
                ref={nameRef}
                className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
                placeholder="e.g. Meera & Rohan"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError("");
                }}
              />

              {needSide && (
                <>
                  <label className="mt-5 block text-sm font-bold text-ink">You are blessing from</label>
                  <p className="mt-1 text-xs text-ink-soft">
                    This goes into the family's shagun ledger — so the hisaab stays clean and
                    thank-yous never get missed.
                  </p>
                  <div className="mt-2">
                    <SidePicker
                      side={side}
                      onChange={(s) => {
                        setSide(s);
                        setFormError("");
                      }}
                    />
                  </div>
                </>
              )}

              <label className="mt-5 block text-sm font-bold text-ink">Shagun amount</label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {SHAGUN_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setAmount(p);
                      setCustom("");
                    }}
                    className={`rounded-xl border-2 py-2.5 text-sm font-bold transition ${
                      !custom && amount === p
                        ? "border-[color:var(--th-main)] bg-[color:var(--th-main)] text-white"
                        : "border-maroon/20 bg-white text-ink hover:border-[color:var(--th-main)]"
                    }`}
                  >
                    ₹{p.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="1"
                className="mt-2 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-marigold/30"
                placeholder="Custom amount (tradition says end it in 1!)"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
              />

              <label className="mt-5 block text-sm font-bold text-ink">A message for the couple (optional)</label>
              <textarea
                rows={2}
                className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-marigold/30"
                placeholder="Blessings for the new journey..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <label className="mt-6 block text-sm font-bold text-ink">
                How would you like to send it?
              </label>
              <div className="mt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => tryStart("pay")}
                  className="w-full rounded-full bg-[color:var(--th-main)] py-3.5 font-bold text-white shadow-lg hover:opacity-95 transition"
                >
                  UPI · free — GPay, PhonePe, Paytm
                </button>
                <button
                  type="button"
                  onClick={() => tryStart("nri")}
                  className="w-full rounded-full border-2 border-[color:var(--th-main)]/40 py-3.5 font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 transition"
                >
                  Card from abroad · +2.5% FX fee
                </button>
              </div>
              {formError && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-maroon"
                >
                  {formError}
                </p>
              )}
              <p className="mt-3 text-center text-[11px] text-ink-soft">
                Only the couple can see your name and amount.
              </p>
            </>
          )}

          {stage === "pay" && (
            <>
              <div className="text-center">
                <p className="text-sm text-ink-soft">Scan with any UPI app to send</p>
                <p className="font-display text-3xl text-[color:var(--th-main)] mt-1">
                  {formatINR(effectiveAmount)}
                </p>
                <p className="text-xs text-ink-soft mt-0.5">to {couple.upiName} · {couple.upiId}</p>
              </div>

              <div className="mt-5 mx-auto w-fit rounded-2xl border-2 border-[color:var(--th-gold)]/50 bg-white p-4 shadow-lg">
                <QRImage text={upiUri} size={230} dark="#2b1521" light="#ffffff" />
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-ink-soft">
                {["GPay", "PhonePe", "Paytm", "any UPI app"].map((a) => (
                  <span key={a} className="rounded-full bg-white border border-maroon/15 px-2.5 py-1">{a}</span>
                ))}
              </div>

              <a
                href={upiUri}
                className="mt-5 block w-full rounded-full bg-[color:var(--th-main)] py-3.5 text-center font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                Open UPI app on this phone
              </a>
              <button
                type="button"
                disabled={busy}
                onClick={() => confirmSent("upi")}
                className="mt-3 block w-full rounded-full border-2 border-[color:var(--th-main)]/40 py-3.5 font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 disabled:opacity-60 transition"
              >
                {busy ? "Saving..." : "I've sent my shagun"}
              </button>
              {saveError && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-maroon"
                >
                  {saveError}
                </p>
              )}
              <p className="mt-3 text-center text-[11px] text-ink-soft">
                Your name rides inside the payment note — the couple's bank statement tells them
                it is you. Money moves directly from you to the couple; Shagun never touches it.
              </p>
            </>
          )}

          {stage === "nri" && (
            <>
              <div className="text-center">
                <p className="text-sm text-ink-soft">Sending your blessing from abroad</p>
                <p className="font-display text-3xl text-[color:var(--th-main)] mt-1">
                  {formatINR(effectiveAmount)}
                </p>
                <p className="text-xs text-ink-soft mt-0.5">to {coupleDisplayName(couple)}, instantly in rupees</p>
              </div>

              <div className="mt-4 rounded-2xl border border-maroon/20 bg-white px-4 py-3 text-sm">
                <div className="flex justify-between text-ink-soft">
                  <span>Shagun to the couple</span>
                  <span className="font-bold text-ink">{formatINR(effectiveAmount)}</span>
                </div>
                <div className="mt-1.5 flex justify-between text-ink-soft">
                  <span>Cross-border card fee (2.5%)</span>
                  <span className="font-bold text-ink">{formatINR(nriFee)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-maroon/15 pt-2 font-bold text-[color:var(--th-main)]">
                  <span>Charged to your card</span>
                  <span>{formatINR(effectiveAmount + nriFee)}</span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                The couple receives the full shagun in rupees, instantly. The fee covers currency
                conversion and instant delivery — and you keep a{" "}
                <strong className="text-ink">Digital Shagun Certificate</strong> as a memento.
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={() => confirmSent("nri")}
                className="mt-5 w-full rounded-full bg-[color:var(--th-main)] py-3.5 font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-60 transition"
              >
                {busy ? "Processing..." : `Pay ${formatINR(effectiveAmount + nriFee)} by card`}
              </button>
              {saveError && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-maroon"
                >
                  {saveError}
                </p>
              )}
              <p className="mt-3 text-center text-[11px] text-ink-soft">
                Prototype note: in the live product this opens a secure card checkout. Here it
                records instantly so you can see the full flow.
              </p>
            </>
          )}

          {stage === "thanks" && (
            <div className="text-center py-6">
              {source === "nri" && certId ? (
                <ShagunCertificate
                  couple={couple}
                  guestName={name}
                  amount={effectiveAmount}
                  goalTitle={goal.title}
                  certId={certId}
                />
              ) : (
                <Mandala className="mx-auto w-24 h-24 text-[color:var(--th-gold)]" />
              )}
              <h4 className="mt-4 font-display text-2xl text-[color:var(--th-main)]">
                Your blessings are on their way
              </h4>
              <p className="mt-2 text-sm text-ink-soft">
                {name ? `${name}, thank` : "Thank"} you for gifting {formatINR(effectiveAmount)} towards{" "}
                {goal.title}. The couple will treasure it.
              </p>
              <button
                onClick={onClose}
                className="mt-6 rounded-full bg-[color:var(--th-main)] px-8 py-3 font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RSVP + Wish forms                                                   */
/* ------------------------------------------------------------------ */
function RsvpBox({ couple, onUpdate }: { couple: Couple; onUpdate: (c: Couple) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function send(attending: "yes" | "no") {
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/couples/${couple.slug}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: name, attending }),
      });
      if (res.ok) {
        onUpdate((await res.json()) as Couple);
        setDone(name.trim());
      } else {
        setError("Could not save your RSVP. Please check your internet and try again.");
      }
    } catch {
      setError("Could not save your RSVP. Please check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  const yesCount = couple.rsvps.filter((r) => r.attending === "yes").length;

  if (done) {
    return (
      <div className="text-center py-4">
        <p className="font-display text-2xl text-[color:var(--th-main)]">
          Thank you, {done}!
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          Your RSVP is recorded. {yesCount} guests have confirmed so far.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <input
        className="w-full rounded-full border border-maroon/25 bg-white px-5 py-3 text-center focus:outline-none focus:ring-2 focus:ring-marigold/30"
        placeholder="Your name / family name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() => send("yes")}
          className="rounded-full bg-[color:var(--th-main)] py-3 font-bold text-white shadow-md hover:opacity-95 disabled:opacity-40 transition"
        >
          Joyfully accept
        </button>
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() => send("no")}
          className="rounded-full border-2 border-[color:var(--th-main)]/40 py-3 font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 disabled:opacity-40 transition"
        >
          Regretfully decline
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-maroon"
        >
          {error}
        </p>
      )}
      <p className="mt-3 text-center text-xs text-ink-soft">
        {yesCount > 0 ? `${yesCount} guests have already said yes` : "Be the first to RSVP"}
      </p>
    </div>
  );
}

function WishBox({ couple, onUpdate }: { couple: Couple; onUpdate: (c: Couple) => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    if (!name.trim() || !message.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/couples/${couple.slug}/wish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: name, message }),
      });
      if (res.ok) {
        onUpdate((await res.json()) as Couple);
        setMessage("");
        setSent(true);
      } else {
        setError("Could not add your blessing. Please check your internet and try again.");
      }
    } catch {
      setError("Could not add your blessing. Please check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-xl">
      {sent && (
        <p className="mb-4 rounded-xl bg-[color:var(--th-gold)]/15 border border-[color:var(--th-gold)]/40 px-4 py-3 text-center text-sm font-bold text-ink">
          Your blessing has been added below. Thank you!
        </p>
      )}
      <div className="grid sm:grid-cols-[1fr_2fr] gap-3">
        <input
          className="rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
          placeholder="Write a blessing or wish for the couple..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <div className="text-center mt-4">
        <button
          type="button"
          disabled={busy || !name.trim() || !message.trim()}
          onClick={send}
          className="rounded-full bg-[color:var(--th-main)] px-9 py-3 font-bold text-white shadow-md hover:opacity-95 disabled:opacity-40 transition"
        >
          {busy ? "Sending..." : "Send your blessing"}
        </button>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-maroon"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "Bring In Person" reservation modal                                */
/* ------------------------------------------------------------------ */
function ReserveModal({
  couple,
  goal,
  onClose,
  onDone,
}: {
  couple: Couple;
  goal: Goal;
  onClose: () => void;
  onDone: (updated: Couple) => void;
}) {
  const [name, setName] = useState("");
  const [side, setSide] = useState<Side | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const needSide = kindHasSides(couple.kind);

  const slots = goal.quantity ?? 1;
  const full = goal.reservations.length >= slots;

  async function submit() {
    if (!name.trim() || (needSide && !side)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/couples/${couple.slug}/reserve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId: goal.id, guestName: name, side: side ?? "common", note }),
      });
      if (res.ok) {
        onDone((await res.json()) as Couple);
        setDone(true);
      } else {
        setError("Could not reserve — the item may have just filled up.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[color:var(--th-cream)] paper-texture shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[color:var(--th-main)] rounded-t-3xl px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl text-[color:var(--th-gold-soft)]">
              {done ? "See you at the celebration!" : goal.title}
            </h3>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded-full bg-white/15 h-8 w-8 text-lg leading-none text-white hover:bg-white/25"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {done ? (
            <div className="text-center py-6">
              <Mandala className="mx-auto w-24 h-24 text-[color:var(--th-gold)]" />
              <h4 className="mt-4 font-display text-2xl text-[color:var(--th-main)]">
                Reserved for you
              </h4>
              <p className="mt-2 text-sm text-ink-soft">
                {name.trim() ? `${name.trim()}, the` : "The"} couple now knows you are bringing
                this. No payment needed — just wrap it nicely!
              </p>
              <button
                onClick={onClose}
                className="mt-6 rounded-full bg-[color:var(--th-main)] px-8 py-3 font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink-soft">
                You would rather hand over a wrapped box in person at the celebration? Perfect — reserve this
                item so nobody else brings the same one.{" "}
                <strong className="text-ink">No online payment, no login.</strong>
              </p>

              {full && (
                <p className="mt-3 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-2.5 text-xs font-bold text-maroon">
                  All {slots} {slots === 1 ? "slot is" : "slots are"} already reserved — but the
                  couple would love a shagun instead!
                </p>
              )}
              {error && (
                <p className="mt-3 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-2.5 text-xs font-bold text-maroon">
                  {error}
                </p>
              )}

              <label className="mt-5 block text-sm font-bold text-ink">Your name / family name</label>
              <input
                className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
                placeholder="e.g. Sudha Mausi & family"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <label className="mt-5 block text-sm font-bold text-ink">You are from</label>
              <p className="mt-1 text-xs text-ink-soft">
                This goes into the family's shagun ledger — so the hisaab stays clean.
              </p>
              <div className="mt-2">
                <SidePicker side={side} onChange={setSide} />
              </div>

              <label className="mt-5 block text-sm font-bold text-ink">
                A note for the couple (optional)
              </label>
              <input
                className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-marigold/30"
                placeholder="e.g. We will hand it over at the reception"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />

              <button
                type="button"
                disabled={busy || !name.trim() || !side || full}
                onClick={submit}
                className="mt-6 w-full rounded-full bg-[color:var(--th-main)] py-3.5 font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-50 transition"
              >
                {busy ? "Saving..." : "Reserve — I'll bring it in person"}
              </button>
              <p className="mt-3 text-center text-[11px] text-ink-soft">
                The couple sees who is bringing what — guests only see how many slots are taken.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main invitation view                                                */
/* ------------------------------------------------------------------ */
export function InvitationView({ initialCouple }: { initialCouple: Couple }) {
  const [couple, setCouple] = useState(initialCouple);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [reserveGoal, setReserveGoal] = useState<Goal | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);
  const waText = waInviteText(couple, shareUrl);
  function copyLink() {
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const totalRaised = couple.goals.reduce((s, g) => s + goalTotal(g), 0);

  return (
    <div
      className={`invitation theme-${couple.theme} min-h-screen bg-[color:var(--th-cream)] paper-texture pb-24`}
    >
      {/* demo ribbon */}
      {couple.isDemo && (
        <div className="bg-[color:var(--th-accent)] text-white text-center text-xs font-bold tracking-wide py-2">
          Sample invitation — see what yours could look like.{" "}
          <Link href="/create" className="underline underline-offset-2">
            Create yours free
          </Link>
        </div>
      )}

      {/* ---------- Hero invitation card ---------- */}
      <section className="relative overflow-hidden px-4 pt-10 pb-14">
        <Mandala className="absolute -left-24 top-24 w-72 h-72 text-[color:var(--th-main)] opacity-[0.08] spin-slower" />
        <Mandala className="absolute -right-28 -top-8 w-80 h-80 text-[color:var(--th-gold)] opacity-[0.12]" />
        <Paisley className="absolute right-8 bottom-4 w-16 h-16 text-[color:var(--th-main)] opacity-20 rotate-12" />

        <div className="fade-up relative mx-auto max-w-2xl rounded-3xl bg-[color:var(--th-main)] card-frame px-5 py-10 sm:px-12 sm:py-16 text-center text-white shadow-2xl">
          <div className="absolute -top-2 left-0 right-0 text-[color:var(--th-gold-soft)] overflow-hidden rounded-t-3xl">
            <Toran className="w-full h-7" />
          </div>

          <GaneshaLine className="text-xs text-[color:var(--th-gold-soft)] tracking-[0.35em]" />

          <p className="mt-7 text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[color:var(--color-gold-pale)] font-semibold">
            {heroCopy(couple).topLine}
          </p>
          <p className="mt-3 text-sm text-[color:var(--color-gold-pale)]/90">
            {heroCopy(couple).inviteLine}
          </p>

          <h1 className="mt-5 font-display gold-grad-text text-[2.2rem] min-[420px]:text-[2.6rem] sm:text-6xl leading-tight flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-3 break-words">
            <span>{heroCopy(couple).a}</span>
            {heroCopy(couple).join && (
              <span className="text-lg sm:text-3xl text-[color:var(--color-gold-pale)] tracking-widest">
                {heroCopy(couple).join}
              </span>
            )}
            {heroCopy(couple).b && <span>{heroCopy(couple).b}</span>}
          </h1>

          <div className="mt-7 flex items-center justify-center gap-3 text-[color:var(--color-gold-pale)]">
            <span className="hidden sm:block h-px w-12 bg-[color:var(--th-gold)]/60" />
            <p className="font-display tracking-[0.1em] sm:tracking-[0.2em] text-sm sm:text-lg text-center">
              {formatDateLong(couple.date).toUpperCase()}
            </p>
            <span className="hidden sm:block h-px w-12 bg-[color:var(--th-gold)]/60" />
          </div>
          <p className="mt-2 text-sm text-[color:var(--color-gold-pale)]/85">
            {couple.city}
          </p>

          <div className="mt-8">
            <Countdown date={couple.date} />
          </div>

          {couple.story && (
            <p className="mx-auto mt-8 max-w-md text-sm italic leading-relaxed text-[color:var(--color-gold-pale)]/85">
              “{couple.story}”
            </p>
          )}
        </div>
      </section>

      {/* ---------- Events ---------- */}
      {couple.events.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <div className="text-center">
            <h2 className="font-display text-3xl sm:text-4xl text-[color:var(--th-main)]">
              The Celebrations
            </h2>
            <LotusDivider className="mt-3 text-[color:var(--th-gold)]" />
          </div>

          <div className="mt-8 grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
            {couple.events.map((ev, i) => {
              const Icon = eventIcon(ev.name);
              return (
                <div
                  key={ev.id}
                  className={`fade-up-${(i % 4) + 1} flex flex-col rounded-2xl border border-[color:var(--th-gold)]/40 bg-white/85 p-4 shadow-sm hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color:var(--th-main)] text-[color:var(--th-gold-soft)]">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="min-w-0 font-display text-base sm:text-lg leading-tight text-[color:var(--th-main)]">
                      {ev.name}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-[13px] font-bold leading-snug text-ink">
                    {formatDateLong(ev.date)}
                    {ev.time && <span className="text-ink-soft font-semibold"> · {ev.time}</span>}
                  </p>
                  {(ev.venue || ev.address) && (
                    <p className="mt-1 text-xs leading-snug text-ink-soft">
                      {ev.venue}
                      {ev.address && <span> · {ev.address}</span>}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    <a
                      href={calendarLink({
                        title: `${ev.name} — ${coupleDisplayName(couple)}`,
                        date: ev.date,
                        time: ev.time,
                        venue: ev.venue,
                        city: couple.city,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-[color:var(--th-main)]/35 px-3.5 py-1.5 text-[11px] font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 transition"
                    >
                      Add to calendar
                    </a>
                    {(ev.venue || couple.city) && (
                      <a
                        href={mapsLink(ev.venue || couple.city, couple.city)}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-[color:var(--th-main)]/35 px-3.5 py-1.5 text-[11px] font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 transition"
                      >
                        Open in maps
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------- RSVP ---------- */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-3xl bg-[color:var(--th-main)]/5 border border-[color:var(--th-gold)]/40 p-5 sm:p-8">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl text-[color:var(--th-main)]">Will you join us?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Your presence is the greatest gift of all. Kindly RSVP.
            </p>
          </div>
          <div className="mt-6">
            <RsvpBox couple={couple} onUpdate={setCouple} />
          </div>
        </div>
      </section>

      {/* ---------- Gift goals ---------- */}
      {couple.goals.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <div className="text-center">
            <h2 className="font-display text-3xl sm:text-4xl text-[color:var(--th-main)]">
              Bless us with Shagun
            </h2>
            <LotusDivider className="mt-3 text-[color:var(--th-gold)]" />
            <p className="mx-auto mt-4 max-w-xl text-ink-soft">
              If you wish to gift, bless us towards one of our dreams below — your shagun goes{" "}
              <strong className="text-ink">directly to our UPI</strong>, with no middleman and no
              fees. Elders who prefer handing over a wrapped box can{" "}
              <strong className="text-ink">reserve an item and bring it in person</strong>.
            </p>
            {totalRaised > 0 && (
              <p className="mt-3 text-sm font-bold text-[color:var(--th-main)]">
                {formatINR(totalRaised)} received so far — thank you!
              </p>
            )}
          </div>

          <div className="mt-10 grid sm:grid-cols-2 gap-4 sm:gap-5">
            {couple.goals.map((g) => {
              const raised = goalTotal(g);
              const pct =
                Math.min(100, g.kind === "fund" && g.targetAmount > 0 ? Math.round((raised / g.targetAmount) * 100) : 0);
              const Icon = goalIcon(g.icon);
              const slots = g.quantity ?? 1;
              const taken = g.reservations.length;
              const full = g.kind === "item" && taken >= slots;
              return (
                <div
                  key={g.id}
                  className="flex flex-col rounded-2xl border border-[color:var(--th-gold)]/40 bg-white/85 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color:var(--th-main)] text-[color:var(--th-gold-soft)]">
                      <Icon className="w-6 h-6" />
                    </span>
                    <h3 className="font-display text-lg leading-snug text-[color:var(--th-main)]">
                      {g.title}
                    </h3>
                    {g.kind === "item" && (
                      <span className="ml-auto shrink-0 rounded-full bg-[color:var(--th-gold)]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[color:var(--th-main)]">
                        Bring in person
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-ink-soft leading-relaxed">{g.description}</p>

                  {g.kind === "fund" ? (
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-bold text-ink">
                        <span>{formatINR(raised)} received</span>
                        <span className="text-ink-soft">goal {formatINR(g.targetAmount)}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-maroon/10">
                        <div
                          className="progress-fill h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-ink-soft">
                        {g.contributions.length} blessing{g.contributions.length === 1 ? "" : "s"}
                        {pct >= 100 && " · goal reached!"}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-bold text-ink">
                        <span>
                          {taken} of {slots} {slots === 1 ? "slot" : "slots"} reserved
                        </span>
                        <span className="text-ink-soft">≈ {formatINR(g.targetAmount)} each</span>
                      </div>
                      <div className="mt-1.5 flex gap-1.5">
                        {Array.from({ length: slots }).map((_, si) => (
                          <span
                            key={si}
                            className={`h-2.5 flex-1 rounded-full ${
                              si < taken ? "progress-fill" : "bg-maroon/10"
                            }`}
                          />
                        ))}
                      </div>
                      {g.reservations.length > 0 && (
                        <p className="mt-1.5 text-[11px] text-ink-soft">
                          {g.reservations.map((r) => r.guestName).join(", ")}{" "}
                          {g.reservations.length === 1 ? "is" : "are"} bringing this
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => (g.kind === "item" ? setReserveGoal(g) : setGoal(g))}
                    className="mt-auto pt-5"
                  >
                    <span
                      className={`block w-full rounded-full py-3 font-bold shadow-md transition ${
                        full
                          ? "bg-maroon/15 text-maroon"
                          : "bg-[color:var(--th-main)] text-white hover:opacity-95"
                      }`}
                    >
                      {g.kind === "item"
                        ? full
                          ? "All reserved — thank you!"
                          : "Reserve to bring in person"
                        : "Contribute shagun"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs text-ink-soft">
            Names and amounts feed the family's private shagun ledger — only {coupleDisplayName(couple)} can see them.
          </p>
        </section>
      )}

      {/* ---------- Wishes wall ---------- */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="text-center">
          <h2 className="font-display text-3xl sm:text-4xl text-[color:var(--th-main)]">
            Blessings & Wishes
          </h2>
          <LotusDivider className="mt-3 text-[color:var(--th-gold)]" />
        </div>
        <div className="mt-6">
          <WishBox couple={couple} onUpdate={setCouple} />
        </div>
        {couple.wishes.length > 0 && (
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {couple.wishes.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-[color:var(--th-gold)]/35 bg-white/80 p-5 shadow-sm"
              >
                <p className="text-sm leading-relaxed text-ink italic">“{w.message}”</p>
                <p className="mt-3 text-xs font-bold text-[color:var(--th-main)]">
                  — {w.guestName}
                  <span className="ml-2 font-normal text-ink-soft" suppressHydrationWarning>
                    {formatDateTimeShort(w.createdAt)}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="mx-auto max-w-3xl px-4 pt-6">
        <div className="rounded-3xl bg-[color:var(--th-main)] px-5 py-8 sm:px-6 sm:py-10 text-center text-white">
          <Diya className="mx-auto w-10 h-10 text-[color:var(--th-gold-soft)]" />
          <p className="mt-3 font-display text-xl text-[color:var(--th-gold-soft)]">
            We can&apos;t wait to celebrate with you
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[color:#25D366] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-95 transition"
            >
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="rounded-full border-2 border-[color:var(--th-gold)]/60 px-6 py-2.5 text-sm font-bold text-[color:var(--th-gold-soft)] hover:bg-white/10 transition"
            >
              {copied ? "Link copied!" : "Copy link"}
            </button>
            {couple.isDemo && (
              <Link
                href="/create"
                className="rounded-full bg-marigold px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[color:#d97a12] transition"
              >
                Create yours free
              </Link>
            )}
          </div>
          <p className="mt-6 text-[11px] text-[color:var(--color-gold-pale)]/60">
            Made with love on Shagun — free digital invitations & gift registries for every Indian celebration
          </p>
        </div>
      </footer>

      {goal && (
        <ContributeModal
          couple={couple}
          goal={goal}
          onClose={() => setGoal(null)}
          onDone={(updated) => setCouple(updated)}
        />
      )}

      {reserveGoal && (
        <ReserveModal
          couple={couple}
          goal={reserveGoal}
          onClose={() => setReserveGoal(null)}
          onDone={(updated) => setCouple(updated)}
        />
      )}

      {/* Guests-only secret gift board (floating lock button, hidden while a
          shagun modal is open so it can never cover its buttons on phones) */}
      <SecretGiftBoard slug={couple.slug} hideFab={!!goal || !!reserveGoal} />
    </div>
  );
}
