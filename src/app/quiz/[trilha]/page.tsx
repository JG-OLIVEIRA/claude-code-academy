import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuizRunner } from "@/components/quiz/quiz-runner";
import { getCurrentUser } from "@/lib/auth";
import { TRACK_SLUGS, getTrack, isTrackSlug } from "@/lib/content/tracks";

export function generateStaticParams() {
  return TRACK_SLUGS.map((trilha) => ({ trilha }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quiz/[trilha]">): Promise<Metadata> {
  const { trilha } = await params;
  if (!isTrackSlug(trilha)) return {};
  const track = getTrack(trilha);
  return {
    title: `Trilha ${track.title}`,
    description: `${track.tagline}: 10 afirmações de Verdadeiro ou Falso.`,
  };
}

export default async function QuizPage({
  params,
}: PageProps<"/quiz/[trilha]">) {
  const { trilha } = await params;
  if (!isTrackSlug(trilha)) notFound();
  const track = getTrack(trilha);
  return (
    <Suspense fallback={<QuizRunner track={track} isLoggedIn={null} />}>
      <QuizWithUser track={track} />
    </Suspense>
  );
}

async function QuizWithUser({ track }: { track: ReturnType<typeof getTrack> }) {
  const user = await getCurrentUser();
  return <QuizRunner track={track} isLoggedIn={user !== null} />;
}
