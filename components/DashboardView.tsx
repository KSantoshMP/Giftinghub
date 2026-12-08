"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Diya, Mandala, GaneshaLine } from "@/components/ornaments";
import { QRImage } from "@/components/QRCodeBox";
import { QRDownloadButtons } from "@/components/QRDownload";
import { goalIcon } from "@/components/icons";
import type { Couple, Side, Source } from "@/lib/types";
import { coupleDisplayName, kindHasSides, waInviteText, KIND_FORMS } from "@/lib/celebration";
import { formatINR, formatDateTimeShort, goalTotal } from "@/lib/upi";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const SIDE_LABEL: Record<Side, string> = {
  bride: "Bride's side",
  groom: "Groom's side",
  common: "Common",
};

const SOURCE_LABEL: Record<Source, string> = {
  upi: "UPI",
  nri: "NRI card",
  cash: "Cash envelope",
};

function SourceBadge({ source }: { source: Source }) {
  const cls: Record<Source, string> = {
    upi: "bg-[color:var(--th-main)]/10 text-[color:var(--th-main)]",
    nri: "bg-marigold/15 text-[color:#b05e0a]",
    cash: "bg-[color:var(--th-gold)]/20 text-[color:#8a6d1a]",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${cls[source]}`}>
      {SOURCE_LABEL[source]}
    </span>
  );
}

function SideBadge({ side }: { side: Side }) {
  return (
    <span className="rounded-full border border-maroon/25 px-2 py-0.5 text-[10px] font-bold text-maroon whitespace-nowrap">
      {SIDE_LABEL[side]}
    </span>
  );
}

/** One ledger row — digital contribution OR in-person reservation */
type LedgerRow = {
  id: string;
  guestName: string;
  kind: "money" | "inperson";
  amount?: number;
  goalTitle: string;
  side: Side;
  source?: Source;
  message?: string;
  note?: string;
  createdAt: string;
};

function toLedgerRows(couple: Couple): LedgerRow[] {
  const rows: LedgerRow[] = [];
  for (const g of couple.goals) {
    for (const c of g.contributions) {
      rows.push({
        id: c.id,
        guestName: c.guestName,
        kind: "money",
        amount: c.amount,
        goalTitle: g.title,
        side: c.side ?? "common",
        source: c.source ?? "upi",
        message: c.message,
        createdAt: c.createdAt,
      });
    }
    for (const r of g.reservations ?? []) {
      rows.push({
        id: r.id,
        guestName: r.guestName,
        kind: "inperson",
        goalTitle: g.title,
        side: r.side,
        note: r.note,
        createdAt: r.createdAt,
      });
    }
  }
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function thankYouLink(couple: Couple, row: LedgerRow): string {
  const isMoney = row.kind === "money";
  const text = isMoney
    ? `Namaste ${row.guestName}! ${coupleDisplayName(couple)} here. Thank you so much for your shagun of ${formatINR(row.amount ?? 0)} — it means the world to us. We feel truly blessed to have you in our lives. With love and gratitude!`
    : `Namaste ${row.guestName}! ${coupleDisplayName(couple)} here. Thank you so much for the ${row.goalTitle} — we know exactly who it came from, and we will think of you every time we use it. Blessed to have you in our lives!`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function exportCsv(couple: Couple, rows: LedgerRow[]) {
  const esc = (s: string) => `"${(s ?? "").replace(/"/g, '""')}"`;
  const header = "Guest,Side,Type,Amount (INR),Goal,Note,Date";
  const lines = rows.map((r) =>
    [
      esc(r.guestName),
      esc(SIDE_LABEL[r.side]),
      esc(r.kind === "money" ? SOURCE_LABEL[r.source ?? "upi"] : "In-person gift"),
      r.kind === "money" ? String(r.amount) : "",
      esc(r.goalTitle),
      esc(r.message || r.note || ""),
      esc(new Date(r.createdAt).toLocaleString("en-IN")),
    ].join(",")
  );
  const csv = [header, ...lines].join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `shagun-ledger-${couple.slug}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/* Reception desk modal — log a cash envelope in 10 seconds            */
/* ------------------------------------------------------------------ */
function CashEnvelopeModal({
  couple,
  onClose,
  onDone,
}: {
  couple: Couple;
  onClose: () => void;
  onDone: (c: Couple) => void;
}) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [side, setSide] = useState<Side | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const needSide = kindHasSides(couple.kind);

  async function submit() {
    if (!name.trim() || (needSide && !side) || !Number(amount)) return;
    setBusy(true);
    setError("");
    try {
      // envelope goes into the first fund goal, or the goal with smallest id fallback
      const goal = couple.goals.find((g) => g.kind !== "item") ?? couple.goals[0];
      if (!goal) {
        setError("Add a money goal first — the ledger files cash under a goal.");
        return;
      }
      const res = await fetch(`/api/couples/${couple.slug}/contribute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: goal.id,
          guestName: name,
          amount: Number(amount),
          message: note || "Cash envelope (logged at reception desk)",
          side: side ?? "common",
          source: "cash",
        }),
      });
      if (res.ok) {
        onDone((await res.json()) as Couple);
        onClose();
      } else {
        setError("Could not save. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[color:var(--th-cream)] paper-texture shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[color:var(--th-main)] rounded-t-3xl px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl text-[color:var(--th-gold-soft)]">
              Log a cash envelope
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
          <p className="text-sm text-ink-soft">
            For the lifafas handed over at the reception desk. Ten seconds each — the hisaab
            stays perfect, and the Vyavahar diary can finally rest.
          </p>
          {error && (
            <p className="mt-3 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-2.5 text-xs font-bold text-maroon">
              {error}
            </p>
          )}

          <label className="mt-5 block text-sm font-bold text-ink">Guest / family name</label>
          <input
            className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
            placeholder="e.g. Chachi & family"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="mt-5 block text-sm font-bold text-ink">Amount in the envelope (₹)</label>
          <input
            type="number"
            min="1"
            className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-marigold/30"
            placeholder="e.g. 2101"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          {needSide && (
            <>
              <label className="mt-5 block text-sm font-bold text-ink">From which side?</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["bride", "groom", "common"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`rounded-xl border-2 py-2 text-xs font-bold transition ${
                      side === s
                        ? "border-[color:var(--th-main)] bg-[color:var(--th-main)] text-white"
                        : "border-maroon/20 bg-white text-ink hover:border-[color:var(--th-main)]"
                    }`}
                  >
                    {SIDE_LABEL[s]}
                  </button>
                ))}
              </div>
            </>
          )}

          <label className="mt-5 block text-sm font-bold text-ink">Note (optional)</label>
          <input
            className="mt-1.5 w-full rounded-xl border border-maroon/25 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-marigold/30"
            placeholder="e.g. gave at Sangeet"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <button
            type="button"
            disabled={busy || !name.trim() || !side || !Number(amount)}
            onClick={submit}
            className="mt-6 w-full rounded-full bg-[color:var(--th-main)] py-3.5 font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-50 transition"
          >
            {busy ? "Saving..." : "Add to ledger"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */
export function DashboardView({ couple: initialCouple }: { couple: Couple }) {
  const [couple, setCouple] = useState(initialCouple);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [filter, setFilter] = useState<Side | "all">("all");
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  useEffect(() => {
    setShareUrl(`${window.location.origin}/i/${couple.slug}`);
  }, [couple.slug]);

  /* Mark this browser as the couple's view — hides the guests-only
   * Secret Gift Board button on the invitation page for couple & family. */
  useEffect(() => {
    try {
      localStorage.setItem(`shagun-couple-view-${couple.slug}`, "1");
    } catch {
      /* ignore */
    }
  }, [couple.slug]);

  const waText = waInviteText(couple, shareUrl);

  const totalRaised = couple.goals.reduce((s, g) => s + goalTotal(g), 0);
  const totalGifts = couple.goals.reduce((s, g) => s + g.contributions.length, 0);
  const totalReservations = couple.goals.reduce((s, g) => s + (g.reservations?.length ?? 0), 0);
  const yesCount = couple.rsvps.filter((r) => r.attending === "yes").length;
  const noCount = couple.rsvps.length - yesCount;

  const allRows = toLedgerRows(couple);
  const rows = filter === "all" ? allRows : allRows.filter((r) => r.side === filter);
  const sideTotals = (["bride", "groom", "common"] as const).map((s) => ({
    side: s,
    total: allRows
      .filter((r) => r.side === s && r.kind === "money")
      .reduce((sum, r) => sum + (r.amount ?? 0), 0),
    count: allRows.filter((r) => r.side === s).length,
  }));

  function copyLink() {
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className={`invitation theme-${couple.theme} min-h-screen bg-[color:var(--th-cream)] paper-texture pb-20`}>
      {/* header */}
      <header className="bg-[color:var(--th-main)] text-white">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Diya className="w-9 h-9 text-[color:var(--th-gold-soft)]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--color-gold-pale)]">
                  Family Shagun Ledger
                </p>
                <h1 className="font-display text-2xl gold-grad-text">
                  {coupleDisplayName(couple)}
                </h1>
              </div>
            </div>
            <Link
              href={`/i/${couple.slug}`}
              className="rounded-full border border-[color:var(--th-gold)]/60 px-5 py-2 text-sm font-bold text-[color:var(--th-gold-soft)] hover:bg-white/10 transition"
            >
              View public page →
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 mt-8 space-y-8">
        {/* stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Shagun received", value: formatINR(totalRaised) },
            { label: "Digital gifts", value: String(totalGifts) },
            {
              label: "In-person gifts reserved",
              value: String(totalReservations),
            },
            { label: "RSVPs", value: `${yesCount} yes · ${noCount} no` },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-[color:var(--th-gold)]/40 bg-white/85 p-4 text-center shadow-sm"
            >
              <p className="font-display text-xl sm:text-2xl text-[color:var(--th-main)]">{s.value}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-ink-soft">{s.label}</p>
            </div>
          ))}
        </section>

        {/* side-wise summary — weddings only (bride's / groom's side) */}
        {kindHasSides(couple.kind) && (
        <section className="rounded-3xl border border-[color:var(--th-gold)]/40 bg-white/85 p-5 sm:p-6 shadow-sm">
          <h2 className="font-display text-2xl text-[color:var(--th-main)]">Hisaab by side</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Who gave what, from which side — so your parents can reciprocate perfectly at the next
            wedding in the family.
          </p>
          <div className="mt-5 grid sm:grid-cols-3 gap-4">
            {sideTotals.map((s) => (
              <div
                key={s.side}
                className="rounded-2xl border border-maroon/15 bg-cream p-4 text-center"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-maroon">
                  {SIDE_LABEL[s.side]}
                </p>
                <p className="mt-1.5 font-display text-xl text-[color:var(--th-main)]">
                  {formatINR(s.total)}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">{s.count} gift{s.count === 1 ? "" : "s"}</p>
              </div>
            ))}
          </div>
        </section>
        )}

        {/* share block */}
        <section className="rounded-3xl border border-[color:var(--th-gold)]/40 bg-white/85 p-5 sm:p-6 shadow-sm">
          <h2 className="font-display text-2xl text-[color:var(--th-main)]">Share your invitation</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Print the QR on your invitation card, or share the link on WhatsApp.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
            <div className="rounded-2xl border-2 border-[color:var(--th-gold)]/50 bg-white p-3 shadow">
              <QRImage text={shareUrl} size={150} dark="#4d0f26" light="#ffffff" />
            </div>
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-maroon/20 bg-cream px-4 py-3">
                <span className="text-xs font-bold text-ink-soft break-all">{shareUrl}</span>
              </div>
              <div className="flex flex-wrap gap-3">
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
                  className="rounded-full bg-[color:var(--th-main)] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-95 transition"
                >
                  {copied ? "Copied!" : "Copy link"}
                </button>
              </div>
            </div>
          </div>

          {shareUrl && (
            <div className="mt-5 border-t border-maroon/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                For your physical invitation card
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Download the QR, or a full card image, and send the file to your card printer.
                Guests scan it with any phone camera and this invitation opens.
              </p>
              <div className="mt-3">
                <QRDownloadButtons
                  info={{
                    url: shareUrl,
                    slug: couple.slug,
                    title: `${KIND_FORMS[couple.kind].label} Invitation`,
                    names: coupleDisplayName(couple),
                    dateIso: couple.date,
                    city: couple.city,
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* goals progress */}
        {couple.goals.length > 0 && (
          <section className="rounded-3xl border border-[color:var(--th-gold)]/40 bg-white/85 p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-2xl text-[color:var(--th-main)]">Gift goals</h2>
            <div className="mt-5 space-y-5">
              {couple.goals.map((g) => {
                const raised = goalTotal(g);
                const pct =
                  Math.min(100, g.kind !== "item" && g.targetAmount > 0 ? Math.round((raised / g.targetAmount) * 100) : 0);
                const Icon = goalIcon(g.icon);
                const slots = g.quantity ?? 1;
                const taken = g.reservations?.length ?? 0;
                return (
                  <div key={g.id}>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color:var(--th-main)] text-[color:var(--th-gold-soft)]">
                        <Icon className="w-5 h-5" />
                      </span>
                      <p className="font-bold text-ink">{g.title}</p>
                      <p className="ml-auto text-sm font-bold text-[color:var(--th-main)]">
                        {g.kind === "item"
                          ? `${taken} of ${slots} reserved`
                          : `${formatINR(raised)} / ${formatINR(g.targetAmount)}`}
                      </p>
                    </div>
                    {g.kind === "item" ? (
                      <div className="mt-2 flex gap-1.5">
                        {Array.from({ length: slots }).map((_, si) => (
                          <span
                            key={si}
                            className={`h-2 flex-1 rounded-full ${si < taken ? "progress-fill" : "bg-maroon/10"}`}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-maroon/10">
                        <div
                          className="progress-fill h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                    {g.kind === "item" && taken > 0 && (
                      <p className="mt-1.5 text-xs text-ink-soft">
                        {g.reservations.map((r) => `${r.guestName} (${SIDE_LABEL[r.side]})`).join(" · ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------------- Family Shagun Ledger ---------------- */}
        <section className="rounded-3xl border border-[color:var(--th-gold)]/40 bg-white/85 p-5 sm:p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-display text-2xl text-[color:var(--th-main)]">
                Family Shagun Ledger
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Every blessing — digital, cash and in-person — side-wise, exportable, thank-you
                ready. This replaces the paper Vyavahar Bahi.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setEnvelopeOpen(true)}
                className="rounded-full bg-marigold px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[color:#d97a12] transition"
              >
                + Log cash envelope
              </button>
              <button
                type="button"
                onClick={() => exportCsv(couple, allRows)}
                className="rounded-full border-2 border-[color:var(--th-main)]/40 px-5 py-2.5 text-sm font-bold text-[color:var(--th-main)] hover:bg-[color:var(--th-main)]/5 transition"
              >
                Export CSV
              </button>
            </div>
          </div>

          {/* side filter tabs — weddings only */}
          {kindHasSides(couple.kind) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {(["all", "bride", "groom", "common"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  filter === f
                    ? "bg-[color:var(--th-main)] text-white"
                    : "border border-maroon/25 text-maroon hover:bg-maroon/5"
                }`}
              >
                {f === "all" ? `All (${allRows.length})` : `${SIDE_LABEL[f]} (${allRows.filter((r) => r.side === f).length})`}
              </button>
            ))}
          </div>
          )}

          {rows.length > 0 ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-[color:var(--th-gold)]/40 text-left text-xs uppercase tracking-wide text-ink-soft">
                    <th className="py-2.5 pr-2 sm:pr-4">Guest</th>
                    <th className="py-2.5 pr-2 sm:pr-4">Shagun</th>
                    <th className="py-2.5 pr-4 hidden sm:table-cell">Goal</th>
                    <th className="py-2.5 pr-4 hidden md:table-cell">Side / Mode</th>
                    <th className="py-2.5 pr-4 hidden md:table-cell">Message</th>
                    <th className="py-2.5 pr-4 hidden sm:table-cell">When</th>
                    <th className="py-2.5 text-right">Thank you</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-maroon/10">
                      <td className="py-3 pr-2 sm:pr-4 font-bold text-ink">{r.guestName}</td>
                      <td className="py-3 pr-2 sm:pr-4 font-bold text-[color:var(--th-main)] whitespace-nowrap">
                        {r.kind === "money" ? formatINR(r.amount ?? 0) : "bringing item"}
                      </td>
                      <td className="py-3 pr-4 hidden sm:table-cell text-ink-soft">{r.goalTitle}</td>
                      <td className="py-3 pr-4 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1.5">
                          <SideBadge side={r.side} />
                          {r.kind === "money" ? (
                            <SourceBadge source={r.source ?? "upi"} />
                          ) : (
                            <span className="rounded-full bg-maroon/10 px-2 py-0.5 text-[10px] font-bold text-maroon whitespace-nowrap">
                              In person
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 hidden md:table-cell text-ink-soft max-w-[220px] truncate">
                        {r.message || r.note || "—"}
                      </td>
                      <td className="py-3 pr-4 hidden sm:table-cell text-ink-soft whitespace-nowrap" suppressHydrationWarning>
                        {formatDateTimeShort(r.createdAt)}
                      </td>
                      <td className="py-3 text-right">
                        <a
                          href={thankYouLink(couple, r)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[color:#25D366]/15 px-3 py-1.5 text-xs font-bold text-[color:#128C4A] hover:bg-[color:#25D366]/25 transition"
                        >
                          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1a10 10 0 0 1-5.9-5.2c-.5-1-.5-1.9-.3-2.6.1-.5.6-1.1 1-1.3.2-.1.9-.1 1.1.2.2.3.8 1.6.8 1.8.1.2 0 .4-.1.6l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.1 1.4 1.7.9.8 1.6 1 1.9 1.2.2.1.4 0 .5-.1l.7-.8c.2-.2.4-.2.6-.1.2.1 1.4.7 1.6.8.2.1.4.2.4.4.1.2.1.7-.1 1.1Z" />
                          </svg>
                          Send
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 text-center text-sm text-ink-soft">
              No gifts recorded on this side yet.
            </p>
          )}
        </section>

        {/* wishes */}
        {couple.wishes.length > 0 && (
          <section className="rounded-3xl border border-[color:var(--th-gold)]/40 bg-white/85 p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-2xl text-[color:var(--th-main)]">
              Blessings & wishes ({couple.wishes.length})
            </h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {couple.wishes.map((w) => (
                <div key={w.id} className="rounded-xl border border-[color:var(--th-gold)]/30 bg-cream p-4">
                  <p className="text-sm italic text-ink">“{w.message}”</p>
                  <p className="mt-2 text-xs font-bold text-[color:var(--th-main)]">
                    — {w.guestName}
                    <span className="ml-2 font-normal text-ink-soft" suppressHydrationWarning>
                      {formatDateTimeShort(w.createdAt)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* footer note */}
        <div className="text-center">
          <GaneshaLine className="mx-auto w-40 text-[10px] text-[color:var(--th-main)] opacity-40" />
          <p className="mt-3 text-xs text-ink-soft">
            This is a preview prototype. In the full product this dashboard will be protected by
            phone OTP login, with co-host access for parents.
          </p>
        </div>
      </main>

      {envelopeOpen && (
        <CashEnvelopeModal
          couple={couple}
          onClose={() => setEnvelopeOpen(false)}
          onDone={(updated) => setCouple(updated)}
        />
      )}
    </div>
  );
}
