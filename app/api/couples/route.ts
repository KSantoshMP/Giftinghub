import { NextResponse } from "next/server";
import { createCouple } from "@/lib/store";
import type { CoupleInput } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<CoupleInput>;
    const hosts = Array.isArray(body.hosts) ? body.hosts.map((h) => (h ?? "").trim()).filter(Boolean) : [];
    const needsTwo = body.kind === "wedding" || body.kind === "anniversary";
    if (!body.kind || hosts.length < (needsTwo ? 2 : 1) || !body.date || !body.upiId?.trim()) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const couple = await createCouple({ ...(body as CoupleInput), hosts });
    return NextResponse.json({ slug: couple.slug }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
