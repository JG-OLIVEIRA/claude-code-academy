# 🎓 Claude Code Academy

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

Quiz de **Verdadeiro ou Falso** que ensina o Claude Code em **4 trilhas progressivas**, do iniciante (visão de negócios) ao especialista (automação e arquitetura de agentes). Depois de cada resposta, o quiz mostra se você acertou, explica o porquê e traz um link para a documentação oficial.

Dá para jogar como convidado ou entrar por **magic link** para salvar o progresso, revisar os erros e aparecer no **ranking global**.

> Projeto independente, não afiliado à Anthropic.

## Funcionalidades

- **4 trilhas com desbloqueio:** a trilha 1 já vem liberada e cada trilha seguinte abre com nota **≥ 7/10** na anterior.
- **Rodadas de 10 perguntas** sorteadas da trilha, sem repetição. Para quem está logado, o sorteio prioriza as perguntas ainda não vistas e depois as que você errou.
- **Feedback imediato** com ✓/✗, explicação, fonte e link para o conceito no glossário.
- **Glossário** (`/conceitos`) com os conceitos usados nas perguntas.
- **Modo convidado:** o progresso fica no `localStorage`. No primeiro login, os desbloqueios são importados.
- **Conta (magic link):** histórico de tentativas, revisão dos erros e perfil com apelido.
- **Ranking global (opcional):** soma das melhores notas de cada trilha (máx. 40). Só aparece quem escolhe participar, e somente pelo apelido.
- **Acessível:** dá para responder pelo teclado, o feedback é anunciado por `aria-live` e não depende só de cor. Tema claro/escuro segue o sistema.

### Trilhas

| # | Trilha | Temas |
|---|---|---|
| 1 | **Iniciante**: o que é e para que serve | Agentes, onde o Claude Code roda, LLMs e tokens, planos e custo, segurança, mitos |
| 2 | **Intermediário**: uso no dia a dia | Janela de contexto, `CLAUDE.md` e memória, permissões e plan mode, slash commands, checkpoints |
| 3 | **Avançado**: estendendo o Claude Code | Subagentes, MCP, skills, hooks, plugins e `settings.json` |
| 4 | **Especialista**: automação e arquitetura | Headless e CI, Agent SDK, worktrees, prompt caching, segurança em escala |

### Controles

| Tecla | Ação |
| --- | --- |
| `V` ou `←` | Verdadeiro |
| `F` ou `→` | Falso |
| `Enter` | Próxima pergunta |

## Tecnologias

| Tecnologia | Uso |
|---|---|
| **Next.js 16 (App Router) · React 19 · TypeScript** | Aplicação e Server Actions |
| **Tailwind CSS · shadcn/ui (Base UI) · lucide-react** | Interface |
| **Zod** | Validação do conteúdo das perguntas |
| **Supabase** (Postgres, Auth, RLS) | Banco de dados, login por magic link e ranking |
| **Vitest · Playwright** | Testes unitários e end-to-end |
| **Vercel** | Deploy |

## Como rodar

Requer Node.js 20+ e [pnpm](https://pnpm.io/).

1. Instale as dependências:
   ```bash
   pnpm install
   ```
2. Configure as variáveis de ambiente:
   ```bash
   cp .env.example .env.local
   # preencha GUEST_ATTEMPT_SECRET (ex.: openssl rand -hex 32)
   ```
3. Inicie o app:
   ```bash
   pnpm dev
   ```

O app abre em http://localhost:3000.

### Supabase (opcional)

Sem as variáveis `NEXT_PUBLIC_SUPABASE_*`, o app roda só no modo convidado e as telas de login, histórico, revisão e ranking aparecem como "indisponível". Para ativá-las:

1. Crie um projeto no [Supabase](https://supabase.com/).
2. Aplique as migrations de `supabase/migrations/` em ordem.
3. Preencha o `.env.local`:

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | Chave secreta (`sb_secret_…`), usada **só no servidor** |
| `GUEST_ATTEMPT_SECRET` | Segredo HMAC dos tokens das rodadas de convidado |
| `NEXT_PUBLIC_SITE_URL` | URL base para o redirecionamento do magic link (ex.: `http://localhost:3000`) |

## Comandos

| Comando | Descrição |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` · `pnpm start` | Build e servidor de produção |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Gera os tipos de rota e roda `tsc --noEmit` |
| `pnpm test` | Testes unitários (Vitest) |
| `pnpm test:e2e` | Testes end-to-end (Playwright, na porta 3100) |
| `pnpm validate:content` | Valida as perguntas em `content/` |

Antes do primeiro `pnpm test:e2e`, instale o navegador com `pnpm exec playwright install chromium`. Os testes que precisam de um projeto Supabase real só rodam com `E2E_SUPABASE=1`.

## Segurança: a resposta nunca chega antes da escolha

O princípio central do projeto é que **o navegador não recebe a resposta certa antes de o usuário responder**:

- As perguntas ficam em JSON no servidor e o cliente recebe só o `id` e a afirmação.
- A correção acontece em Server Actions (`startAttempt` → `submitAnswer` → `finishAttempt`), que só devolvem a resposta, a explicação e a fonte depois da escolha.
- Rodadas de usuários logados são gravadas apenas pelo servidor. O RLS dá aos usuários somente leitura das próprias tentativas.
- Rodadas de convidado não criam registro no banco: o estado viaja num token assinado com HMAC e as notas de convidado não entram no ranking.
- O ranking expõe só posição, apelido e pontuação, nunca e-mail ou id de usuário.

Um teste e2e garante que a resposta não aparece no cliente antes da escolha.

## Conteúdo

São 80 perguntas, 20 por trilha, em `content/questions/<trilha>.json`. Cada pergunta traz uma única afirmação de até 200 caracteres, uma explicação curta, o link da fonte na [documentação oficial](https://code.claude.com/docs) e a data da última verificação. Perguntas nunca são apagadas, só desativadas (`active: false`).

Depois de editar qualquer arquivo em `content/`, rode `pnpm validate:content`.

## Estrutura do projeto

```text
claude-code-academy/
├── content/questions/      # Perguntas de cada trilha (JSON)
├── scripts/                # Validação do conteúdo
├── src/
│   ├── actions/            # Server Actions do quiz
│   ├── app/                # Rotas (trilhas, quiz, resultado, ranking, conceitos...)
│   ├── components/         # Componentes de UI, do site e do quiz
│   ├── hooks/              # Estado do convidado no cliente
│   ├── lib/
│   │   ├── content/        # Schema, carregamento das perguntas e glossário
│   │   ├── quiz/           # Sorteio, pontuação, desbloqueio e token de convidado
│   │   ├── guest/          # Progresso do convidado no localStorage
│   │   └── supabase/       # Clientes do Supabase
│   └── proxy.ts            # Renova a sessão e protege as rotas de usuário logado
├── supabase/migrations/    # Schema do banco, RLS e funções do ranking
├── tests/
│   ├── unit/               # Vitest
│   └── e2e/                # Playwright
└── prd.md                  # Especificação do produto
```

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
