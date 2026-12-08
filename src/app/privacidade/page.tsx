import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacidade" };

export default function PrivacidadePage() {
  return (
    <article className="max-w-none space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Privacidade</h1>
      <p>
        Este é um projeto educacional independente, não afiliado à Anthropic.
        Coletamos o mínimo necessário para o quiz funcionar, em conformidade com
        a LGPD.
      </p>
      <h2 className="text-lg font-semibold">O que coletamos</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>
          <strong>Convidados:</strong> nada no servidor. Progresso e resultados
          ficam no armazenamento local do seu navegador.
        </li>
        <li>
          <strong>Com conta:</strong> seu e-mail (para o login por link mágico),
          o apelido que você escolher e suas tentativas e respostas no quiz.
        </li>
        <li>
          <strong>Métricas de uso:</strong> eventos anônimos (ex.: rodada
          iniciada, pergunta respondida), sem dados pessoais, para melhorar as
          perguntas.
        </li>
      </ul>
      <h2 className="text-lg font-semibold">Ranking</h2>
      <p>
        Você só aparece no ranking se ativar essa opção no seu perfil, e apenas
        pelo apelido. Seu e-mail nunca é exibido.
      </p>
      <h2 className="text-lg font-semibold">Seus direitos</h2>
      <p>
        Você pode excluir sua conta a qualquer momento na página de perfil. Isso
        apaga imediatamente seu e-mail, apelido, tentativas e progresso.
      </p>
    </article>
  );
}
