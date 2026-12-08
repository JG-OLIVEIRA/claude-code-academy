// Glossary shown at /conceitos (prd.md §2.1). Client-safe.

export type Concept = {
  slug: string;
  term: string;
  description: string;
};

export const CONCEPTS: readonly Concept[] = [
  {
    slug: "llm",
    term: "LLM (modelo de linguagem)",
    description:
      "Modelo de IA treinado para prever e gerar texto. Claude é a família de modelos da Anthropic (ex.: Opus, Sonnet, Haiku — variam em capacidade, velocidade e custo).",
  },
  {
    slug: "token",
    term: "Token",
    description:
      "Unidade em que o modelo lê e escreve texto — um pedaço de palavra, não uma palavra inteira. Custos e limites de contexto são medidos em tokens.",
  },
  {
    slug: "janela-de-contexto",
    term: "Janela de contexto",
    description:
      "Tudo que o modelo “enxerga” de uma vez: instruções do sistema, CLAUDE.md, histórico da conversa, conteúdo dos arquivos lidos, saídas de comandos. Tem tamanho limitado.",
  },
  {
    slug: "gestao-de-contexto",
    term: "Gestão de contexto",
    description:
      "Práticas para manter o contexto útil: /clear para começar do zero entre tarefas não relacionadas, /compact para resumir a conversa, subagentes para isolar buscas pesadas, CLAUDE.md enxuto. Contexto cheio de ruído piora as respostas.",
  },
  {
    slug: "agente",
    term: "Agente",
    description:
      "Um sistema em que o modelo não só responde, mas age: decide quais ferramentas usar, observa o resultado e repete até concluir a tarefa. Claude Code é um agente de programação.",
  },
  {
    slug: "loop-agentico",
    term: "Loop agêntico",
    description:
      "Ciclo pensar → usar ferramenta → observar resultado → decidir próximo passo, repetido até o objetivo ser atingido ou o usuário intervir.",
  },
  {
    slug: "ferramentas",
    term: "Ferramentas (tools)",
    description:
      "Ações que o agente pode executar: ler/editar/criar arquivos, buscar no código, rodar comandos shell, buscar na web, chamar servidores MCP.",
  },
  {
    slug: "harness",
    term: "Harness",
    description:
      "O programa em volta do modelo (o próprio Claude Code) que executa as ferramentas, aplica permissões, roda hooks e gerencia o contexto.",
  },
  {
    slug: "permissoes",
    term: "Permissões e modos",
    description:
      "Claude Code pede aprovação antes de ações sensíveis (editar arquivos, rodar comandos). Modos como plan mode (só analisa e planeja), accept edits e regras de allow/deny em settings.json ajustam esse comportamento.",
  },
  {
    slug: "plan-mode",
    term: "Plan mode",
    description:
      "Modo em que Claude investiga e propõe um plano sem modificar arquivos, até o usuário aprovar.",
  },
  {
    slug: "claude-md",
    term: "CLAUDE.md / memória",
    description:
      "Arquivo(s) de instruções persistentes (convenções, comandos de build/test, arquitetura) carregados automaticamente no início da sessão. Existem níveis: usuário, projeto e local.",
  },
  {
    slug: "slash-commands",
    term: "Slash commands",
    description:
      "Comandos iniciados por / (ex.: /clear, /compact, /init) que acionam funções do Claude Code ou atalhos personalizados.",
  },
  {
    slug: "checkpoints",
    term: "Checkpoints / rewind",
    description:
      "Claude Code salva estados durante a sessão, permitindo voltar a um ponto anterior da conversa e/ou do código.",
  },
  {
    slug: "subagentes",
    term: "Subagentes",
    description:
      "Agentes auxiliares com janela de contexto própria, instruções e ferramentas específicas. Úteis para tarefas paralelas ou exploratórias sem poluir o contexto principal.",
  },
  {
    slug: "mcp",
    term: "MCP (Model Context Protocol)",
    description:
      "Protocolo aberto para conectar Claude a ferramentas e dados externos (bancos, issue trackers, navegadores, APIs) por meio de “servidores MCP”.",
  },
  {
    slug: "skills",
    term: "Skills",
    description:
      "Pacotes de instruções (um SKILL.md e arquivos de apoio) que Claude carrega sob demanda quando a tarefa pede — só nome e descrição ficam no contexto até serem usadas.",
  },
  {
    slug: "hooks",
    term: "Hooks",
    description:
      "Comandos shell que o harness executa de forma determinística em eventos do ciclo de vida (ex.: antes/depois de uma ferramenta, ao terminar). Diferente de instruções no prompt, não dependem do modelo “lembrar”.",
  },
  {
    slug: "plugins",
    term: "Plugins",
    description:
      "Forma de empacotar e distribuir slash commands, skills, subagentes, hooks e servidores MCP juntos.",
  },
  {
    slug: "headless",
    term: "Modo headless (claude -p)",
    description:
      "Execução não interativa: recebe um prompt, executa e imprime o resultado. Base para scripts e CI.",
  },
  {
    slug: "agent-sdk",
    term: "Claude Agent SDK",
    description:
      "SDK para construir agentes próprios sobre a mesma base do Claude Code (loop de agente, ferramentas, gestão de contexto).",
  },
  {
    slug: "worktrees",
    term: "Git worktrees",
    description:
      "Cópias de trabalho independentes do mesmo repositório, permitindo várias sessões em paralelo sem conflito de arquivos.",
  },
  {
    slug: "prompt-caching",
    term: "Prompt caching",
    description:
      "Reaproveitamento de prefixos de prompt já processados, reduzindo custo e latência.",
  },
  {
    slug: "prompt-injection",
    term: "Prompt injection",
    description:
      "Ataque em que conteúdo lido (página web, arquivo, issue) contém instruções maliciosas. Conteúdo externo deve ser tratado como dado, não comando.",
  },
];

export const CONCEPT_SLUGS: ReadonlySet<string> = new Set(
  CONCEPTS.map((c) => c.slug),
);

export function conceptHref(slug: string): string {
  return `/conceitos#${slug}`;
}
