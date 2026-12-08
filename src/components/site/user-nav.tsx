import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function UserNav() {
  if (!isSupabaseConfigured()) return null;
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/login" className="font-medium text-primary hover:underline">
        Entrar
      </Link>
    );
  }
  return (
    <>
      <Link href="/revisao" className="hover:underline">
        Revisão
      </Link>
      <Link href="/historico" className="hover:underline">
        Histórico
      </Link>
      <Link href="/perfil" className="font-medium text-primary hover:underline">
        Perfil
      </Link>
    </>
  );
}
