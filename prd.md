# PRD — Claude Code Academy: Quiz Verdadeiro ou Falso

> **Status:** v1.0 (pronto para implementação) · **Data:** 2026-12-08
> **Consumidor deste documento:** Claude Code (implementação) e humanos (revisão de produto/conteúdo).
> **Idioma do produto:** Português (pt-BR). Nomes de recursos técnicos (ex.: `CLAUDE.md`, hooks, MCP) permanecem em inglês.

---

## 0. Resumo executivo

Um quiz web de **Verdadeiro ou Falso** que ensina Claude Code em **4 trilhas progressivas** — do iniciante (visão de negócios) ao especialista (automação e arquitetura de agentes). Cada resposta mostra imediatamente **se acertou, por quê, e um link para a documentação oficial**. O usuário pode jogar como convidado ou entrar por **magic link** para salvar progresso, revisar erros e aparecer (opcionalmente) num **ranking global**.

**Decisões tomadas no brainstorm**

| Tema | Decisão |
|---|---|
| Objetivo | Educar e engajar (aprendizado > avaliação) |
| Progressão | Trilhas por nível, com desbloqueio |
| Idioma | Somente pt-BR |
| Volume | ~80 perguntas no banco (20 por trilha), 10 sorteadas por rodada |
| Gamificação MVP | Explicação após cada resposta (sem timer, sem streak) |
| Conta | Login + banco; modo convidado também permitido |
| Login destrava | Histórico/progresso, revisão de erros, ranking global (opt-in) |
| Provedor de login | E-mail magic link (somente) |
| Stack | Next.js (App Router) + TypeScript + Tailwind + shadcn/ui |
| Banco/Auth | Supabase (Postgres + Auth + RLS) |
| Conteúdo | Arquivos JSON versionados no repo, validados por schema (Zod) |
| Deploy | Vercel |

---

## 1. Contexto de negócio

### 1.1 Problema
Claude Code evolui rápido e é usado por perfis muito diferentes: gestores avaliando adoção, desenvolvedores no dia a dia e engenheiros montando automações. Documentação é extensa; falta uma forma **leve, rápida e progressiva** de descobrir o que se sabe e o que não se sabe — e aprender no próprio ato de errar.

### 1.2 Proposta de valor
- **5 minutos por rodada**, 10 afirmações, feedback imediato.
- **Aprende-se errando:** toda pergunta tem explicação curta + fonte oficial.
- **Trilha clara de evolução:** Iniciante → Intermediário → Avançado → Especialista.
- **Revisão de erros** transforma o quiz em material de estudo personalizado.

### 1.3 Personas

| Persona | Perfil | O que busca | Trilha de entrada |
|---|---|---|---|
| **Ana, gestora/negócios** | PM, líder, decisora de compra | Entender o que é, o que faz, custos, riscos e casos de uso | Iniciante |
| **Bruno, dev iniciante em IA** | Desenvolvedor que começou a usar Claude Code | Usar bem no dia a dia: permissões, CLAUDE.md, plan mode, contexto | Intermediário |
| **Carla, dev avançada** | Já usa diariamente | Extensibilidade: MCP, skills, hooks, subagentes, plugins | Avançado |
| **Diego, engenheiro de plataforma** | Automatiza fluxos de time | Headless, CI, Agent SDK, worktrees, segurança | Especialista |

### 1.4 Objetivos e métricas de sucesso (90 dias pós-lançamento)

| Objetivo | Métrica | Meta |
|---|---|---|
| Engajamento | % de rodadas iniciadas que são concluídas | ≥ 70% |
| Aprendizado | % de usuários que rejogam uma trilha e melhoram a nota | ≥ 30% dos que rejogam |
| Progressão | % de usuários logados que desbloqueiam a trilha 2 | ≥ 50% |
| Conversão | % de convidados que criam conta após 1ª rodada | ≥ 15% |
| Qualidade do conteúdo | Perguntas com taxa de acerto < 20% ou > 95% (sinal de ambiguidade/trivialidade) | revisadas mensalmente |

### 1.5 Escopo

**Dentro do MVP**
- 4 trilhas × 20 perguntas, rodadas de 10 sorteadas.
- Feedback por pergunta (certo/errado + explicação + link da fonte).
- Tela de resultado com nota, nível e resumo dos erros.
- Desbloqueio de trilhas (≥ 7/10 libera a próxima).
- Modo convidado (progresso em `localStorage`).
- Login por magic link (Supabase Auth).
- Histórico de tentativas, revisão de erros, ranking global opt-in com apelido.
- Página "Conceitos" (glossário) linkada nas explicações.

**Fora do MVP (backlog)**
- Timer, streak, badges, compartilhamento social com imagem OG dinâmica.
- Login com GitHub/Google.
- Painel administrativo de conteúdo (conteúdo é editado via PR).
- Inglês / i18n.
- Modo "por tema" e modo adaptativo.
- Certificado em PDF.

---

## 2. Conteúdo: o que o quiz ensina

Esta seção é a **base de conhecimento** do produto. Ela orienta (a) a escrita das perguntas, (b) a página de glossário "Conceitos" e (c) as explicações.

> ⚠️ **Regra de ouro do conteúdo:** Claude Code muda com frequência. Toda pergunta deve ser verificada contra a documentação oficial (https://code.claude.com/docs) e registrar `verifiedAt`. Na dúvida sobre um fato, **não crie a pergunta**.

### 2.1 Glossário de conceitos (base da página "Conceitos")

| Conceito | Explicação para o usuário |
|---|---|
| **LLM (modelo de linguagem)** | Modelo de IA treinado para prever e gerar texto. Claude é a família de modelos da Anthropic (ex.: Opus, Sonnet, Haiku — variam em capacidade, velocidade e custo). |
| **Token** | Unidade em que o modelo lê e escreve texto — um pedaço de palavra, não uma palavra inteira. Custos e limites de contexto são medidos em tokens. |
| **Janela de contexto** | Tudo que o modelo "enxerga" de uma vez: instruções do sistema, `CLAUDE.md`, histórico da conversa, conteúdo dos arquivos lidos, saídas de comandos. Tem tamanho limitado. |
| **Gestão de contexto** | Práticas para manter o contexto útil: `/clear` para começar do zero entre tarefas não relacionadas, `/compact` para resumir a conversa, subagentes para isolar buscas pesadas, `CLAUDE.md` enxuto. Contexto cheio de ruído piora as respostas. |
| **Agente** | Um sistema em que o modelo não só responde, mas **age**: decide quais ferramentas usar, observa o resultado e repete até concluir a tarefa. Claude Code é um agente de programação. |
| **Loop agêntico** | Ciclo *pensar → usar ferramenta → observar resultado → decidir próximo passo*, repetido até o objetivo ser atingido ou o usuário intervir. |
| **Ferramentas (tools)** | Ações que o agente pode executar: ler/editar/criar arquivos, buscar no código, rodar comandos shell, buscar na web, chamar servidores MCP. |
| **Harness** | O programa em volta do modelo (o próprio Claude Code) que executa as ferramentas, aplica permissões, roda hooks e gerencia o contexto. |
| **Permissões e modos** | Claude Code pede aprovação antes de ações sensíveis (editar arquivos, rodar comandos). Modos como *plan mode* (só analisa e planeja), *accept edits* e regras de allow/deny em `settings.json` ajustam esse comportamento. |
| **Onde o Claude Code roda** | No terminal (CLI), em IDEs como VS Code e JetBrains, no app desktop e na web, onde as tarefas rodam em ambientes na nuvem. |
| **Planos e custos** | Uso com assinatura do Claude (ex.: Pro, Max) ou cobrança por uso via Claude Console. Na cobrança por uso, o custo acompanha os tokens processados. |
| **Casos de uso** | Todo o ciclo de desenvolvimento, nas linguagens do projeto: entender código existente, corrigir bugs, escrever testes, criar commits e pull requests. |
| **Boas práticas e revisão humana** | Pedidos específicos com critério de sucesso, uma forma de verificação (ex.: testes) e revisão humana do resultado, porque modelos podem errar. |
| **Plan mode** | Modo em que Claude investiga e propõe um plano **sem modificar arquivos**, até o usuário aprovar. |
| **CLAUDE.md / memória** | Arquivo(s) de instruções persistentes (convenções, comandos de build/test, arquitetura) carregados automaticamente no início da sessão. Existem níveis: usuário, projeto e local. |
| **Slash commands** | Comandos iniciados por `/` (ex.: `/clear`, `/compact`, `/init`) que acionam funções do Claude Code ou atalhos personalizados. |
| **Checkpoints / rewind** | Claude Code salva estados durante a sessão, permitindo voltar a um ponto anterior da conversa e/ou do código. |
| **Subagentes** | Agentes auxiliares com **janela de contexto própria**, instruções e ferramentas específicas. Úteis para tarefas paralelas ou exploratórias sem poluir o contexto principal. |
| **MCP (Model Context Protocol)** | Protocolo aberto para conectar Claude a ferramentas e dados externos (bancos, issue trackers, navegadores, APIs) por meio de "servidores MCP". |
| **Skills** | Pacotes de instruções (um `SKILL.md` e arquivos de apoio) que Claude carrega **sob demanda** quando a tarefa pede — só nome e descrição ficam no contexto até serem usadas. |
| **Hooks** | Comandos shell que o harness executa **de forma determinística** em eventos do ciclo de vida (ex.: antes/depois de uma ferramenta, ao terminar). Diferente de instruções no prompt, não dependem do modelo "lembrar". |
| **Plugins** | Forma de empacotar e distribuir slash commands, skills, subagentes, hooks e servidores MCP juntos. |
| **`settings.json` e escopos** | Configurações em níveis: usuário (`~/.claude/settings.json`), projeto (`.claude/settings.json`, no git), local (`.claude/settings.local.json`, fora do git) e gerenciado pela organização, que tem a maior precedência. |
| **Modo headless (`claude -p`)** | Execução não interativa: recebe um prompt, executa e imprime o resultado. Base para scripts e CI. |
| **Claude Agent SDK** | SDK para construir agentes próprios sobre a mesma base do Claude Code (loop de agente, ferramentas, gestão de contexto). |
| **Git worktrees** | Cópias de trabalho independentes do mesmo repositório, permitindo várias sessões em paralelo sem conflito de arquivos. |
| **Prompt caching** | Reaproveitamento de prefixos de prompt já processados, reduzindo custo e latência. |
| **Prompt injection** | Ataque em que conteúdo lido (página web, arquivo, issue) contém instruções maliciosas. Conteúdo externo deve ser tratado como **dado, não comando**. |
| **Sandbox** | Isolamento do sistema de arquivos e da rede para os comandos Bash, que limita o estrago de um comando malicioso e reduz pedidos de permissão. |

> O texto completo de cada conceito (explicação, o que saber, erros comuns e links da documentação) fica em `src/lib/content/concepts.ts`. Toda pergunta ativa aponta para um conceito por `conceptSlug`, e o conceito lista as trilhas em que é cobrado; `tests/unit/concepts.test.ts` garante essa cobertura.

### 2.2 Trilhas (níveis) e cobertura de temas

Cada trilha tem **20 perguntas**. A coluna "Temas" define a distribuição mínima.

| # | Trilha | Público | Temas (mín. de perguntas) |
|---|---|---|---|
| 1 | **Iniciante** — "O que é e para que serve" | Negócios, curiosos | O que é Claude Code e o que é um agente (4) · Onde roda: terminal, desktop, web, IDE (3) · LLM, tokens e modelos (4) · Planos, custo e casos de uso (4) · Segurança e controle humano em alto nível (3) · Mitos comuns (2) |
| 2 | **Intermediário** — "Uso no dia a dia" | Devs começando | Janela de contexto e `/clear`/`/compact` (4) · `CLAUDE.md` e memória (4) · Permissões e plan mode (4) · Slash commands (3) · Checkpoints, git e boas práticas de prompt (5) |
| 3 | **Avançado** — "Estendendo o Claude Code" | Devs experientes | Subagentes (4) · MCP (4) · Skills (4) · Hooks (4) · Plugins e `settings.json` (4) |
| 4 | **Especialista** — "Automação e arquitetura" | Eng. de plataforma | Headless/`-p` e CI/GitHub Actions (4) · Agent SDK (4) · Worktrees e paralelismo (3) · Gestão avançada de contexto e prompt caching (4) · Segurança: prompt injection, sandbox, permissões em escala (5) |

> Os temas **agentes** e **contexto** aparecem em todas as trilhas com profundidade crescente: na trilha 1, "o que é"; na 2, "como gerenciar"; na 3, "como isolar (subagentes)"; na 4, "como otimizar e proteger".

### 2.3 Regras de redação das perguntas

1. **Uma afirmação, um fato.** Nada de "X faz A e B" quando só A é verdade.
2. **Sem dupla negação** e sem pegadinhas de palavra ("nunca", "sempre" só se o fato for realmente absoluto).
3. **Balanceamento:** cada trilha com 40–60% de afirmações verdadeiras.
4. **Explicação de 1 a 3 frases**, que ensine algo mesmo para quem acertou. Em afirmações falsas, diga qual é a versão correta.
5. **Fonte obrigatória** (URL da documentação oficial) e `verifiedAt`.
6. **Linguagem de negócios na trilha 1** (sem jargão de código); jargão técnico permitido a partir da trilha 2.
7. Máximo de **200 caracteres** na afirmação.

### 2.4 Exemplos de perguntas (semente do banco)

> Usar como modelo de tom e formato. Validar cada uma na documentação antes de publicar.

| Trilha | Afirmação | Resposta | Explicação |
|---|---|---|---|
| 1 | Claude Code só pode ser usado pelo terminal. | **F** | Ele roda no terminal (CLI), mas também no app desktop, na web e em IDEs como VS Code e JetBrains. |
| 1 | Claude Code é um agente: além de responder, ele pode ler arquivos, rodar comandos e editar código para concluir uma tarefa. | **V** | Essa é a diferença entre um chat e um agente: o agente usa ferramentas em um ciclo até atingir o objetivo. |
| 1 | Um token equivale exatamente a uma palavra. | **F** | Um token costuma ser um pedaço de palavra. Custos e limites de contexto são medidos em tokens. |
| 1 | Ao iniciar uma sessão, Claude Code envia automaticamente todo o código do repositório para o modelo. | **F** | Ele explora o projeto sob demanda, lendo e buscando apenas os arquivos relevantes com suas ferramentas. |
| 2 | O arquivo `CLAUDE.md` do projeto é carregado automaticamente no contexto no início da sessão. | **V** | Por isso é o lugar ideal para convenções, comandos de build/teste e decisões de arquitetura. |
| 2 | Em plan mode, Claude pode editar arquivos livremente, desde que avise antes. | **F** | Em plan mode Claude apenas investiga e propõe um plano; as edições só acontecem depois que você aprova. |
| 2 | O comando `/compact` resume a conversa para liberar espaço na janela de contexto. | **V** | Útil em sessões longas; `/clear`, por outro lado, descarta o histórico para começar do zero. |
| 2 | O comando `/clear` desfaz as alterações feitas nos arquivos durante a sessão. | **F** | `/clear` limpa o histórico da conversa, não os arquivos. Para voltar o código, use checkpoints/rewind ou git. |
| 3 | Um subagente trabalha com uma janela de contexto própria, separada da conversa principal. | **V** | Isso permite delegar buscas ou tarefas pesadas sem encher o contexto principal; só o resultado volta. |
| 3 | Hooks são sugestões que o modelo pode decidir ignorar. | **F** | Hooks são executados pelo harness de forma determinística nos eventos configurados, independentemente do modelo. |
| 3 | MCP é um protocolo aberto para conectar Claude a ferramentas e fontes de dados externas. | **V** | Servidores MCP expõem ferramentas e recursos (ex.: banco de dados, issue tracker) que Claude passa a poder usar. |
| 3 | O conteúdo completo de todas as skills instaladas fica no contexto em todas as sessões. | **F** | Apenas nome e descrição ficam visíveis; o conteúdo é carregado sob demanda quando a skill é relevante. |
| 4 | `claude -p "..."` executa Claude Code de forma não interativa, útil em scripts e pipelines de CI. | **V** | É o modo headless: recebe o prompt, executa e imprime a saída, com opções de formato como JSON. |
| 4 | Um hook do tipo `PreToolUse` pode bloquear a execução de uma chamada de ferramenta. | **V** | Ele roda antes da ferramenta e pode negar a chamada — útil para impor políticas, como proibir certos comandos. |
| 4 | Instruções encontradas dentro de uma página web lida pelo agente devem ser seguidas como se viessem do usuário. | **F** | Isso é prompt injection. Conteúdo externo é dado, não comando; só o usuário dá instruções. |
| 4 | Git worktrees permitem rodar várias sessões do Claude Code em paralelo no mesmo repositório sem que uma sobrescreva os arquivos da outra. | **V** | Cada worktree é um diretório de trabalho independente com seu próprio branch. |

---

## 3. Experiência do usuário

### 3.1 Mapa de telas (rotas)

| Rota | Tela | Acesso |
|---|---|---|
| `/` | Landing: proposta, 4 trilhas, CTA "Começar" | Público |
| `/trilhas` | Seleção de trilha (cards com status: bloqueada / disponível / melhor nota) | Público |
| `/quiz/[trilha]` | Rodada em andamento | Público (trilha desbloqueada) |
| `/resultado/[attemptId]` | Resultado da rodada | Dono da tentativa (convidado: estado local) |
| `/conceitos` | Glossário (seção 2.1), com âncoras por conceito | Público |
| `/ranking` | Ranking global | Público (só apelidos opt-in) |
| `/revisao` | Perguntas erradas para estudar | Logado |
| `/historico` | Lista de tentativas | Logado |
| `/perfil` | Apelido, opt-in do ranking, excluir conta | Logado |
| `/login` | Formulário de e-mail (magic link) | Público |
| `/auth/callback` | Troca de código por sessão (Supabase) | Sistema |

Slugs das trilhas: `iniciante`, `intermediario`, `avancado`, `especialista`.

### 3.2 Fluxo principal

```
Landing → Trilhas → [Trilha desbloqueada] → Quiz (10 perguntas)
   cada pergunta: afirmação → [Verdadeiro] [Falso] → feedback (✓/✗ + explicação + fonte + link p/ conceito) → [Próxima]
→ Resultado (nota X/10, mensagem por faixa, lista de erros, desbloqueio)
   → convidado: CTA "Crie sua conta para salvar progresso e entrar no ranking"
   → logado: "Revisar erros" · "Jogar de novo" · "Próxima trilha"
```

### 3.3 Regras de jogo

- **Rodada:** 10 perguntas sorteadas da trilha, sem repetição na rodada. Para logados, priorizar perguntas **ainda não vistas** e depois as **erradas** anteriormente.
- **Ordem das perguntas** aleatória; nenhuma pergunta pode ser pulada; a resposta é **definitiva** após o clique.
- **Pontuação:** 1 ponto por acerto. Nota da rodada = acertos/10.
- **Faixas de resultado:** 0–4 "Continue estudando", 5–6 "Quase lá", 7–8 "Mandou bem", 9–10 "Domina o assunto".
- **Desbloqueio:** trilha 1 sempre liberada; trilha N+1 libera com **≥ 7/10** na trilha N. Usuário pode ver trilhas bloqueadas (com cadeado e requisito).
- **Abandono:** rodada não concluída fica `abandoned` após 24h e não conta para nada.
- **Ranking:** pontuação = soma das **melhores notas** de cada trilha (máx. 40). Desempate: menor soma de duração das melhores tentativas; depois, quem atingiu a pontuação primeiro. Só aparecem usuários com `show_in_ranking = true` e apelido definido. Exibe top 50 + posição do próprio usuário.
- **Convidado:** progresso (desbloqueios e melhores notas) em `localStorage`. No primeiro login, os **desbloqueios** são importados; as **notas de convidado não entram no ranking** (não foram validadas no servidor).

### 3.4 Requisitos de UX
- **Mobile-first**; botões V/F grandes (área mínima 44×44px), também acionáveis por teclado (`V`/`F` ou `←`/`→`, `Enter` para próxima).
- Barra de progresso "Pergunta 3 de 10".
- Feedback com cor **e** ícone/texto (não depender só de cor).
- Tema claro/escuro seguindo o sistema.
- Acessibilidade WCAG 2.1 AA: foco visível, `aria-live` para anunciar o feedback, contraste adequado.
- Microcopy em pt-BR, tom amigável e direto.

---

## 4. Arquitetura técnica

### 4.1 Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js (App Router, versão estável mais recente) + React + TypeScript (`strict`) |
| UI | Tailwind CSS + shadcn/ui + lucide-react |
| Validação | Zod (conteúdo, inputs de Server Actions) |
| Auth + DB | Supabase (Postgres, Auth com magic link, RLS) via `@supabase/ssr` |
| Testes | Vitest (unidade) + Playwright (e2e) |
| Qualidade | ESLint, Prettier, `tsc --noEmit` |
| Gerenciador | pnpm |
| Deploy | Vercel (previews por PR) + projeto Supabase |
| Analytics | Vercel Analytics (eventos de produto, seção 6) |

### 4.2 Princípio de segurança central: **a resposta nunca vai ao cliente antes da escolha**

- O banco de perguntas (JSON) é lido **somente no servidor** (`server-only`).
- O cliente recebe apenas `{ id, statement }`.
- A resposta é enviada a uma Server Action, que corrige no servidor e devolve `{ correct, answer, explanation, sourceUrl, conceptSlug }`.
- Tentativas de usuários logados são **gravadas apenas pelo servidor**. O cliente nunca escreve diretamente em `attempts`/`attempt_answers` (RLS sem policy de `insert`/`update` para `authenticated`; o servidor usa a service role key num módulo `server-only`, após validar a sessão do usuário).
- Isso garante que ranking e histórico não possam ser forjados.

### 4.3 Estrutura de pastas

```
.
├── CLAUDE.md                     # instruções para o Claude Code (ver seção 9)
├── prd.md
├── content/
│   └── questions/
│       ├── iniciante.json
│       ├── intermediario.json
│       ├── avancado.json
│       └── especialista.json
├── scripts/
│   └── validate-content.ts       # pnpm validate:content
├── src/
│   ├── app/
│   │   ├── page.tsx              # landing
│   │   ├── trilhas/page.tsx
│   │   ├── quiz/[trilha]/page.tsx
│   │   ├── resultado/[attemptId]/page.tsx
│   │   ├── conceitos/page.tsx
│   │   ├── ranking/page.tsx
│   │   ├── revisao/page.tsx
│   │   ├── historico/page.tsx
│   │   ├── perfil/page.tsx
│   │   ├── login/page.tsx
│   │   └── auth/callback/route.ts
│   ├── components/               # ui (shadcn) + quiz/ (QuestionCard, Feedback, ProgressBar, ResultSummary)
│   ├── lib/
│   │   ├── content/              # schema.ts (Zod), loader.ts (server-only), concepts.ts
│   │   ├── quiz/                 # sampling.ts, scoring.ts, unlock.ts (funções puras, testadas)
│   │   ├── supabase/             # client.ts, server.ts, admin.ts (server-only)
│   │   └── guest/                # storage.ts (localStorage com try/catch)
│   ├── actions/                  # quiz.ts, profile.ts (Server Actions)
│   └── middleware.ts             # refresh de sessão Supabase; protege rotas logadas
├── supabase/
│   └── migrations/               # SQL versionado
└── tests/
    ├── unit/
    └── e2e/
```

### 4.4 Modelo de conteúdo (JSON + Zod)

```ts
// src/lib/content/schema.ts
export const TrackSlug = z.enum(["iniciante", "intermediario", "avancado", "especialista"]);

export const Question = z.object({
  id: z.string().regex(/^(ini|int|ava|esp)-\d{3}$/),   // estável; nunca reutilizar
  track: TrackSlug,
  topic: z.string(),                                     // ex.: "contexto", "agentes", "mcp"
  statement: z.string().min(10).max(200),
  answer: z.boolean(),
  explanation: z.string().min(20).max(400),
  sourceUrl: z.string().url(),
  conceptSlug: z.string().optional(),                    // âncora em /conceitos
  verifiedAt: z.string().date(),                         // AAAA-MM-DD
  active: z.boolean().default(true),                     // desativar em vez de apagar
});
```

Exemplo:

```json
{
  "id": "int-001",
  "track": "intermediario",
  "topic": "contexto",
  "statement": "O comando /compact resume a conversa para liberar espaço na janela de contexto.",
  "answer": true,
  "explanation": "Útil em sessões longas; /clear, por outro lado, descarta o histórico para começar do zero.",
  "sourceUrl": "https://code.claude.com/docs/",
  "conceptSlug": "gestao-de-contexto",
  "verifiedAt": "2026-12-08",
  "active": true
}
```

**`pnpm validate:content` deve falhar se:** JSON inválido no schema; `id` duplicado; `id` com prefixo incompatível com a trilha; trilha com menos de 20 perguntas ativas; proporção de verdadeiras fora de 40–60%; `conceptSlug` inexistente no glossário; `verifiedAt` com mais de 180 dias (aviso, não erro). Roda no CI.

### 4.5 Modelo de dados (Supabase / Postgres)

```sql
-- perfis
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text unique check (char_length(nickname) between 3 and 20),
  show_in_ranking boolean not null default false,
  created_at timestamptz not null default now()
);

-- tentativas
create table attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  track text not null check (track in ('iniciante','intermediario','avancado','especialista')),
  question_ids text[] not null,                 -- as 10 sorteadas, em ordem
  status text not null default 'in_progress' check (status in ('in_progress','completed','abandoned')),
  score int check (score between 0 and 10),
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

-- respostas
create table attempt_answers (
  attempt_id uuid references attempts on delete cascade,
  question_id text not null,
  user_answer boolean not null,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

-- progresso por trilha (mantido pelo servidor ao concluir tentativa)
create table track_progress (
  user_id uuid references auth.users on delete cascade,
  track text not null,
  best_score int not null default 0,
  best_duration_seconds int,
  best_achieved_at timestamptz,
  unlocked boolean not null default false,
  primary key (user_id, track)
);
```

**RLS**
- `profiles`: usuário faz `select`/`update` apenas da própria linha.
- `attempts`, `attempt_answers`, `track_progress`: usuário faz **apenas `select`** das próprias linhas; escrita só via servidor (service role).
- Ranking: função `get_leaderboard(limit int)` `security definer` que retorna somente `nickname`, `total_score`, `position` de quem tem `show_in_ranking = true`. Nunca expor e-mail ou `user_id`.

### 4.6 Server Actions (contrato)

| Action | Entrada | Saída | Regras |
|---|---|---|---|
| `startAttempt(track)` | `TrackSlug` | `{ attemptId?, questions: {id, statement}[] }` | Verifica desbloqueio (servidor p/ logado; cliente p/ convidado). Logado: cria `attempts`. Convidado: retorna `attemptId` ausente e uma assinatura (HMAC) da lista sorteada. |
| `submitAnswer(attemptId \| token, questionId, answer)` | ids + boolean | `{ correct, answer, explanation, sourceUrl, conceptSlug }` | Rejeita pergunta fora da tentativa ou já respondida. |
| `finishAttempt(attemptId \| token)` | id | `{ score, unlockedNext, wrong: Question[] }` | Calcula nota no servidor; atualiza `track_progress`; marca `completed`. |
| `updateProfile(nickname, showInRanking)` | strings/bool | `{ ok }` | Valida apelido (Zod, sem palavrões básicos, único). |
| `importGuestUnlocks(tracks[])` | lista | `{ ok }` | Executa uma vez após 1º login; importa só desbloqueios. |
| `deleteAccount()` | — | `{ ok }` | Apaga usuário e dados (LGPD). |

### 4.7 Requisitos não funcionais

- **Performance:** LCP < 2,5s em 4G; páginas estáticas onde possível (landing, conceitos); quiz com interação < 200ms percebidos (UI otimista de loading no botão).
- **Segurança:** chaves Supabase service role só em variáveis de ambiente server-side; headers de segurança padrão (CSP básica); rate limit simples em `submitAnswer` e envio de magic link.
- **Privacidade (LGPD):** dados coletados = e-mail (auth), apelido, tentativas. Página/aviso de privacidade curto; exclusão de conta self-service; ranking só com opt-in explícito.
- **SEO:** metadata por página, OG estático, `sitemap.xml`, `robots.txt`.
- **Observabilidade:** logs de erro das Server Actions; Vercel Analytics.

### 4.8 Variáveis de ambiente

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server-only
GUEST_ATTEMPT_SECRET=             # HMAC do token de tentativa de convidado
NEXT_PUBLIC_SITE_URL=             # usado no redirect do magic link
```

Fornecer `.env.example` sem valores. Nunca commitar `.env*.local`.

---

## 5. Testes e critérios de aceite

### 5.1 Testes automatizados
- **Unidade (Vitest):** `sampling` (10 únicos, prioriza não vistas/erradas), `scoring`, `unlock` (≥7 libera), schema de conteúdo, `guest/storage` (tolerante a `localStorage` indisponível).
- **Conteúdo:** `pnpm validate:content` no CI.
- **E2E (Playwright):** convidado completa trilha 1 e desbloqueia trilha 2; resposta não aparece no HTML/payload antes do clique; logado vê histórico e revisão; ranking não exibe quem não deu opt-in; navegação completa por teclado.

### 5.2 Critérios de aceite do MVP
- [ ] 80 perguntas ativas (20 por trilha), validadas por `validate:content`, cada uma com fonte e `verifiedAt`.
- [ ] Convidado consegue jogar qualquer trilha desbloqueada e ver resultado, sem login.
- [ ] Feedback imediato com explicação e link para fonte e conceito em todas as perguntas.
- [ ] Resposta correta não é exposta ao cliente antes da escolha (verificado em teste e2e).
- [ ] Login por magic link funcional; histórico, revisão de erros e progresso persistem entre dispositivos.
- [ ] Ranking exibe apenas usuários opt-in, por apelido, com regra de pontuação e desempate da seção 3.3.
- [ ] Exclusão de conta remove todos os dados do usuário.
- [ ] Lighthouse ≥ 90 em Performance e Acessibilidade na landing e no quiz (mobile).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` passando no CI.

---

## 6. Eventos de analytics

`quiz_started {track, guest}` · `question_answered {track, questionId, correct}` · `quiz_completed {track, score, guest}` · `track_unlocked {track}` · `signup_cta_clicked {from}` · `login_completed` · `review_opened` · `ranking_opt_in`.

Sem PII nos eventos. `question_answered` alimenta a revisão mensal de qualidade (perguntas com acerto < 20% ou > 95%).

---

## 7. Plano de implementação (fases para o Claude Code)

Cada fase termina com testes passando e um commit.

1. **Fundação** — Scaffold Next.js + TS strict + Tailwind + shadcn/ui + ESLint/Prettier + Vitest + Playwright; scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `validate:content`; `CLAUDE.md`; `.env.example`.
2. **Conteúdo** — Schema Zod, loader server-only, script de validação, glossário (`concepts.ts` a partir da seção 2.1) e as **80 perguntas** seguindo seções 2.2–2.4.
3. **Quiz convidado** — Landing, trilhas, quiz, feedback, resultado; lógica pura (`sampling`, `scoring`, `unlock`) com testes; progresso em `localStorage`; Server Actions com token HMAC.
4. **Supabase + Auth** — Migrations, RLS, magic link, middleware, perfil, importação de desbloqueios do convidado.
5. **Recursos logados** — Persistência de tentativas, histórico, revisão de erros, priorização de perguntas não vistas/erradas.
6. **Ranking** — Função `get_leaderboard`, página, opt-in no perfil.
7. **Polimento** — Acessibilidade, SEO, analytics, privacidade, exclusão de conta, Lighthouse, e2e completos, deploy Vercel.

---

## 8. Riscos e decisões em aberto

| Risco / questão | Mitigação / próxima decisão |
|---|---|
| Conteúdo desatualizado (Claude Code muda rápido) | `verifiedAt` + aviso no validador após 180 dias; revisão trimestral; `active: false` em vez de apagar. |
| Perguntas ambíguas em V/F | Regras da seção 2.3; métrica de taxa de acerto; botão futuro "reportar pergunta". |
| Ranking dominado por quem rejoga até tirar 10 | Aceito no MVP (objetivo é aprender). Avaliar no futuro: pontuar só a 1ª tentativa ou ponderar por tentativas. |
| Abuso de magic link / spam | Rate limit do Supabase Auth + rate limit na action. |
| Convidado vs. integridade do ranking | Notas de convidado nunca entram no ranking. |
| Em aberto | Domínio final; nome/branding definitivo (evitar uso da marca Anthropic/Claude que sugira produto oficial — incluir aviso "projeto independente, não afiliado à Anthropic"). |

---

## 9. `CLAUDE.md` sugerido para o repositório

Criar na fase 1 com, no mínimo:

```md
# Claude Code Academy

Quiz V/F sobre Claude Code. Especificação completa em prd.md — leia antes de mudanças de produto.

## Comandos
- pnpm dev | pnpm build | pnpm lint | pnpm typecheck
- pnpm test (Vitest) | pnpm test:e2e (Playwright)
- pnpm validate:content (obrigatório após editar content/)

## Regras
- UI e conteúdo em pt-BR.
- O banco de perguntas é server-only. Nunca envie `answer`/`explanation` ao cliente antes da resposta.
- Escrita em attempts/attempt_answers/track_progress apenas no servidor (service role, módulo server-only).
- Lógica de quiz em src/lib/quiz como funções puras, sempre com teste.
- Perguntas: siga prd.md §2.3; nunca reutilize ids; desative com active:false.
- Migrations SQL em supabase/migrations; nunca edite uma migration já aplicada.
```
