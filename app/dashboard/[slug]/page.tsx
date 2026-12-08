import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardView } from "@/components/DashboardView";
import { getCouple } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Dashboard — ${slug} · Shagun` };
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const couple = await getCouple(slug);
  if (!couple) notFound();
  return <DashboardView couple={couple} />;
}
