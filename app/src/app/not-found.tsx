"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default function Custom404() {
  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center bg-[#09090b] px-4 text-center text-white">
      <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
        404 · Page Not Found
      </span>
      <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        The page you&apos;re looking for may have moved or doesn&apos;t exist.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8]">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/signin"
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800">
          Sign In
        </Link>
      </div>
    </section>
  );
}
