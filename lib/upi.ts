/** Build a standard UPI intent URI (works with GPay, PhonePe, Paytm, etc.) */
export function buildUpiUri(
  upiId: string,
  payeeName: string,
  amount?: number,
  note?: string
): string {
  const pa = encodeURIComponent(upiId.trim());
  const pn = encodeURIComponent(payeeName.trim().slice(0, 40));
  let uri = `upi://pay?pa=${pa}&pn=${pn}`;
  if (amount && amount > 0) {
    uri += `&am=${Math.round(amount)}&cu=INR`;
  }
  if (note && note.trim()) {
    uri += `&tn=${encodeURIComponent(note.trim().slice(0, 45))}`;
  }
  return uri;
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inr.format(amount);
}

export function formatDateLong(d: string): string {
  try {
    return new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

export function formatDateTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return iso;
  }
}

/** Google Calendar "add event" link for a wedding event */
export function calendarLink(opts: {
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // "7:30 PM"
  venue?: string;
  city?: string;
}): string {
  try {
    const timeMatch = opts.time?.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let h = 19;
    let m = 0;
    if (timeMatch) {
      h = parseInt(timeMatch[1], 10) % 12;
      if (timeMatch[3].toUpperCase() === "PM") h += 12;
      m = parseInt(timeMatch[2], 10);
    }
    const start = new Date(`${opts.date}T00:00:00`);
    start.setHours(h, m, 0, 0);
    const end = new Date(start.getTime() + 3 * 3600 * 1000);
    const fmt = (d: Date) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
        d.getDate()
      ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(
        d.getMinutes()
      ).padStart(2, "0")}00`;
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: opts.title,
      dates: `${fmt(start)}/${fmt(end)}`,
    });
    if (opts.venue) p.set("location", `${opts.venue}${opts.city ? `, ${opts.city}` : ""}`);
    return `https://calendar.google.com/calendar/render?${p.toString()}`;
  } catch {
    return "#";
  }
}

export function mapsLink(venue: string, city: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${venue} ${city}`
  )}`;
}

export function goalTotal(goal: { contributions: { amount: number }[] }): number {
  return goal.contributions.reduce((s, c) => s + c.amount, 0);
}
