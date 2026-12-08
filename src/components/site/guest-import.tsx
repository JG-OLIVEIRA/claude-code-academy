import { getCurrentUser } from "@/lib/auth";
import { GuestImportClient } from "./guest-import-client";

/** After the first login, imports guest unlocks from localStorage once. */
export async function GuestImport() {
  const user = await getCurrentUser();
  return user ? <GuestImportClient /> : null;
}
