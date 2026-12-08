"use client";

import { useState } from "react";

/**
 * Why-couples-love flip card.
 *
 * Mobile: 2 columns x 3 rows that fit one screen. The front face stays
 * compact (icon + title); tapping flips the card to read the full text
 * on the back. Larger screens show a short excerpt on the front and can
 * still flip for the full text.
 *
 * The 3D flip lives in globals.css (.flip-scene / .flip-inner / .flip-face)
 * so older mobile Safari gets its -webkit- prefixes too.
 */

function FeatureIcon({ name, className }: { name: string; className?: string }) {
  const common = className ?? "w-6 h-6";
  switch (name) {
    case "rupee":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M7 4h10M7 9h10M15 4c0 4-3.5 5-8 5l9 10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "gift":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="4" y="9" width="16" height="11" rx="1.5" />
          <path d="M4 13h16M12 9v11M12 9C9 9 7.5 7.8 7.5 6.3 7.5 5 8.6 4 9.8 4 11.4 4 12 6 12 9Zm0 0c3 0 4.5-1.2 4.5-2.7C16.5 5 15.4 4 14.2 4 12.6 4 12 6 12 9Z" strokeLinejoin="round" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8 12.5 2.7 2.7L16.5 9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="4" y="5.5" width="16" height="15" rx="1.5" />
          <path d="M4 10.5h16M8 3.5v4M16 3.5v4" strokeLinecap="round" />
          <circle cx="9" cy="14.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="12.5" cy="14.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="16" cy="17.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "lotus":
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M12 20c-4 0-7-2.8-7-6.2 3 0 5.2 1.2 6.4 3.1C11.6 13.9 11 10.8 12 8c1 2.8.4 5.9.6 8.9 1.2-1.9 3.4-3.1 6.4-3.1C19 17.2 16 20 12 20Z" strokeLinejoin="round" />
          <path d="M12 8c-1.8-1.6-2-4-.8-6 1.4 1.8 1.6 4 .8 6Z" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
        </svg>
      );
  }
}

export function FlipCard({
  title,
  body,
  icon,
  className = "",
}: {
  title: string;
  body: string;
  icon: string;
  className?: string;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${title}. Tap to ${flipped ? "flip back" : "read more"}.`}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
      className={`flip-scene group relative block h-full min-h-[6.5rem] w-full cursor-pointer select-none text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream rounded-2xl ${className}`}
    >
      <div className={`flip-inner relative h-full w-full ${flipped ? "flipped" : ""}`}>
        {/* Front face — compact on phones so six cards fit one screen. */}
        <div className="flip-face relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold/25 bg-cream p-3 shadow-sm sm:p-4 md:p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-maroon text-gold-soft md:h-11 md:w-11 md:rounded-xl">
              <FeatureIcon name={icon} className="h-4 w-4 md:h-6 md:w-6" />
            </span>
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold opacity-60 transition-opacity group-hover:opacity-100 md:h-6 md:w-6"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3 md:h-3.5 md:w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" strokeLinecap="round" />
                <path d="M18 3v4h-4M6 21v-4h4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <h3 className="mt-1.5 text-xs font-bold leading-tight text-maroon md:mt-3 md:text-lg md:leading-snug">{title}</h3>
          {/* Excerpt only on larger screens; phones flip to read. */}
          <p className="mt-2 hidden text-sm leading-relaxed text-ink-soft md:line-clamp-3 md:block">{body}</p>
          <p className="mt-auto pt-1.5 text-[9px] font-semibold uppercase tracking-wider text-ink-soft/60 md:hidden">
            Tap to flip
          </p>
        </div>

        {/* Back face — full text, scrolls if a very small screen needs it. */}
        <div className="flip-face flip-face-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl border border-gold/40 bg-maroon-deep p-3 text-left shadow-md sm:p-4 md:p-5">
          <h3 className="text-[11px] font-bold uppercase tracking-wide text-gold-soft md:text-sm">{title}</h3>
          <p className="mt-1.5 text-[11px] leading-snug text-[color:var(--color-gold-pale)]/90 md:mt-2 md:text-sm md:leading-relaxed">
            {body}
          </p>
          <p className="mt-auto pt-2 text-[9px] font-semibold uppercase tracking-wider text-[color:var(--color-gold-pale)]/50">
            Tap to flip back
          </p>
        </div>
      </div>
    </div>
  );
}
