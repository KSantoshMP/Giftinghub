import { NextResponse } from "next/server";
import { addContribution } from "@/lib/store";
import type { Side, Source } from "@/lib/types";

const SIDES: Side[] = ["bride", "groom", "common"];
const SOURCES: Source[] = ["upi", "nri", "cash"];

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as {
      goalId: string;
      guestName: string;
      amount: number;
      message: string;
      side?: Side;
      source?: Source;
    };
    if (!body.goalId || !body.amount || body.amount <= 0) {
      return NextResponse.json({ error: "Invalid contribution" }, { status: 400 });
    }
    const side = SIDES.includes(body.side as Side) ? (body.side as Side) : "common";
    const source = SOURCES.includes(body.source as Source) ? (body.source as Source) : "upi";
    const couple = await addContribution(
      slug,
      body.goalId,
      body.guestName || "Guest",
      body.amount,
      body.message || "",
      side,
      source
    );
    if (!couple) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(couple);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
