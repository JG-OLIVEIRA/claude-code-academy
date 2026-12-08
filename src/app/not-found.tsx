import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-muted-foreground">
        Essa afirmação é… verdadeira: esta página não existe.
      </p>
      <Link href="/trilhas" className={buttonVariants()}>
        Ver trilhas
      </Link>
    </div>
  );
}
