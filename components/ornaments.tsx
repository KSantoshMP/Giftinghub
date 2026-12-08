/* Decorative Indian-motif SVG components */

export function Mandala({
  className = "",
  spin = false,
}: {
  className?: string;
  spin?: boolean;
}) {
  const petals = Array.from({ length: 12 }, (_, i) => (
    <ellipse key={`p${i}`} cx="50" cy="27" rx="5.5" ry="11" transform={`rotate(${i * 30} 50 50)`} />
  ));
  const dots = Array.from({ length: 24 }, (_, i) => (
    <circle key={`d${i}`} cx="50" cy="13.5" r="1.5" fill="currentColor" stroke="none" opacity="0.85" transform={`rotate(${i * 15} 50 50)`} />
  ));
  const innerDots = Array.from({ length: 8 }, (_, i) => (
    <circle key={`i${i}`} cx="50" cy="41" r="1.2" fill="currentColor" stroke="none" opacity="0.7" transform={`rotate(${i * 45 + 22.5} 50 50)`} />
  ));
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} ${spin ? "spin-slower" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.7"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="49" strokeDasharray="0.5 2.5" />
      <circle cx="50" cy="50" r="40" />
      <circle cx="50" cy="50" r="36.5" strokeDasharray="2 2" />
      <circle cx="50" cy="50" r="22" />
      <circle cx="50" cy="50" r="9" />
      {petals}
      {dots}
      {innerDots}
      <circle cx="50" cy="50" r="4" fill="currentColor" stroke="none" opacity="0.6" />
    </svg>
  );
}

/** Hanging marigold + mango-leaf toran strip for the top of a card */
export function Toran({ className = "" }: { className?: string }) {
  const strings = Array.from({ length: 16 }, (_, i) => {
    const x = i * 40 + 20;
    return (
      <g key={i}>
        <line x1={x} y1="0" x2={x} y2="14" stroke="currentColor" strokeWidth="1.6" />
        <circle cx={x} cy="17" r="4.6" fill="currentColor" />
        <path
          d={`M ${x - 4} 21 Q ${x} 30 ${x + 4} 21 Q ${x} 25 ${x - 4} 21`}
          fill="currentColor"
          opacity="0.75"
        />
      </g>
    );
  });
  return (
    <svg
      viewBox="0 0 640 32"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="640" height="5" fill="currentColor" rx="2.5" />
      {strings}
    </svg>
  );
}

export function LotusDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-current opacity-60" />
      <svg viewBox="0 0 64 32" className="h-6 w-12 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M32 26 C 24 24, 20 18, 20 12 C 26 12, 30 16, 32 20 C 34 16, 38 12, 44 12 C 44 18, 40 24, 32 26 Z" />
        <path d="M32 20 C 27 16, 26 9, 28 4 C 31 8, 33 12, 32 18" />
        <path d="M32 20 C 37 16, 38 9, 36 4 C 33 8, 31 12, 32 18" />
        <circle cx="32" cy="22" r="1.4" fill="currentColor" />
        <path d="M12 24 Q 22 20 28 22" />
        <path d="M52 24 Q 42 20 36 22" />
        <circle cx="8" cy="24" r="1.1" fill="currentColor" />
        <circle cx="56" cy="24" r="1.1" fill="currentColor" />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-current opacity-60" />
    </div>
  );
}

/** Diya (oil lamp) — used as logo mark & step markers */
export function Diya({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path
        className="flame"
        d="M16 4 C 18.6 7.4, 19.8 10.2, 19.8 12.4 C 19.8 15, 18.2 16.8, 16 16.8 C 13.8 16.8, 12.2 15, 12.2 12.4 C 12.2 10.2, 13.4 7.4, 16 4 Z"
        fill="currentColor"
      />
      <path
        d="M5 20 C 8 26, 12 28.5, 16 28.5 C 20 28.5, 24 26, 27 20 C 23.4 21.8, 19.6 22.7, 16 22.7 C 12.4 22.7, 8.6 21.8, 5 20 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path d="M5 20 C 8.6 21.4, 12.4 22.2, 16 22.2 C 19.6 22.2, 23.4 21.4, 27 20" stroke="#fff8ee" strokeWidth="0.8" fill="none" opacity="0.5" />
    </svg>
  );
}

/** Traditional invocation line used on Indian wedding cards */
export function GaneshaLine({ className = "" }: { className?: string }) {
  return (
    <p className={`font-body tracking-wide ${className}`} aria-hidden="true">
      Om Shri Ganeshaya Namah
    </p>
  );
}

export function Paisley({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M20 36 C 8 30, 4 20, 8 12 C 11 6, 18 4, 24 7 C 30 10, 32 17, 28 22 C 25 26, 20 26, 17 23 C 14 20, 15 15, 19 14" />
      <path d="M22 10 C 25 12, 26 16, 24 19" strokeDasharray="1 2.5" />
    </svg>
  );
}
