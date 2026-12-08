"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  guestSnapshot,
  readGuestState,
  subscribeGuestState,
  type GuestState,
} from "@/lib/guest/storage";

/**
 * Guest progress from localStorage. Returns null during SSR/hydration so the
 * server and first client render match.
 */
export function useGuestState(): GuestState | null {
  const raw = useSyncExternalStore(
    subscribeGuestState,
    guestSnapshot,
    () => undefined,
  );
  return useMemo(() => {
    if (raw === undefined) return null;
    return readGuestState({ getItem: () => raw, setItem: () => {} });
  }, [raw]);
}
