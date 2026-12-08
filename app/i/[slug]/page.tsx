import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationView } from "@/components/InvitationView";
import { getCouple } from "@/lib/store";
import { coupleDisplayName, heroCopy } from "@/lib/celebration";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const couple = await getCouple(slug);
  if (!couple) return { title: "Invitation not found — Shagun" };
  const hero = heroCopy(couple);
  const names = coupleDisplayName(couple);
  const headline = hero.b ? `${hero.a} ${hero.join ?? ""} ${hero.b}`.replace(/\s+/g, " ").trim() : hero.a;
  const label =
    couple.kind === "wedding" ? "Wedding Invitation" : `${hero.inviteLine.replace(/^joyfully invite you to the |^invite you to the |^warmly invite you to the |^please join us for /, "")}`.trim();
  return {
    title: `${headline} — ${label} · Shagun`,
    description: `You are warmly invited — ${names}. See events, RSVP and send your blessings.`,
  };
}

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const couple = await getCouple(slug);
  if (!couple) notFound();
  return <InvitationView initialCouple={couple} />;
}
