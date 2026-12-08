"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

export function QRImage({
  text,
  size = 220,
  className = "",
  dark = "#4d0f26",
  light = "#ffffff",
}: {
  text: string;
  size?: number;
  className?: string;
  dark?: string;
  light?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (!ref.current || !text) return;
    QRCode.toCanvas(ref.current, text, {
      width: size,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark, light },
    }).catch(() => setErr(true));
  }, [text, size, dark, light]);

  if (err) {
    return (
      <p className="text-xs text-center opacity-70">
        QR could not be generated on this device.
      </p>
    );
  }
  return <canvas ref={ref} className={className} />;
}
