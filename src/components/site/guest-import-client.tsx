"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { importGuestUnlocks } from "@/actions/profile";
import {
  guestUnlockedTracks,
  markGuestImported,
  readGuestState,
} from "@/lib/guest/storage";

export function GuestImportClient() {
  const router = useRouter();
  useEffect(() => {
    const state = readGuestState();
    if (state.importedAt) return;
    const unlocked = [...guestUnlockedTracks()];
    importGuestUnlocks(unlocked).then((res) => {
      if (res.ok) {
        markGuestImported();
        if (unlocked.length > 1) router.refresh();
      }
    });
  }, [router]);
  return null;
}
