import Link from "next/link";
import { Diya, Mandala, Toran, LotusDivider, GaneshaLine } from "@/components/ornaments";
import { FeatureCard } from "@/components/FeatureCard";

function HeroCard() {
  return (
    <Link
      href="/i/aarav-priya"
      className="group relative block rounded-2xl bg-maroon-deep card-frame p-8 sm:p-10 text-center shadow-2xl transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="absolute -top-2 left-0 right-0 text-gold-soft overflow-hidden rounded-t-2xl opacity-90">
        <Toran className="w-full h-6" />
      </div>
      <Mandala className="absolute -right-10 -top-10 w-36 h-36 text-gold opacity-25 float-slow" />
      <Mandala className="absolute -left-12 -bottom-12 w-40 h-40 text-gold opacity-15" />

      <GaneshaLine className="mt-4 text-[11px] text-gold-soft tracking-[0.3em]" />

      <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[color:var(--color-gold-pale)] font-semibold">
        Together with their families
      </p>

      <h3 className="font-display gold-grad-text text-3xl sm:text-5xl mt-3 leading-tight break-words">
        Aarav <span className="block sm:inline text-[color:var(--color-gold-pale)] text-xl sm:text-3xl align-middle mx-1">weds</span> Priya
      </h3>

      <div className="mt-5 flex items-center justify-center gap-3 text-[color:var(--color-gold-pale)]">
        <span className="h-px w-10 bg-gold/60" />
        <p className="text-sm tracking-widest">14 · 02 · 2027</p>
        <span className="h-px w-10 bg-gold/60" />
      </div>
      <p className="mt-2 text-sm text-[color:var(--color-gold-pale)]/80">Jaipur, Rajasthan</p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2 text-sm text-gold-soft group-hover:bg-gold/10 transition-colors">
        <Diya className="w-4 h-4 text-marigold" />
        Tap to open the sample invitation
      </div>
    </Link>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Create your invitation",
    body: "Names, wedding date, events — Mehendi, Haldi, Sangeet, Reception — venue and timings. Two minutes, completely free.",
  },
  {
    n: "2",
    title: "Add your gift goals",
    body: "Honeymoon fund, first home, kitchen — or a charity close to your heart. Link your own UPI so shagun reaches you directly.",
  },
  {
    n: "3",
    title: "Share one link & QR",
    body: "Print the QR on your invitation card. Guests open, RSVP, leave wishes and bless you with shagun — no app, no login.",
  },
];

const FEATURES = [
  {
    title: "Money goes straight to your UPI",
    body: "Guests scan your UPI QR and pay you directly — GPay, PhonePe, Paytm, anything. Shagun never holds or touches your money. Zero fees, forever.",
    icon: "rupee",
  },
  {
    title: "No more 6 pressure cookers",
    body: "Guests see exactly what you need — a honeymoon, a first home, a mixer that actually mixes. Duplicate gifts, solved.",
    icon: "gift",
  },
  {
    title: "A ledger your parents will love",
    body: "Every shagun — UPI, cash envelope, or a wrapped box brought in person — auto-logged side-wise with one-tap WhatsApp thank-yous and CSV export. The paper hisaab diary, retired.",
    icon: "check",
  },
  {
    title: "A digital invitation guests love",
    body: "A beautiful card with your events, countdown, RSVP, map links and add-to-calendar — works on any phone, even slow ones.",
    icon: "calendar",
  },
  {
    title: "Bring-in-person for the elders",
    body: "Some uncles and aunties will always hand over a wrapped box. They reserve the item — dinner set, limit 2 — with no login and no online payment. No more duplicates, online or offline.",
    icon: "lotus",
  },
  {
    title: "One QR on your card",
    body: "Print one QR on your invitation card. Every guest lands on your page — your wedding becomes your growth engine.",
    icon: "qr",
  },
];

export default function Home() {
  return (
    <div className="paper-texture">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-cream/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <Diya className="w-8 h-8 text-marigold" />
              <span className="font-display text-2xl text-maroon">
                Shagun
                <span className="ml-2 hidden sm:inline font-body text-[10px] uppercase tracking-[0.25em] text-ink-soft align-middle">
                  Invitation &amp; Gifts
                </span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-ink-soft">
              <a href="#how" className="hover:text-maroon transition-colors">How it works</a>
              <a href="#why" className="hover:text-maroon transition-colors">Why couples love it</a>
              <Link href="/i/aarav-priya" className="hover:text-maroon transition-colors">Sample invitation</Link>
            </nav>
            <Link
              href="/create"
              className="rounded-full bg-marigold px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-marigold/30 transition hover:bg-[color:#d97a12] hover:shadow-lg"
            >
              Create — Free
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <Mandala className="absolute -left-24 top-16 w-72 h-72 text-maroon opacity-[0.07] spin-slower" />
        <Mandala className="absolute -right-28 bottom-8 w-80 h-80 text-marigold opacity-[0.08]" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-20 sm:pt-20 sm:pb-28 grid lg:grid-cols-2 gap-14 lg:gap-8 items-center">
          <div className="fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-maroon/25 bg-white/60 px-4 py-1.5 text-xs font-bold tracking-wide text-maroon">
              <span className="w-1.5 h-1.5 rounded-full bg-marigold" />
              Made for every Indian celebration
            </p>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.15] text-maroon">
              Weddings, baby showers &amp; birthdays —
              <span className="block gold-grad-text-dark">every Indian celebration,</span>
              one beautiful page.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              From weddings to naming ceremonies, housewarmings, birthdays and anniversaries — send
              an invitation your guests will love, with events, RSVP and wishes. Then let them
              bless you with <strong className="text-maroon">shagun straight to your UPI</strong>,
              for the things you really need. No more duplicate gifts.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/create"
                className="rounded-full bg-maroon px-8 py-4 text-base font-bold text-cream shadow-lg shadow-maroon/30 transition hover:bg-maroon-deep hover:shadow-xl"
              >
                Create your invitation — Free
              </Link>
              <Link
                href="/i/aarav-priya"
                className="rounded-full border-2 border-maroon/30 px-7 py-3.5 text-base font-bold text-maroon transition hover:border-maroon hover:bg-maroon/5"
              >
                See a sample invitation
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Weddings", "Baby Showers", "Naming Ceremony", "Housewarming", "Birthdays", "Anniversaries"].map((e) => (
                <span key={e} className="rounded-full border border-maroon/20 bg-white/70 px-3 py-1 text-xs font-bold tracking-wide text-maroon">
                  {e}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink-soft">
              <span className="flex items-center gap-2"><Diya className="w-4 h-4 text-marigold" />Free forever</span>
              <span className="flex items-center gap-2"><Diya className="w-4 h-4 text-marigold" />Money goes directly to your UPI</span>
              <span className="flex items-center gap-2"><Diya className="w-4 h-4 text-marigold" />2-minute setup</span>
            </div>
          </div>
          <div className="fade-up-2 relative px-2 sm:px-6">
            <HeroCard />
          </div>
        </div>
      </section>

      {/* ---------- Stats band ---------- */}
      <section className="bg-maroon-deep text-cream">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {[
            { big: "2 min", small: "to create your full invitation" },
            { big: "₹0", small: "fees for couples — ever" },
            { big: "300–800", small: "guests reached with one QR on your card" },
          ].map((s) => (
            <div key={s.small} className="fade-up">
              <p className="font-display text-4xl gold-grad-text">{s.big}</p>
              <p className="mt-1 text-sm text-[color:var(--color-gold-pale)]/80">{s.small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      {/* Mobile: compact and centered so the whole section fits one phone screen. */}
      <section
        id="how"
        className="scroll-mt-16 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-center px-4 py-5 sm:px-6 sm:py-10 md:min-h-0 md:block md:py-20 lg:py-24"
      >
        <div className="text-center">
          <h2 className="font-display text-2xl text-maroon sm:text-3xl md:text-4xl">How it works</h2>
          <LotusDivider className="mt-2 text-gold md:mt-4" />
        </div>
        <div className="mt-3 grid gap-2.5 sm:mt-4 sm:gap-3 md:mt-12 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={`relative rounded-xl border border-gold/30 bg-white/70 p-3 shadow-sm transition-shadow hover:shadow-md sm:p-4 md:rounded-2xl md:p-7 fade-up-${i + 1}`}
            >
              <div className="flex items-center gap-2.5 md:gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-maroon font-display text-sm text-gold-soft sm:h-8 sm:w-8 md:h-10 md:w-10 md:text-xl">
                  {s.n}
                </span>
                <h3 className="font-display text-sm text-maroon md:text-xl">{s.title}</h3>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-ink-soft sm:mt-2 md:mt-4 md:text-base md:leading-relaxed">{s.body}</p>
              {i < 2 && (
                <span className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2 text-gold text-2xl">❯</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Why ---------- */}
      {/* Mobile: 2 columns x 3 rows, all six cards in one phone screen,
          gutters between rows and columns. Cards are static: icon, title
          and full text are shown directly — no flip animation. */}
      <section id="why" className="scroll-mt-16 border-y border-gold/20 bg-white/60">
        <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col px-3 py-5 sm:px-6 sm:py-10 md:min-h-0 md:block md:py-20 lg:py-24">
          <div className="text-center">
            <h2 className="font-display text-2xl text-maroon sm:text-3xl md:text-4xl">Why couples love Shagun</h2>
            <LotusDivider className="mt-2 text-gold md:mt-4" />
            <p className="mt-2 hidden max-w-2xl mx-auto text-ink-soft md:mt-4 md:block">
              The first registry built the Indian way — not a copy of American wedding sites.
            </p>
          </div>
          <div className="mt-3 grid flex-1 grid-cols-2 grid-rows-[repeat(3,minmax(6rem,1fr))] gap-2.5 sm:mt-4 sm:gap-3 md:mt-12 md:grid-cols-3 md:auto-rows-auto md:gap-6">
            {FEATURES.map((f, i) => (
              <FeatureCard
                key={f.title}
                title={f.title}
                body={f.body}
                icon={f.icon}
                className={`fade-up-${(i % 3) + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="relative overflow-hidden mx-auto max-w-4xl px-4 sm:px-6 py-20 text-center">
        <Mandala className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-0 opacity-[0.05] w-96 h-96 text-maroon" />
        <h2 className="font-display text-3xl sm:text-4xl text-maroon">
          Your wedding deserves better than a group chat
        </h2>
        <p className="mt-4 text-lg text-ink-soft">
          Create your invitation now — free, and live in two minutes.
        </p>
        <Link
          href="/create"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-marigold px-10 py-4 text-lg font-bold text-white shadow-xl shadow-marigold/30 transition hover:bg-[color:#d97a12]"
        >
          <Diya className="w-6 h-6 text-cream" />
          Create your invitation
        </Link>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-gold/25 bg-maroon-deep text-cream">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Diya className="w-7 h-7 text-marigold" />
            <span className="font-display text-xl gold-grad-text">Shagun</span>
          </div>
          <p className="text-sm text-[color:var(--color-gold-pale)]/70 text-center">
            Digital wedding invitations &amp; gift registries, made with love for Indian weddings.
          </p>
          <div className="flex gap-5 text-sm font-semibold text-gold-soft">
            <Link href="/create" className="hover:text-white transition-colors">Create</Link>
            <Link href="/i/aarav-priya" className="hover:text-white transition-colors">Sample</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
