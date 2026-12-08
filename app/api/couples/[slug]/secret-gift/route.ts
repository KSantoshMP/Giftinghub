import { NextResponse } from "next/server";
import { addSecretGift, deleteSecretGift, getSecretGifts } from "@/lib/store";

/**
 * Guests-only Secret Gift Board endpoint.
 * The couple dashboard never calls this; couple page data never includes it.
 *
 * Identity model (zero-login):
 * - "me" is an invisible per-device token kept in the guest's localStorage.
 * - The server uses it to mark which note is the requester's (isMine) and to
 *   authorise deletes. guestId values are NEVER sent back to any client.
 */

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const me = new URL(req.url).searchParams.get("me") ?? undefined;
  const gifts = await getSecretGifts(slug, me || undefined);
  return NextResponse.json({ gifts });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as {
      guestName: string;
      description: string;
      approxValue?: number;
      guestId?: string;
    };
    if (!body.guestName?.trim() || !body.description?.trim()) {
      return NextResponse.json(
        { error: "Your name and what you are gifting are required" },
        { status: 400 }
      );
    }
    if (body.guestId && body.guestId.length > 100) {
      return NextResponse.json({ error: "Invalid guest id" }, { status: 400 });
    }
    const gifts = await addSecretGift(
      slug,
      body.guestName,
      body.description,
      body.approxValue,
      body.guestId?.trim() || undefined
    );
    if (!gifts) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ gifts });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const body = (await req.json()) as {
      id: string;
      guestId?: string;
      guestName?: string;
    };
    if (!body.id) {
      return NextResponse.json({ error: "Note id is required" }, { status: 400 });
    }
    if (!body.guestId?.trim() && !body.guestName?.trim()) {
      return NextResponse.json(
        { error: "Your name is required" },
        { status: 400 }
      );
    }
    const result = await deleteSecretGift(slug, body.id, {
      guestId: body.guestId?.trim() || undefined,
      guestName: body.guestName,
    });
    if (!result) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (result.forbidden) {
      return NextResponse.json(
        { error: "You can only remove your own note" },
        { status: 403 }
      );
    }
    return NextResponse.json({ gifts: result.gifts });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
