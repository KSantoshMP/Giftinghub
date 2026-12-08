import { NextResponse } from "next/server";
import { addRsvp } from "@/lib/store";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as { guestName: string; attending: "yes" | "no" };
    if (!body.guestName?.trim() || (body.attending !== "yes" && body.attending !== "no")) {
      return NextResponse.json({ error: "Invalid RSVP" }, { status: 400 });
    }
    const couple = await addRsvp(slug, body.guestName, body.attending);
    if (!couple) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(couple);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
