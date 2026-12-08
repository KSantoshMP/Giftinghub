import { NextResponse } from "next/server";
import { getCouple } from "@/lib/store";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const couple = await getCouple(slug);
  if (!couple) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(couple);
}
