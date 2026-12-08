"use client";

import { Loader2, MailCheck } from "lucide-react";
import { useActionState } from "react";
import { sendMagicLink, type LoginFormState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({
  next,
  linkError,
}: {
  next: string | undefined;
  linkError: boolean;
}) {
  const [state, action, pending] = useActionState<LoginFormState, FormData>(
    sendMagicLink,
    {
      status: "idle",
    },
  );

  if (state.status === "sent") {
    return (
      <div
        role="status"
        className="flex gap-3 rounded-xl border-2 border-success bg-success/10 p-4"
      >
        <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p>
          Link enviado para <strong>{state.email}</strong>. Abra seu e-mail e
          clique no link para entrar. Ele expira em alguns minutos.
        </p>
      </div>
    );
  }

  const message =
    state.status === "error"
      ? state.message
      : linkError
        ? "O link expirou ou já foi usado. Peça um novo."
        : undefined;

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-11"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? "login-error" : undefined}
        />
      </div>
      {message && (
        <p id="login-error" role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        size="lg"
        className="h-11 w-full text-base"
      >
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        Enviar link de acesso
      </Button>
    </form>
  );
}
