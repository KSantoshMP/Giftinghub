export interface WeddingEvent {
  id: string;
  name: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "7:30 PM"
  venue: string;
  address?: string;
}

/** Which side of the family a guest belongs to (for the Family Shagun Ledger) */
export type Side = "bride" | "groom" | "common";

/** How the shagun reached the couple */
export type Source = "upi" | "nri" | "cash";

export interface Contribution {
  id: string;
  guestName: string;
  amount: number; // INR
  message: string;
  goalId: string;
  side: Side;
  source: Source;
  createdAt: string; // ISO
}

/** "Bring In Person" reservation — a guest promises to physically bring an item */
export interface Reservation {
  id: string;
  guestName: string;
  side: Side;
  note?: string;
  goalId: string;
  createdAt: string; // ISO
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  icon: string; // key from GOAL_ICONS
  kind: "fund" | "item"; // money pool vs physical item to bring in person
  targetAmount: number; // used by "fund"; suggested item value for "item"
  quantity?: number; // for "item": how many guests may bring this
  contributions: Contribution[];
  reservations: Reservation[];
}

export interface Wish {
  id: string;
  guestName: string;
  message: string;
  createdAt: string; // ISO
}

export interface Rsvp {
  id: string;
  guestName: string;
  attending: "yes" | "no";
  createdAt: string; // ISO
}

/**
 * Guests-only "secret gift board" note.
 * Stored in a SEPARATE collection from the Couple record so it is never
 * included in couple page data (invitation SSR, dashboard, mutation APIs).
 * Only the dedicated /api/couples/[slug]/secret-gift endpoint touches it.
 *
 * guestId is an invisible per-device token (random id generated in the
 * guest's browser, kept in localStorage). It is NEVER returned to any
 * client — the API strips it and instead sends `isMine` computed for the
 * requester. Ownership of a note (delete rights) requires this token,
 * so reading a name on the board does not let anyone delete that note.
 */
export interface SecretGift {
  id: string;
  guestName: string;
  guestId?: string; // invisible device token — server-only, never serialized to clients
  description: string; // what the guest plans to gift
  approxValue?: number; // optional, INR
  createdAt: string; // ISO
}

/** What the API actually returns: guestId stripped, isMine added. */
export type SecretGiftView = Omit<SecretGift, "guestId"> & { isMine: boolean };

/** Which kind of Indian celebration the page is for */
export type CelebrationKind =
  | "wedding"
  | "birthday"
  | "baby-shower"
  | "naming"
  | "housewarming"
  | "anniversary";

export type ThemeKey = "marigold" | "peacock" | "rose";

export interface Couple {
  slug: string;
  kind: CelebrationKind; // wedding, birthday, baby-shower, naming, housewarming, anniversary
  hosts: string[]; // 1-2 names: [groom, bride] for weddings; [celebrant] or [family] for others
  milestone?: number; // birthday age / anniversary years, optional
  date: string; // main celebration date, "YYYY-MM-DD"
  city: string;
  phone?: string;
  story?: string;
  theme: ThemeKey;
  events: WeddingEvent[];
  goals: Goal[];
  wishes: Wish[];
  rsvps: Rsvp[];
  upiId: string;
  upiName: string;
  isDemo?: boolean;
  createdAt: string; // ISO
}

export interface CoupleInput {
  kind: CelebrationKind;
  hosts: string[]; // 1 or 2 entries; two are required for wedding/anniversary
  milestone?: number;
  date: string;
  city: string;
  phone?: string;
  story?: string;
  theme: ThemeKey;
  events: { name: string; date: string; time: string; venue: string; address?: string }[];
  goals: {
    title: string;
    description: string;
    icon: string;
    targetAmount: number;
    kind: "fund" | "item";
    quantity?: number;
  }[];
  upiId: string;
  upiName: string;
}
