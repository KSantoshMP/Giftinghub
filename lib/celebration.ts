import type { CelebrationKind, Couple } from "./types";

/** Default display name, e.g. "Aarav & Priya" or "Anaya". */
export function coupleDisplayName(c: { hosts: string[] }): string {
  return c.hosts.filter((h) => h && h.trim()).join(" & ");
}

/**
 * Everything that varies between celebration kinds (wedding, birthday,
 * baby shower, naming ceremony, housewarming, anniversary) lives here so
 * the create form, invitation and dashboard all agree.
 */

export interface KindForm {
  label: string;
  blurb: string;
  /** Form fields for step 1: 1 or 2 name fields with their own labels */
  host1Label: string;
  host1Placeholder: string;
  host2Label?: string;
  host2Placeholder?: string;
  host2Required?: boolean;
  /** Optional number field (birthday age / anniversary years) */
  milestoneLabel?: string;
  milestonePlaceholder?: string;
  dateLabel: string;
  storyPlaceholder: string;
}

export const KIND_FORMS: Record<CelebrationKind, KindForm> = {
  wedding: {
    label: "Wedding",
    blurb: "Two names, Mehendi to Reception",
    host1Label: "Groom's first name",
    host1Placeholder: "e.g. Aarav",
    host2Label: "Bride's first name",
    host2Placeholder: "e.g. Priya",
    host2Required: true,
    dateLabel: "Wedding date",
    storyPlaceholder:
      "A little note for your guests — how you met, what this day means to you...",
  },
  birthday: {
    label: "Birthday",
    blurb: "One name — any age, first birthday to 60th",
    host1Label: "Whose birthday is it?",
    host1Placeholder: "e.g. Anaya",
    milestoneLabel: "Turning age (optional)",
    milestonePlaceholder: "e.g. 1",
    dateLabel: "Party date",
    storyPlaceholder: "A little note for your guests — about the birthday star...",
  },
  "baby-shower": {
    label: "Baby Shower",
    blurb: "Celebrating the parents-to-be",
    host1Label: "Mom-to-be's name",
    host1Placeholder: "e.g. Meera",
    host2Label: "Partner's name (optional)",
    host2Placeholder: "e.g. Rohan",
    dateLabel: "Baby shower date",
    storyPlaceholder: "A little note for your guests — about the little one on the way...",
  },
  naming: {
    label: "Naming Ceremony",
    blurb: "Welcoming the new baby with a name",
    host1Label: "Baby's name",
    host1Placeholder: "e.g. Baby Anaya (or leave blank if it's a surprise)",
    host2Label: "Parents' names (optional)",
    host2Placeholder: "e.g. Meera & Rohan",
    dateLabel: "Ceremony date",
    storyPlaceholder: "A little note for your guests — about the new baby...",
  },
  housewarming: {
    label: "Housewarming",
    blurb: "Blessings for the new home",
    host1Label: "Family / your names",
    host1Placeholder: "e.g. The Sharma Family",
    host2Label: "More names (optional)",
    host2Placeholder: "e.g. Rajesh & Sunita",
    dateLabel: "Housewarming date",
    storyPlaceholder: "A little note for your guests — about the new home...",
  },
  anniversary: {
    label: "Anniversary",
    blurb: "Celebrating years of marriage",
    host1Label: "First person's name",
    host1Placeholder: "e.g. Aarav",
    host2Label: "Second person's name",
    host2Placeholder: "e.g. Priya",
    host2Required: true,
    milestoneLabel: "Which anniversary? (optional)",
    milestonePlaceholder: "e.g. 25",
    dateLabel: "Celebration date",
    storyPlaceholder: "A little note for your guests — about the years together...",
  },
};

/** Default sub-events per kind; the create form auto-dates them from the main date. */
export const KIND_DEFAULT_EVENTS: Record<CelebrationKind, { name: string; time: string }[]> = {
  wedding: [
    { name: "Mehendi", time: "4:00 PM" },
    { name: "Haldi", time: "10:00 AM" },
    { name: "Sangeet", time: "7:00 PM" },
    { name: "Wedding & Reception", time: "7:30 PM" },
  ],
  birthday: [{ name: "Birthday Party", time: "5:00 PM" }],
  "baby-shower": [{ name: "Baby Shower", time: "11:00 AM" }],
  naming: [{ name: "Naming Ceremony", time: "10:00 AM" }],
  housewarming: [
    { name: "Housewarming Puja", time: "9:00 AM" },
    { name: "Lunch with Family & Friends", time: "1:00 PM" },
  ],
  anniversary: [{ name: "Anniversary Celebration", time: "7:00 PM" }],
};

/** Wedding-day offsets for auto-dating the default events (-3, -2, -1, 0 days). */
export const KIND_EVENT_OFFSETS: Record<CelebrationKind, number[]> = {
  wedding: [-3, -2, -1, 0],
  birthday: [0],
  "baby-shower": [0],
  naming: [0],
  housewarming: [0, 0],
  anniversary: [0],
};

/** Gift-goal suggestions per kind (guests see these as tap-to-add templates). */
export const KIND_GOAL_TEMPLATES: Record<
  CelebrationKind,
  { title: string; description: string; icon: string; target: number; kind: "fund" | "item"; quantity?: number }[]
> = {
  wedding: [], // wedding templates stay in the create page's own list
  birthday: [
    { title: "Gift Fund for the Birthday Star", description: "Guests pool their shagun towards one special gift.", icon: "custom", target: 5000, kind: "fund" },
    { title: "Books & Toys (Bring in Person)", description: "Wrapped gifts handed over at the party — reserved, so no duplicates.", icon: "custom", target: 1500, kind: "item", quantity: 4 },
  ],
  "baby-shower": [
    { title: "Baby Essentials Fund", description: "Stroller, crib, diapers — guests contribute towards the big needs.", icon: "custom", target: 25000, kind: "fund" },
    { title: "Baby Clothes & Blankets (Bring in Person)", description: "Soft, wrapped with love — reserved so the baby gets variety, not duplicates.", icon: "custom", target: 1500, kind: "item", quantity: 4 },
  ],
  naming: [
    { title: "Blessings for the Baby's Future", description: "A money pool that becomes the baby's first savings.", icon: "custom", target: 21000, kind: "fund" },
    { title: "Silver Coins & Keepsakes (Bring in Person)", description: "Traditional silver blessings, handed over at the ceremony.", icon: "custom", target: 2000, kind: "item", quantity: 5 },
  ],
  housewarming: [
    { title: "Home Appliances Fund", description: "Mixer, washing machine, that big TV — the real needs of a new home.", icon: "kitchen", target: 40000, kind: "fund" },
    { title: "Kitchen & Dinner Set (Bring in Person)", description: "For elders who prefer a wrapped blessing — no duplicates.", icon: "dinner", target: 6000, kind: "item", quantity: 2 },
  ],
  anniversary: [
    { title: "Anniversary Trip Fund", description: "Send them somewhere special — 25 years deserves a holiday.", icon: "honeymoon", target: 50000, kind: "fund" },
    { title: "Family Dinner Sponsorship", description: "Guests pool together to host the celebration dinner.", icon: "custom", target: 21000, kind: "fund" },
  ],
};

/** Hero section copy, per kind. */
export function heroCopy(c: Couple): {
  topLine: string;
  inviteLine: string;
  a: string;
  join?: string;
  b?: string;
} {
  const h0 = (c.hosts[0] || "").trim();
  const h1 = (c.hosts[1] || "").trim();
  const m = c.milestone;
  switch (c.kind) {
    case "wedding":
      return {
        topLine: "Together with their families",
        inviteLine: "joyfully invite you to the wedding of",
        a: h0,
        join: "weds",
        b: h1,
      };
    case "birthday":
      return {
        topLine: "You're invited to celebrate",
        inviteLine: "please join us for",
        a: h0,
        join: m ? `turns ${m}` : "'s birthday",
      };
    case "baby-shower":
      return {
        topLine: "A little one is on the way",
        inviteLine: h1 ? "warmly invite you to the baby shower of" : "warmly invites you to her baby shower",
        a: h0,
        join: h1 ? "&" : undefined,
        b: h1 || undefined,
      };
    case "naming":
      return {
        topLine: "With the blessings of elders",
        inviteLine: "invite you to the naming ceremony of",
        a: h0 || "Our Little One",
        join: h1 ? "&" : undefined,
        b: h1 || undefined,
      };
    case "housewarming":
      return {
        topLine: "With the blessings of elders",
        inviteLine: "invite you to the housewarming of",
        a: h0,
        join: h1 ? "&" : undefined,
        b: h1 || undefined,
      };
    case "anniversary":
      return {
        topLine: "Together with their families",
        inviteLine: m
          ? `invite you to celebrate ${m} years of marriage of`
          : "invite you to celebrate the wedding anniversary of",
        a: h0,
        join: h1 ? "&" : undefined,
        b: h1 || undefined,
      };
  }
}

/** Only weddings split the shagun ledger into bride's / groom's side. */
export function kindHasSides(kind: CelebrationKind): boolean {
  return kind === "wedding";
}

/** WhatsApp share text, kind-aware. */
export function waInviteText(c: Couple, shareUrl: string): string {
  const names = c.hosts.filter((h) => h && h.trim()).join(" & ");
  const what =
    c.kind === "wedding"
      ? "wedding"
      : c.kind === "anniversary"
        ? `${c.milestone ? c.milestone + "th " : ""}anniversary celebration`
        : c.kind === "baby-shower"
          ? "baby shower"
          : c.kind === "naming"
            ? "naming ceremony"
            : c.kind === "housewarming"
              ? "housewarming"
              : c.kind === "birthday"
                ? c.milestone
                  ? `birthday — turning ${c.milestone}!`
                  : "birthday"
                : "celebration";
  return `You're warmly invited to ${names}'s ${what}! Open the invitation: ${shareUrl}`;
}
