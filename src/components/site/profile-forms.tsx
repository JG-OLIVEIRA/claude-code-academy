"use client";

import { Loader2 } from "lucide-react";
import { useActionState, useState } from "react";
import {
  deleteAccount,
  updateProfile,
  type ProfileFormState,
} from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/lib/analytics";

export function ProfileForm({
  nickname,
  showInRanking,
}: {
  nickname: string;
  showInRanking: boolean;
}) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(
    async (prev, formData) => {
      const res = await updateProfile(prev, formData);
      if (res.ok && !showInRanking && formData.get("showInRanking") === "on") {
        trackEvent("ranking_opt_in", {});
      }
      return res;
    },
    { ok: false },
  );
  const [optIn, setOptIn] = useState(showInRanking);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="nickname">Apelido</Label>
        <Input
          id="nickname"
          name="nickname"
          defaultValue={nickname}
          minLength={3}
          maxLength={20}
          required
          autoComplete="nickname"
          className="h-11"
          aria-invalid={state.fieldError ? true : undefined}
          aria-describedby="nickname-help"
        />
        <p
          id="nickname-help"
          className={
            state.fieldError
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {state.fieldError ??
            "De 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado."}
        </p>
      </div>

      <div className="flex items-start gap-3">
        <input
          id="showInRanking"
          name="showInRanking"
          type="checkbox"
          checked={optIn}
          onChange={(e) => setOptIn(e.target.checked)}
          className="mt-1 size-5 accent-primary"
        />
        <Label htmlFor="showInRanking" className="block font-normal">
          <span className="font-medium">Aparecer no ranking global</span>
          <span className="block text-sm text-muted-foreground">
            Mostra apenas seu apelido e sua pontuação.
          </span>
        </Label>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} className="h-11 px-4">
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Salvar
        </Button>
        <p role="status" className="text-sm">
          {state.message}
        </p>
      </div>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(
    deleteAccount,
    {
      ok: false,
    },
  );
  return (
    <form action={action} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="confirm">
          Digite <strong>EXCLUIR</strong> para confirmar
        </Label>
        <Input
          id="confirm"
          name="confirm"
          autoComplete="off"
          className="h-11 max-w-xs"
          aria-invalid={state.fieldError ? true : undefined}
          aria-describedby={
            state.fieldError || state.message ? "delete-error" : undefined
          }
        />
      </div>
      {(state.fieldError || state.message) && (
        <p id="delete-error" role="alert" className="text-sm text-destructive">
          {state.fieldError ?? state.message}
        </p>
      )}
      <Button
        type="submit"
        variant="destructive"
        disabled={pending}
        className="h-11 px-4"
      >
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        Excluir minha conta
      </Button>
    </form>
  );
}
