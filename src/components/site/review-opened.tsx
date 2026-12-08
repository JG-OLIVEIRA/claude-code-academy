"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function ReviewOpened() {
  useEffect(() => trackEvent("review_opened", {}), []);
  return null;
}
