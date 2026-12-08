import { promises as fs } from "fs";
import path from "path";
import type { CelebrationKind, Couple, CoupleInput, SecretGift, SecretGiftView, Side, Source } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

/** The db holds couples AND the guests-only secret gift board in separate
 *  collections, so couple data returned to pages/APIs never contains it. */
type Db = { couples: Couple[]; secretGifts?: Record<string, SecretGift[]> };

function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

/* ------------------------------------------------------------------ */
/* Demo data — seeded once so the landing page always has a sample     */
/* ------------------------------------------------------------------ */
function demoSecretGifts(): Record<string, SecretGift[]> {
  const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
  return {
    "aarav-priya": [
      { id: uid(), guestName: "Meera & Rohan", description: "Jaipur Blue Pottery dinner set", approxValue: 8500, createdAt: iso(5) },
      { id: uid(), guestName: "Aunt Kavita", description: "Gold bangles for Priya, from Tanishq", approxValue: 52000, createdAt: iso(4) },
      { id: uid(), guestName: "Team Infosys — Aarav's floor", description: "Pooled envelope + a hand-written scrapbook from the team", approxValue: 21001, createdAt: iso(2) },
      { id: uid(), guestName: "Cousin Simran", description: "Balcony garden starter kit — pots, seeds, tools", approxValue: 4000, createdAt: iso(1) },
    ],
  };
}

function demoCouple(): Couple {
  const now = Date.now();
  const iso = (daysAgo: number) => new Date(now - daysAgo * 86400000).toISOString();
  return {
    slug: "aarav-priya",
    kind: "wedding",
    hosts: ["Aarav", "Priya"],
    date: "2027-02-14",
    city: "Jaipur",
    phone: "+91 98765 43210",
    story:
      "It started with two small glasses of chai at the roadside tea stall outside college, three monsoons of long drives to Nahargarh, and one nervous yes at Amber Fort. We would be honoured to begin this new journey with all of you around us.",
    theme: "marigold",
    events: [
      {
        id: "ev1",
        name: "Mehendi",
        date: "2027-02-11",
        time: "4:00 PM",
        venue: "Shahi Lawn, Hotel Grandeur",
        address: "Civil Lines, Jaipur, Rajasthan",
      },
      {
        id: "ev2",
        name: "Haldi",
        date: "2027-02-12",
        time: "10:00 AM",
        venue: "Sharma Niwas",
        address: "Civil Lines, Jaipur, Rajasthan",
      },
      {
        id: "ev3",
        name: "Sangeet",
        date: "2027-02-13",
        time: "7:00 PM",
        venue: "Crystal Hall, Hotel Grandeur",
        address: "Civil Lines, Jaipur, Rajasthan",
      },
      {
        id: "ev4",
        name: "Wedding & Reception",
        date: "2027-02-14",
        time: "7:30 PM",
        venue: "Crystal Hall, Hotel Grandeur",
        address: "Civil Lines, Jaipur, Rajasthan",
      },
    ],
    goals: [
      {
        id: "g1",
        title: "Our Honeymoon in Bali",
        description: "Ten days of beaches, temples and sunsets — our first journey as husband and wife.",
        icon: "honeymoon",
        kind: "fund",
        targetAmount: 250000,
        contributions: [
          { id: uid(), guestName: "Meera & Rohan", amount: 2101, message: "For the sunset dinner on your first night!", goalId: "g1", side: "common", source: "upi", createdAt: iso(6) },
          { id: uid(), guestName: "Aunt Kavita", amount: 5001, message: "Blessings from your aunt — enjoy every moment, dear.", goalId: "g1", side: "bride", source: "cash", createdAt: iso(5) },
          { id: uid(), guestName: "Mummy's brother & family", amount: 51001, message: "Our blessing for the couple's first journey together.", goalId: "g1", side: "bride", source: "cash", createdAt: iso(5) },
          { id: uid(), guestName: "Team Infosys — Aarav's floor", amount: 11001, message: "From your work family. Bring back photos!", goalId: "g1", side: "groom", source: "upi", createdAt: iso(3) },
          { id: uid(), guestName: "Sneha (from London)", amount: 5101, message: "Wish I could be there in person! Sending love across the seas.", goalId: "g1", side: "common", source: "nri", createdAt: iso(2) },
          { id: uid(), guestName: "Ritesh & Divya", amount: 10001, message: "For the scuba dive! Live it up, you two.", goalId: "g1", side: "groom", source: "upi", createdAt: iso(1) },
        ],
        reservations: [],
      },
      {
        id: "g2",
        title: "Our First Home",
        description: "Help us turn our first 1BHK into a home full of light and laughter.",
        icon: "home",
        kind: "fund",
        targetAmount: 500000,
        contributions: [
          { id: uid(), guestName: "Mr. & Mrs. Iyer", amount: 51001, message: "A house becomes a home with love. God bless you both.", goalId: "g2", side: "groom", source: "upi", createdAt: iso(7) },
          { id: uid(), guestName: "Daddy's office friends", amount: 21001, message: "Congratulations from all of us — may your home be full of light.", goalId: "g2", side: "bride", source: "upi", createdAt: iso(4) },
          { id: uid(), guestName: "Uncle Anand", amount: 2101, message: "For the bookshelf, Priya. Read one for me.", goalId: "g2", side: "bride", source: "cash", createdAt: iso(1) },
          { id: uid(), guestName: "Cousin Simran", amount: 5001, message: "For the balcony garden! Cannot wait to visit.", goalId: "g2", side: "groom", source: "upi", createdAt: iso(2) },
        ],
        reservations: [],
      },
      {
        id: "g3",
        title: "Kitchen & Home Appliances",
        description: "A good mixer, a better coffee machine, and everything in between.",
        icon: "kitchen",
        kind: "fund",
        targetAmount: 75000,
        contributions: [
          { id: uid(), guestName: "Aunt Nirmala", amount: 5001, message: "So you finally learn to cook, Aarav!", goalId: "g3", side: "groom", source: "cash", createdAt: iso(8) },
          { id: uid(), guestName: "Rahul & Family", amount: 1001, message: "With love and best wishes.", goalId: "g3", side: "common", source: "upi", createdAt: iso(2) },
          { id: uid(), guestName: "Geeta Aunty (flat 402)", amount: 2501, message: "For that coffee machine — you will need it!", goalId: "g3", side: "common", source: "upi", createdAt: iso(1) },
          { id: uid(), guestName: "The Sharma Family", amount: 11001, message: "From the whole joint family — with blessings.", goalId: "g3", side: "bride", source: "upi", createdAt: iso(3) },
        ],
        reservations: [],
      },
      {
        id: "g4",
        title: "Meals for 100 People, In Our Name",
        description: "Instead of anything else, feed someone. We will serve at Annapurna Seva Kitchen on our first Sunday as a married couple.",
        icon: "charity",
        kind: "fund",
        targetAmount: 50000,
        contributions: [
          { id: uid(), guestName: "Eldest Uncle", amount: 11001, message: "The best gift of all. Proud of you both.", goalId: "g4", side: "groom", source: "cash", createdAt: iso(5) },
          { id: uid(), guestName: "Aditi", amount: 1101, message: "This is so you two. Love it.", goalId: "g4", side: "common", source: "upi", createdAt: iso(2) },
          { id: uid(), guestName: "Dr. & Mrs. Menon", amount: 2101, message: "What a beautiful idea. Bless you.", goalId: "g4", side: "groom", source: "upi", createdAt: iso(4) },
        ],
        reservations: [],
      },
      {
        id: "g5",
        title: "Traditional Dinner Set",
        description: "Prefer to hand over a wrapped box at the wedding itself? Reserve this and bring it in person — we would love that too.",
        icon: "dinner",
        kind: "item",
        targetAmount: 8000,
        quantity: 2,
        contributions: [],
        reservations: [
          { id: uid(), guestName: "Aunt Sudha & family", side: "bride", note: "We are bringing the one from Jaipur Blue Pottery — it is packed!", goalId: "g5", createdAt: iso(4) },
          { id: uid(), guestName: "Uncle Vikram & family", side: "groom", note: "Reserving one. Will hand it over at the reception.", goalId: "g5", createdAt: iso(2) },
        ],
      },
    ],
    wishes: [
      { id: uid(), guestName: "Sunita Aunty", message: "May Ganpati Bappa bless this beautiful couple with a lifetime of happiness!", createdAt: iso(6) },
      { id: uid(), guestName: "Rohit (best man)", message: "Aarav, you finally did it. Priya, you are the brave one. See you both on the dance floor!", createdAt: iso(5) },
      { id: uid(), guestName: "Grandma (Naniji)", message: "May my dear girl always be blessed with happiness. Grandma's love, always.", createdAt: iso(4) },
      { id: uid(), guestName: "The Verma Family", message: "Two wonderful families become one today. Heartiest congratulations to everyone!", createdAt: iso(3) },
      { id: uid(), guestName: "Ishita", message: "From college bench partners to this — I am crying already. Congratulations you two!", createdAt: iso(2) },
      { id: uid(), guestName: "Uncle Rakesh", message: "Wishing you both a life full of love, health and laughter. Save me a plate of paneer tikka!", createdAt: iso(1) },
    ],
    rsvps: [
      { id: uid(), guestName: "Meera & Rohan", attending: "yes", createdAt: iso(6) },
      { id: uid(), guestName: "Rohit", attending: "yes", createdAt: iso(5) },
      { id: uid(), guestName: "The Iyers", attending: "yes", createdAt: iso(4) },
      { id: uid(), guestName: "Sneha", attending: "no", createdAt: iso(3) },
      { id: uid(), guestName: "Kabir", attending: "yes", createdAt: iso(2) },
    ],
    upiId: "aarav.priya@okicici",
    upiName: "Aarav Sharma",
    isDemo: true,
    createdAt: iso(9),
  };
}

/** Second demo: a first-birthday page, so non-wedding celebrations are visible. */
function demoBirthday(): Couple {
  const now = Date.now();
  const iso = (daysAgo: number) => new Date(now - daysAgo * 86400000).toISOString();
  return {
    slug: "anaya-turns-1",
    kind: "birthday",
    hosts: ["Anaya"],
    milestone: 1,
    date: "2027-03-07",
    city: "Pune",
    phone: "+91 98200 11223",
    story:
      "One year ago, our little Anaya made us a family. Join us for cake, laughter and her very first birthday party — she can now walk, dance a little, and blow out one candle with a lot of help.",
    theme: "rose",
    events: [
      {
        id: "bev1",
        name: "Birthday Party",
        date: "2027-03-07",
        time: "5:00 PM",
        venue: "Society Clubhouse, Maple Residences",
        address: "Baner, Pune, Maharashtra",
      },
    ],
    goals: [
      {
        id: "bg1",
        title: "Anaya's First Library",
        description: "Picture books and story collections — her first bookshelf, built by everyone who loves her.",
        icon: "custom",
        kind: "fund",
        targetAmount: 8000,
        contributions: [
          { id: uid(), guestName: "Mausi & family", amount: 1101, message: "For the books — read her our favourite one!", goalId: "bg1", side: "common", source: "upi", createdAt: iso(4) },
          { id: uid(), guestName: "The Deshpandes (flat 402)", amount: 501, message: "Happy first birthday, Anaya!", goalId: "bg1", side: "common", source: "upi", createdAt: iso(2) },
        ],
        reservations: [],
      },
      {
        id: "bg2",
        title: "Toys & Clothes (Bring in Person)",
        description: "Prefer a wrapped gift? Reserve one so the little one gets variety, not five identical teddy bears.",
        icon: "custom",
        kind: "item",
        targetAmount: 1500,
        quantity: 4,
        contributions: [],
        reservations: [
          { id: uid(), guestName: "Nani & Nana", side: "common", note: "Bringing the rocking horse!", goalId: "bg2", createdAt: iso(3) },
        ],
      },
    ],
    wishes: [
      { id: uid(), guestName: "Nani", message: "Our little princess is one! May she always smile like this.", createdAt: iso(5) },
      { id: uid(), guestName: "Ananya's playschool friends", message: "Happy birthday Anaya! See you at the party.", createdAt: iso(1) },
    ],
    rsvps: [
      { id: uid(), guestName: "Mausi & family", attending: "yes", createdAt: iso(4) },
      { id: uid(), guestName: "The Deshpandes", attending: "yes", createdAt: iso(2) },
    ],
    upiId: "anaya.parents@okhdfc",
    upiName: "Rohan Deshpande",
    isDemo: true,
    createdAt: iso(6),
  };
}

/* ------------------------------------------------------------------ */
/* Tiny JSON-file store (server-only)                                  */
/* ------------------------------------------------------------------ */
async function readDb(): Promise<Db> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const db = JSON.parse(raw) as Db & {
      couples?: ({ brideName?: string; groomName?: string; weddingDate?: string } & Couple)[];
    };
    /* Migrate old wedding-era records: bride/groom -> hosts, weddingDate -> date */
    let dirty = false;
    db.couples = ((db.couples ?? []) as ({ brideName?: string; groomName?: string; weddingDate?: string } & Couple)[]).map((c) => {
      if (!c.hosts && (c.brideName || c.groomName)) {
        dirty = true;
        const legacy = c as unknown as { brideName?: string; groomName?: string; weddingDate?: string };
        const next = { ...c } as unknown as Couple;
        next.kind = c.kind ?? "wedding";
        next.hosts = [legacy.groomName?.trim(), legacy.brideName?.trim()].filter(Boolean) as string[];
        next.date = legacy.weddingDate ?? c.date ?? "";
        delete (next as { brideName?: string }).brideName;
        delete (next as { groomName?: string }).groomName;
        delete (next as { weddingDate?: string }).weddingDate;
        return next;
      }
      return c as Couple;
    });
    if (dirty) await writeDb(db as Db);
    return db as Db;
  } catch {
    const seeded: Db = { couples: [demoCouple(), demoBirthday()], secretGifts: demoSecretGifts() };
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(seeded, null, 2));
    return seeded;
  }
}

async function writeDb(db: Db) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

function slugify(hosts: string[]): string {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 14);
  const base = hosts.map(clean).filter(Boolean).join("-") || "celebration";
  return base;
}

export async function getCouple(slug: string): Promise<Couple | null> {
  const db = await readDb();
  return db.couples.find((c) => c.slug === slug) ?? null;
}

export async function createCouple(input: CoupleInput): Promise<Couple> {
  const db = await readDb();
  let slug = slugify(input.hosts);
  if (input.kind === "birthday" && input.milestone) slug = `${slug}-turns-${input.milestone}`;
  if (!slug || slug === "-") slug = "celebration";
  let base = slug;
  let n = 2;
  while (db.couples.some((c) => c.slug === slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  const couple: Couple = {
    slug,
    kind: input.kind,
    hosts: input.hosts.map((h) => h.trim()).filter(Boolean),
    milestone: input.milestone && input.milestone > 0 ? input.milestone : undefined,
    date: input.date,
    city: input.city.trim(),
    phone: input.phone?.trim() || undefined,
    story: input.story?.trim() || undefined,
    theme: input.theme,
    events: input.events
      .filter((e) => e.name && e.date)
      .map((e) => ({ ...e, id: uid() })),
    goals: input.goals
      .filter((g) => g.title && (g.kind === "item" || g.targetAmount > 0))
      .map((g) => ({
        ...g,
        id: uid(),
        quantity: g.kind === "item" ? Math.max(1, g.quantity ?? 1) : undefined,
        contributions: [],
        reservations: [],
      })),
    wishes: [],
    rsvps: [],
    upiId: input.upiId.trim(),
    upiName: input.upiName.trim(),
    createdAt: new Date().toISOString(),
  };
  db.couples.unshift(couple);
  await writeDb(db);
  return couple;
}

export async function addContribution(
  slug: string,
  goalId: string,
  guestName: string,
  amount: number,
  message: string,
  side: Side = "common",
  source: Source = "upi"
): Promise<Couple | null> {
  const db = await readDb();
  const couple = db.couples.find((c) => c.slug === slug);
  if (!couple) return null;
  const goal = couple.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.contributions.push({
    id: uid(),
    guestName: guestName.trim() || "Guest",
    amount: Math.round(amount),
    message: message.trim(),
    goalId,
    side,
    source,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  return couple;
}

export async function addReservation(
  slug: string,
  goalId: string,
  guestName: string,
  side: Side,
  note: string
): Promise<Couple | null> {
  const db = await readDb();
  const couple = db.couples.find((c) => c.slug === slug);
  if (!couple) return null;
  const goal = couple.goals.find((g) => g.id === goalId);
  if (!goal || goal.kind !== "item") return null;
  const cap = goal.quantity ?? 1;
  if (goal.reservations.length >= cap) return null; // all slots taken
  goal.reservations.push({
    id: uid(),
    guestName: guestName.trim() || "Guest",
    side,
    note: note.trim() || undefined,
    goalId,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  return couple;
}

export async function addWish(
  slug: string,
  guestName: string,
  message: string
): Promise<Couple | null> {
  const db = await readDb();
  const couple = db.couples.find((c) => c.slug === slug);
  if (!couple) return null;
  couple.wishes.unshift({
    id: uid(),
    guestName: guestName.trim() || "Guest",
    message: message.trim(),
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  return couple;
}

export async function addRsvp(
  slug: string,
  guestName: string,
  attending: "yes" | "no"
): Promise<Couple | null> {
  const db = await readDb();
  const couple = db.couples.find((c) => c.slug === slug);
  if (!couple) return null;
  couple.rsvps.unshift({
    id: uid(),
    guestName: guestName.trim() || "Guest",
    attending,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  return couple;
}

/* ------------------------------------------------------------------ */
/* Guests-only Secret Gift Board — isolated read/write paths           */
/* ------------------------------------------------------------------ */

/** Strip the invisible guestId tokens and mark which note is the
 * requester's. Tokens never leave the server. */
function viewGifts(gifts: SecretGift[], me?: string): SecretGiftView[] {
  return gifts.map(({ guestId, ...rest }) => ({
    ...rest,
    isMine: !!me && !!guestId && guestId === me,
  }));
}

export async function getSecretGifts(
  slug: string,
  me?: string
): Promise<SecretGiftView[]> {
  const db = await readDb();
  return viewGifts(db.secretGifts?.[slug] ?? [], me);
}

export async function addSecretGift(
  slug: string,
  guestName: string,
  description: string,
  approxValue?: number,
  guestId?: string
): Promise<SecretGiftView[] | null> {
  const db = await readDb();
  if (!db.couples.some((c) => c.slug === slug)) return null;
  const list = db.secretGifts ?? {};
  const entry: SecretGift = {
    id: uid(),
    guestName: guestName.trim() || "Guest",
    guestId: guestId?.trim() || undefined,
    description: description.trim(),
    approxValue: approxValue && approxValue > 0 ? Math.round(approxValue) : undefined,
    createdAt: new Date().toISOString(),
  };
  list[slug] = [entry, ...(list[slug] ?? [])];
  db.secretGifts = list;
  await writeDb(db);
  return viewGifts(list[slug], guestId);
}

/** Deleting requires the invisible device token to match. Notes written
 * before tokens existed (demo/legacy data) fall back to name match. */
export async function deleteSecretGift(
  slug: string,
  id: string,
  claim: { guestId?: string; guestName?: string }
): Promise<{ gifts: SecretGiftView[]; forbidden: boolean } | null> {
  const db = await readDb();
  if (!db.couples.some((c) => c.slug === slug)) return null;
  const list = db.secretGifts ?? {};
  const arr = list[slug] ?? [];
  const note = arr.find((g) => g.id === id);
  if (!note) return { gifts: viewGifts(arr, claim.guestId), forbidden: false };
  const ownsByToken =
    !!note.guestId && !!claim.guestId?.trim() && note.guestId === claim.guestId.trim();
  const ownsLegacy =
    !note.guestId &&
    !!claim.guestName?.trim() &&
    note.guestName.trim().toLowerCase() === claim.guestName.trim().toLowerCase();
  if (!ownsByToken && !ownsLegacy) {
    return { gifts: viewGifts(arr, claim.guestId), forbidden: true };
  }
  list[slug] = arr.filter((g) => g.id !== id);
  db.secretGifts = list;
  await writeDb(db);
  return { gifts: viewGifts(list[slug], claim.guestId), forbidden: false };
}
