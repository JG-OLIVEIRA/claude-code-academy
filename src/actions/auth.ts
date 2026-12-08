"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { safeNextPath } from "@/lib/safe-path";
import { siteUrl } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type LoginFormState = {
  status: "idle" | "sent" | "error";
  message?: string;
  email?: string;
};

export async function sendMagicLink(
  _prev: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const email = z.email().safeParse(
    String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
  );
  if (!email.success)
    return { status: "error", message: "Informe um e-mail válido." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (
    !rateLimit(`magic:ip:${ip}`, 5, 10 * 60_000) ||
    !rateLimit(`magic:email:${email.data}`, 3, 10 * 60_000)
  ) {
    return {
      status: "error",
      message: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase)
    return { status: "error", message: "Login indisponível neste ambiente." };

  const next = safeNextPath(formData.get("next"));
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
      shouldCreateUser: true,
    },
  });
  if (error) {
    console.error("[auth:sendMagicLink]", error.message);
    return {
      status: "error",
      message: "Não foi possível enviar o link. Tente novamente.",
    };
  }
  return { status: "sent", email: email.data };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/");
}
