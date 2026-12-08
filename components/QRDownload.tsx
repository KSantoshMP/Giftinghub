"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { formatDateLong } from "@/lib/upi";

/**
 * Downloads for the physical invitation card:
 *  1. "Download QR image"  — a high-resolution PNG of just the QR code.
 *  2. "Download print card" — a full card PNG (names, date, QR) ready to
 *     hand to a card printer.
 *
 * Every invitation has its own link (…/i/<slug>), so every QR is unique.
 * Guests scan the QR with any phone camera and the invitation opens.
 */

/* Brand colors, same as the marigold theme */
const MAROON = "#6d1a36";
const MAROON_DEEP = "#4d0f26";
const GOLD = "#c9a227";
const CREAM = "#fff8ee";
const INK = "#3a2233";
const INK_SOFT = "#8a6a75";

const SERIF = "Georgia, 'Times New Roman', serif";

export interface QRCardInfo {
  url: string; // invitation link the QR opens, e.g. https://…/i/aarav-priya
  slug: string; // used in the file name
  title: string; // e.g. "Wedding Invitation"
  names: string; // e.g. "Aarav & Priya"
  dateIso: string; // main date, "YYYY-MM-DD"
  city?: string;
}

/** Render the QR for `text` onto a fresh square canvas at `width` px. */
async function makeQr(text: string, width: number): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, text, {
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: MAROON_DEEP, light: "#ffffff" },
  });
  return canvas;
}

/** Save a canvas as a PNG file download. */
function savePng(canvas: HTMLCanvasElement, filename: string) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Shrink the font size until the text fits maxWidth. Returns the size. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  weight: number,
  startPx: number
): number {
  let size = startPx;
  ctx.font = `${weight} ${size}px ${SERIF}`;
  while (size > 24 && ctx.measureText(text).width > maxWidth) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${SERIF}`;
  }
  return size;
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${SERIF}`;
}

/**
 * Compose the full print card: cream background, gold double border,
 * occasion title, names, date and city, the QR code, and a scan hint.
 * Drawn at 2x (2160 x 2880) so it stays sharp when printed.
 */
async function buildCard(info: QRCardInfo): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1440;
  const S = 2; // 2x resolution for print
  const canvas = document.createElement("canvas");
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  ctx.scale(S, S);

  // background + double border
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = MAROON;
  ctx.lineWidth = 6;
  roundedRect(ctx, 42, 42, W - 84, H - 84, 28);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundedRect(ctx, 60, 60, W - 120, H - 120, 20);
  ctx.stroke();

  // small mandala dot ornament at the top
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(W / 2, 132, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(W / 2, 132, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = MAROON;
  ctx.beginPath();
  ctx.arc(W / 2, 132, 7, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-84, 84]) {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(W / 2 + dx, 132, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // occasion title, letter-spaced
  const title = info.title.toUpperCase();
  try {
    (ctx as unknown as { letterSpacing?: string }).letterSpacing = "6px";
  } catch {
    /* older browsers: no letter spacing */
  }
  const titleSize = fitFont(ctx, title, 860, 700, 38);
  setFont(ctx, 700, titleSize);
  ctx.fillStyle = MAROON_DEEP;
  ctx.fillText(title, W / 2, 238);
  try {
    (ctx as unknown as { letterSpacing?: string }).letterSpacing = "0px";
  } catch {
    /* ignore */
  }

  // names
  const namesSize = fitFont(ctx, info.names, 900, 700, 88);
  setFont(ctx, 700, namesSize);
  ctx.fillStyle = MAROON;
  ctx.fillText(info.names, W / 2, 330);

  // gold divider with a diamond in the middle
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, 402);
  ctx.lineTo(W / 2 - 24, 402);
  ctx.moveTo(W / 2 + 24, 402);
  ctx.lineTo(W / 2 + 150, 402);
  ctx.stroke();
  ctx.save();
  ctx.translate(W / 2, 402);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();

  // date + city
  setFont(ctx, 400, 36);
  ctx.fillStyle = INK;
  ctx.fillText(formatDateLong(info.dateIso), W / 2, 462);
  if (info.city?.trim()) {
    setFont(ctx, 400, 30);
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(info.city.trim(), W / 2, 508);
  }

  // QR panel
  const panel = 660;
  const px = (W - panel) / 2;
  const py = 560;
  ctx.fillStyle = "#ffffff";
  roundedRect(ctx, px, py, panel, panel, 24);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundedRect(ctx, px, py, panel, panel, 24);
  ctx.stroke();
  const qr = await makeQr(info.url, 612 * S);
  ctx.drawImage(qr, px + 24, py + 24, panel - 48, panel - 48);

  // scan hint + link
  setFont(ctx, 700, 34);
  ctx.fillStyle = MAROON_DEEP;
  ctx.fillText("Scan to open the invitation", W / 2, 1284);
  const urlSize = fitFont(ctx, info.url, 860, 400, 26);
  setFont(ctx, 400, urlSize);
  ctx.fillStyle = INK_SOFT;
  ctx.fillText(info.url, W / 2, 1332);

  return canvas;
}

export function QRDownloadButtons({
  info,
  showCopy = false,
}: {
  info: QRCardInfo;
  showCopy?: boolean;
}) {
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  async function downloadQr() {
    try {
      const canvas = await makeQr(info.url, 1024);
      savePng(canvas, `shagun-qr-${info.slug}.png`);
      setErr("");
    } catch {
      setErr("Could not create the QR image on this device.");
    }
  }

  async function downloadCard() {
    try {
      const canvas = await buildCard(info);
      savePng(canvas, `shagun-card-${info.slug}.png`);
      setErr("");
    } catch {
      setErr("Could not create the card image on this device.");
    }
  }

  function copyLink() {
    navigator.clipboard
      ?.writeText(info.url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setErr("Could not copy the link."));
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={downloadQr}
          className="rounded-full border-2 border-maroon/40 bg-white px-6 py-2.5 text-sm font-bold text-maroon shadow-sm transition hover:border-maroon hover:bg-maroon/5"
        >
          Download QR image
        </button>
        <button
          type="button"
          onClick={downloadCard}
          className="rounded-full bg-maroon px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-maroon/25 transition hover:bg-maroon-deep"
        >
          Download print card
        </button>
        {showCopy && (
          <button
            type="button"
            onClick={copyLink}
            className="rounded-full border-2 border-maroon/40 bg-white px-6 py-2.5 text-sm font-bold text-maroon shadow-sm transition hover:border-maroon hover:bg-maroon/5"
          >
            {copied ? "Link copied!" : "Copy link"}
          </button>
        )}
      </div>
      {err && (
        <p role="alert" className="mt-3 text-center text-xs font-bold text-red-600">
          {err}
        </p>
      )}
    </div>
  );
}
