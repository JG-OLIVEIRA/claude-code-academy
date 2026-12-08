import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "./user-nav";

export function SiteHeader() {
  return (
    <header className="border-b">
      <nav
        aria-label="Principal"
        className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm"
      >
        <Link
          href="/"
          className="mr-auto flex items-center gap-2 font-semibold"
        >
          <GraduationCap className="size-5 text-primary" aria-hidden />
          Claude Code Academy
        </Link>
        <Link href="/trilhas" className="hover:underline">
          Trilhas
        </Link>
        <Link href="/conceitos" className="hover:underline">
          Conceitos
        </Link>
        <Link href="/ranking" className="hover:underline">
          Ranking
        </Link>
        <Suspense fallback={<span className="w-12" aria-hidden />}>
          <UserNav />
        </Suspense>
      </nav>
    </header>
  );
}
