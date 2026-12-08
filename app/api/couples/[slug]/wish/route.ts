import { NextResponse } from "next/server";
import { addWish } from "@/lib/store";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as { guestName: string; message: string };
    if (!body.guestName?.trim() || !body.message?.trim()) {
      return NextResponse.json({ error: "Name and message required" }, { status: 400 });
    }
    const couple = await addWish(slug, body.guestName, body.message);
    if (!couple) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(couple);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
