import { NextResponse } from "next/server";
import { addReservation } from "@/lib/store";
import type { Side } from "@/lib/types";

const SIDES: Side[] = ["bride", "groom", "common"];

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as {
      goalId: string;
      guestName: string;
      side?: Side;
      note?: string;
    };
    if (!body.goalId || !body.guestName?.trim()) {
      return NextResponse.json({ error: "Name and item are required" }, { status: 400 });
    }
    const side = SIDES.includes(body.side as Side) ? (body.side as Side) : "common";
    const couple = await addReservation(
      slug,
      body.goalId,
      body.guestName.trim(),
      side,
      body.note || ""
    );
    if (!couple) {
      return NextResponse.json(
        { error: "Item not found, or all slots are already reserved" },
        { status: 409 }
      );
    }
    return NextResponse.json(couple);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
