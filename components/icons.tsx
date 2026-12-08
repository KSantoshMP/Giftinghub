/* Line icons for gift goals and wedding events */

type IconProps = { className?: string };

function base(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: props.className,
    "aria-hidden": true,
  };
}

export function IconHoneymoon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 3.8-2.4 5-1" />
      <path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 3.8-2.4 5-1" />
      <circle cx="8" cy="6" r="2.2" />
      <path d="M8 3.8v-.8M5.8 6H5M10.2 6H11M6.4 4.4l-.6-.6M9.6 4.4l.6-.6" />
    </svg>
  );
}

export function IconHome(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v10h13V10" />
      <path d="M10 20v-6h4v6" />
    </svg>
  );
}

export function IconKitchen(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M6 3v8a3 3 0 0 0 6 0V3" />
      <path d="M9 11v10" />
      <path d="M16 3c-1.2 2-1.8 4-1.8 6 0 1.6.8 2.6 1.8 2.6s1.8-1 1.8-2.6c0-2-.6-4-1.8-6Z" />
      <path d="M16 11.6V21" />
    </svg>
  );
}

export function IconCharity(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 20.5s-7.5-4.3-7.5-9.3a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5-7.5 9.3-7.5 9.3Z" />
      <path d="M12 8.6 10.4 12h3.2L12 15.4" />
    </svg>
  );
}

export function IconCustom(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </svg>
  );
}

export function IconMehendi(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 21c-3 0-5.5-1.5-5.5-4 2.5 0 3.8-1 3.8-2.8C10.3 12 9 10.6 9 8.4 9 5.4 11 3 12 2c1 1 3 3.4 3 6.4 0 2.2-1.3 3.6-1.3 5.8 0 1.8 1.3 2.8 3.8 2.8 0 2.5-2.5 4-5.5 4Z" />
    </svg>
  );
}

export function IconHaldi(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4h10l-1.2 5.5a3.8 3.8 0 0 1-7.6 0L7 4Z" />
      <path d="M12 13v7" />
      <path d="M8.5 20h7" />
      <path d="M9.5 7.5c.8.8 4.2.8 5 0" strokeDasharray="1 2" />
    </svg>
  );
}

export function IconSangeet(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 18V5l10-2v12" />
      <circle cx="6.8" cy="18" r="2.3" />
      <circle cx="16.8" cy="15" r="2.3" />
    </svg>
  );
}

export function IconWedding(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="14" r="5" />
      <circle cx="15.5" cy="14" r="4.2" />
      <path d="M12.2 4.5 13.5 7l-2.6 1L12.2 4.5Z" />
      <path d="M16.8 2.5c.9 1.5 1.2 2.8.6 3.6-.5.7-1.6.6-2-.1-.3-.6 0-1.5 1.4-3.5Z" />
    </svg>
  );
}

export function IconReception(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 3v8M6 11h2M6 11c0 4 0 6-2 9M17 3c-2 3-3 6-2.2 8.8.4 1.4 1.3 2.2 2.2 2.2s1.8-.8 2.2-2.2C20 9 19 6 17 3Z" />
      <path d="M17 14v6" />
    </svg>
  );
}

export function IconDinner(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 3.5c-2 1.6-2 6.4 0 8M12 3.5c2 1.6 2 6.4 0 8M3.5 12c1.6-2 6.4-2 8 0M3.5 12c1.6 2 6.4 2 8 0M20.5 12c-1.6-2-6.4-2-8 0M20.5 12c-1.6 2-6.4 2-8 0" strokeDasharray="0" />
      <path d="M12 15.2c-1.8 0-3.2 1.4-3.2 3.2M12 15.2c1.8 0 3.2 1.4 3.2 3.2" />
    </svg>
  );
}

export function IconLock(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <path d="M12 14.5v2" />
    </svg>
  );
}

export const GOAL_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  honeymoon: IconHoneymoon,
  home: IconHome,
  kitchen: IconKitchen,
  charity: IconCharity,
  custom: IconCustom,
  dinner: IconDinner,
};

export function goalIcon(key: string) {
  return GOAL_ICONS[key] ?? IconCustom;
}

export const EVENT_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  mehendi: IconMehendi,
  haldi: IconHaldi,
  sangeet: IconSangeet,
  wedding: IconWedding,
  reception: IconReception,
};

export function eventIcon(name: string) {
  const k = name.toLowerCase();
  if (k.includes("mehendi") || k.includes("mehndi")) return EVENT_ICONS.mehendi;
  if (k.includes("haldi")) return EVENT_ICONS.haldi;
  if (k.includes("sangeet") || k.includes("music")) return EVENT_ICONS.sangeet;
  if (k.includes("reception") || k.includes("party")) return EVENT_ICONS.reception;
  return EVENT_ICONS.wedding;
}
