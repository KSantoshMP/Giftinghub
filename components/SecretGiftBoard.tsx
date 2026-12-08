"use client";

import { useCallback, useEffect, useState } from "react";
import { IconLock } from "@/components/icons";
import type { SecretGiftView } from "@/lib/types";
import { formatINR } from "@/lib/upi";

/**
 * Guests-only Secret Gift Board.
 * - Floating lock button (bottom-right) opens the board.
 * - Hidden on browsers that have opened the couple's dashboard — the couple
 *   and family (who use the dashboard) never see the button or the board.
 * - Data comes only from /api/couples/[slug]/secret-gift; couple page data
 *   never contains it.
 * - Zero-login identity: each browser silently generates a random device
 *   token (localStorage). The server marks the guest's own note `isMine`
 *   and only accepts deletes that carry this token — so reading a name on
 *   the board no longer lets anyone delete that note.
 */

function timeAgo(iso: string): string {
  try {
    const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return "just now";
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return d === 1 ? "yesterday" : `${d} days ago`;
  } catch {
    return "";
  }
}

const inputCls =
  "w-full rounded-xl border border-[color:var(--th-main)]/25 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/50 focus:border-[color:var(--th-main)] focus:outline-none focus:ring-2 focus:ring-[color:var(--th-gold)]/30 transition";

export function SecretGiftBoard({ slug, hideFab = false }: { slug: string; hideFab?: boolean }) {
  const [open, setOpen] = useState(false);
  const [hiddenForCouple, setHiddenForCouple] = useState(false);
  const [gifts, setGifts] = useState<SecretGiftView[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const [myName, setMyName] = useState("");
  const [myId, setMyId] = useState("");
  const [desc, setDesc] = useState("");
  const [value, setValue] = useState("");

  /* Hide the board on browsers that have opened this couple's dashboard */
  useEffect(() => {
    try {
      if (localStorage.getItem(`shagun-couple-view-${slug}`)) setHiddenForCouple(true);
    } catch {
      /* private mode etc. */
    }
  }, [slug]);

  /* Remember the guest's name between visits, and silently give this
   * browser a random device token (the zero-login identity). */
  useEffect(() => {
    try {
      const n = localStorage.getItem("shagun-guest-name");
      if (n) setMyName(n);
      let id = localStorage.getItem("shagun-guest-id");
      if (!id) {
        id =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `g-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
        localStorage.setItem("shagun-guest-id", id);
      }
      setMyId(id);
    } catch {
      /* private mode — token stays empty; name fallback still works */
    }
  }, []);

  /* Escape closes the modal */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const qs = myId ? `?me=${encodeURIComponent(myId)}` : "";
      const res = await fetch(`/api/couples/${slug}/secret-gift${qs}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { gifts: SecretGiftView[] };
      setGifts(data.gifts);
    } catch {
      setErr("Could not load the board. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [slug, myId]);

  function openBoard() {
    setOpen(true);
    if (gifts === null) load();
  }

  async function save() {
    if (!myName.trim() || !desc.trim()) {
      setErr("Please add your name and what you are gifting.");
      return;
    }
    setSaving(true);
    setErr("");
    try {
      const res = await fetch(`/api/couples/${slug}/secret-gift`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: myName,
          description: desc,
          approxValue: value ? Number(value) : undefined,
          guestId: myId || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { gifts: SecretGiftView[] };
      setGifts(data.gifts);
      setDesc("");
      setValue("");
      try {
        localStorage.setItem("shagun-guest-name", myName.trim());
      } catch {
        /* ignore */
      }
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
    } catch {
      setErr("Could not save your note. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setErr("");
    try {
      const res = await fetch(`/api/couples/${slug}/secret-gift`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          guestId: myId || undefined,
          guestName: myName || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { gifts: SecretGiftView[] };
      setGifts(data.gifts);
    } catch {
      setErr("Could not remove that note.");
    }
  }

  if (hiddenForCouple) return null;

  const isMine = (g: SecretGiftView) => g.isMine === true;

  return (
    <>
      {/* Floating lock button (hidden while another modal is open, so it can
          never cover the modal's pay buttons on small phones) */}
      {!hideFab && (
        <button
          type="button"
          aria-label="Guests' secret gift board"
          onClick={openBoard}
          className="fixed bottom-5 right-5 z-50 flex h-12 w-12 min-[480px]:w-auto min-[480px]:px-4 items-center justify-center gap-2 rounded-full bg-[color:var(--th-main)] text-[color:var(--th-gold-soft)] shadow-lg shadow-black/25 ring-1 ring-[color:var(--th-gold)]/60 hover:scale-105 active:scale-95 transition"
        >
          <IconLock className="w-5 h-5 shrink-0" />
          <span className="hidden min-[480px]:inline text-xs font-bold tracking-wide">
            Secret gifts
          </span>
        </button>
      )}

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Guests' secret gift board"
            className="w-full max-w-md max-h-[92vh] sm:max-h-[85vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[color:var(--th-cream)] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative shrink-0 bg-[color:var(--th-main)] px-5 py-4 text-white">
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition"
              >
                ✕
              </button>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[color:var(--th-gold-soft)]">
                  <IconLock className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg leading-tight text-[color:var(--th-gold-soft)]">
                    Shh… the Secret Gift Board
                  </h2>
                  <p className="text-[11px] text-white/70">Only for guests — always.</p>
                </div>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-4 flex flex-col gap-4">
              {/* Privacy promise */}
              <p className="rounded-xl bg-[color:var(--th-gold)]/15 border border-[color:var(--th-gold)]/40 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                <strong className="text-[color:var(--th-main)]">The couple &amp; their families can never see this board.</strong>{" "}
                Peek at what other guests are planning so no two gifts clash — and add your own surprise.
              </p>

              {justSaved && (
                <p className="rounded-xl bg-green-50 border border-green-300 px-3.5 py-2.5 text-xs font-bold text-green-700">
                  Saved! Your surprise gift is on the board (visible to guests only).
                </p>
              )}

              {err && (
                <p className="rounded-xl border-2 border-red-400 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-maroon" role="alert">
                  {err}
                </p>
              )}

              {/* List */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-soft mb-2">
                  {gifts === null
                    ? ""
                    : gifts.length === 0
                      ? "Nothing here yet"
                      : `${gifts.length} ${gifts.length === 1 ? "guest has" : "guests have"} planned a surprise`}
                </p>
                {loading && (
                  <p className="py-4 text-center text-sm text-ink-soft">Loading…</p>
                )}
                {!loading && gifts !== null && gifts.length === 0 && (
                  <p className="py-4 text-center text-sm text-ink-soft">
                    No one has added a secret gift yet. Be the first!
                  </p>
                )}
                <ul className="space-y-2.5">
                  {(gifts ?? []).map((g) => (
                    <li
                      key={g.id}
                      className={`rounded-xl border px-3.5 py-3 ${
                        isMine(g)
                          ? "border-[color:var(--th-gold)] bg-[color:var(--th-gold)]/10"
                          : "border-[color:var(--th-main)]/15 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[color:var(--th-main)]">
                          {g.guestName}
                          {isMine(g) && (
                            <span className="ml-2 rounded-full bg-[color:var(--th-main)] px-2 py-0.5 text-[10px] font-bold text-white">
                              You
                            </span>
                          )}
                        </p>
                        <span className="shrink-0 text-[10px] text-ink-soft">{timeAgo(g.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm text-ink leading-snug">{g.description}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        {g.approxValue != null && (
                          <span className="rounded-full bg-[color:var(--th-main)]/8 px-2 py-0.5 text-[11px] font-bold text-[color:var(--th-main)]">
                            approx {formatINR(g.approxValue)}
                          </span>
                        )}
                        {isMine(g) && (
                          <button
                            type="button"
                            onClick={() => remove(g.id)}
                            className="text-[11px] font-bold text-ink-soft underline underline-offset-2 hover:text-red-600 transition"
                          >
                            Remove my note
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Add form */}
              <div className="rounded-2xl border border-[color:var(--th-main)]/20 bg-white/70 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-soft">
                  What are you gifting?
                </p>
                <div className="space-y-2.5">
                  <input
                    className={inputCls}
                    placeholder="Your name (e.g. Meera & Rohan)"
                    value={myName}
                    onChange={(e) => setMyName(e.target.value)}
                  />
                  <input
                    className={inputCls}
                    placeholder="What you're gifting (e.g. silver dinner set)"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                  />
                  <div>
                    <input
                      type="number"
                      min="0"
                      className={inputCls}
                      placeholder="Approx value in ₹ (optional)"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="w-full rounded-full bg-[color:var(--th-main)] px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-90 disabled:opacity-60 transition"
                  >
                    {saving ? "Saving…" : "Add to the secret board"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
