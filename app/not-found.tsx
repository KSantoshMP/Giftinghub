import Link from "next/link";
import { Diya, Mandala } from "@/components/ornaments";

export default function NotFound() {
  return (
    <div className="paper-texture min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <Mandala className="mx-auto w-28 h-28 text-maroon opacity-30" />
        <h1 className="mt-6 font-display text-4xl text-maroon">This link seems lost</h1>
        <p className="mt-3 text-ink-soft">
          The invitation you are looking for doesn&apos;t exist or was removed.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-maroon px-7 py-3 font-bold text-cream shadow-lg hover:bg-maroon-deep transition"
          >
            Go home
          </Link>
          <Link
            href="/create"
            className="rounded-full border-2 border-maroon/30 px-7 py-3 font-bold text-maroon hover:bg-maroon/5 transition"
          >
            Create an invitation
          </Link>
        </div>
        <Diya className="mx-auto mt-10 w-8 h-8 text-marigold opacity-60" />
      </div>
    </div>
  );
}
