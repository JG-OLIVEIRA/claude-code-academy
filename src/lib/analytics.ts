"use client";

import { track as vercelTrack } from "@vercel/analytics";

// Product events (prd.md §6). Never include PII.
type Events = {
  quiz_started: { track: string; guest: boolean };
  question_answered: { track: string; questionId: string; correct: boolean };
  quiz_completed: { track: string; score: number; guest: boolean };
  track_unlocked: { track: string };
  signup_cta_clicked: { from: string };
  login_completed: Record<string, never>;
  review_opened: Record<string, never>;
  ranking_opt_in: Record<string, never>;
};

export function trackEvent<E extends keyof Events>(event: E, props: Events[E]) {
  try {
    vercelTrack(event, props);
  } catch {
    // Analytics must never break the app.
  }
}
