import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "./user-nav";

export function SiteHeader() {
  return (
    <header className="border-b-2 border-ink">
      <nav
        aria-label="Principal"
        className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-[0.95rem]"
      >
        <Link
          href="/"
          className="flex w-full items-center gap-2.5 font-display font-bold [font-variation-settings:'wdth'_112] sm:mr-auto sm:w-auto"
        >
          <span className="bubble text-base" data-mark="pencil" aria-hidden />
          Claude Code Academy
        </Link>
        <Link href="/trilhas" className="underline-offset-4 hover:underline">
          Trilhas
        </Link>
        <Link href="/conceitos" className="underline-offset-4 hover:underline">
          Conceitos
        </Link>
        <Link href="/ranking" className="underline-offset-4 hover:underline">
          Ranking
        </Link>
        <Suspense fallback={<span className="w-12" aria-hidden />}>
          <UserNav />
        </Suspense>
      </nav>
    </header>
  );
}
