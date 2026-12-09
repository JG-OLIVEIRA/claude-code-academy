import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-sheet text-sm text-muted-foreground">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-6">
        <p className="mr-auto">
          Projeto independente, não afiliado à Anthropic. Claude e Claude Code
          são marcas da Anthropic.
        </p>
        <Link href="/privacidade" className="hover:underline">
          Privacidade
        </Link>
        <a
          href="https://code.claude.com/docs"
          className="hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Documentação oficial
        </a>
      </div>
    </footer>
  );
}
