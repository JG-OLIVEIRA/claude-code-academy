"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { TrackSlugSchema } from "@/lib/content/schema";
import { NicknameSchema } from "@/lib/nickname";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ProfileFormState = {
  ok: boolean;
  message?: string;
  fieldError?: string;
};

export async function updateProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await getCurrentUser();
  if (!user)
    return { ok: false, message: "Sua sessão expirou. Entre novamente." };

  const nickname = NicknameSchema.safeParse(formData.get("nickname") ?? "");
  if (!nickname.success) {
    return { ok: false, fieldError: nickname.error.issues[0]?.message };
  }
  const showInRanking = formData.get("showInRanking") === "on";

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Serviço indisponível." };

  // RLS + column grants: the user can only update nickname/show_in_ranking of their own row.
  const { error } = await supabase
    .from("profiles")
    .update({ nickname: nickname.data, show_in_ranking: showInRanking })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505")
      return { ok: false, fieldError: "Esse apelido já está em uso." };
    console.error("[profile:update]", error);
    return { ok: false, message: "Não foi possível salvar. Tente novamente." };
  }
  revalidatePath("/perfil");
  revalidatePath("/ranking");
  return { ok: true, message: "Perfil salvo." };
}

/** Runs once after the first login: imports guest unlocks only (never scores). */
export async function importGuestUnlocks(
  tracksInput: string[],
): Promise<{ ok: boolean }> {
  const tracks = z.array(TrackSlugSchema).max(4).safeParse(tracksInput);
  const user = await getCurrentUser();
  if (!tracks.success || !user) return { ok: false };

  try {
    const admin = createSupabaseAdminClient();
    const { data: profile, error } = await admin
      .from("profiles")
      .select("guest_unlocks_imported_at")
      .eq("id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (profile?.guest_unlocks_imported_at) return { ok: true };

    const unique = [...new Set(tracks.data)];
    if (unique.length > 0) {
      const { error: upsertError } = await admin.from("track_progress").upsert(
        unique.map((track) => ({ user_id: user.id, track, unlocked: true })),
        { onConflict: "user_id,track" },
      );
      if (upsertError) throw upsertError;
    }
    const { error: markError } = await admin.from("profiles").upsert({
      id: user.id,
      guest_unlocks_imported_at: new Date().toISOString(),
    });
    if (markError) throw markError;
    revalidatePath("/trilhas");
    return { ok: true };
  } catch (error) {
    console.error("[profile:importGuestUnlocks]", error);
    return { ok: false };
  }
}

/** LGPD: deletes the auth user; every table cascades from auth.users. */
export async function deleteAccount(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  if (formData.get("confirm") !== "EXCLUIR") {
    return { ok: false, fieldError: "Digite EXCLUIR para confirmar." };
  }
  const user = await getCurrentUser();
  if (!user)
    return { ok: false, message: "Sua sessão expirou. Entre novamente." };

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
  } catch (error) {
    console.error("[profile:deleteAccount]", error);
    return {
      ok: false,
      message: "Não foi possível excluir a conta. Tente novamente.",
    };
  }
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/?conta=excluida");
}
