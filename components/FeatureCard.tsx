/**
 * Why-couples-love feature card.
 *
 * Mobile: 2 columns x 3 rows that fit one phone screen. The card is
 * static — icon, title and full text are visible right away (compact
 * sizes on phones, comfortable sizes on larger screens). No flip.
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

export function FeatureCard({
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
  return (
    <div
      className={`flex h-full min-h-[6rem] w-full flex-col rounded-2xl border border-gold/25 bg-cream p-2.5 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-4 md:p-5 ${className}`}
    >
      <div className="flex items-center gap-2 md:items-start md:gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-maroon text-gold-soft sm:h-7 sm:w-7 md:h-11 md:w-11 md:rounded-xl">
          <FeatureIcon name={icon} className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-6 md:w-6" />
        </span>
        <h3 className="text-[11px] font-bold leading-tight text-maroon sm:text-xs md:text-lg md:leading-snug">
          {title}
        </h3>
      </div>
      <p className="mt-1.5 text-[10px] leading-snug text-ink-soft sm:mt-2 sm:text-[11px] md:mt-3 md:text-sm md:leading-relaxed">
        {body}
      </p>
    </div>
  );
}
