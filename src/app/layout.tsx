import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Next } from "next/font/google";
import { Suspense } from "react";
import { GuestImport } from "@/components/site/guest-import";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { siteUrl } from "@/lib/supabase/env";
import "./globals.css";

const bodyFont = Atkinson_Hyperlegible_Next({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});
const displayFont = Archivo({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Claude Code Academy — Quiz Verdadeiro ou Falso",
    template: "%s · Claude Code Academy",
  },
  description:
    "Aprenda Claude Code em 4 trilhas progressivas de Verdadeiro ou Falso, com explicação e fonte oficial em cada resposta.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Claude Code Academy",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b3b33" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Pular para o conteúdo
        </a>
        <SiteHeader />
        <main
          id="conteudo"
          className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12"
        >
          {children}
        </main>
        <SiteFooter />
        <Suspense fallback={null}>
          <GuestImport />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
