# Guia visual Declarô

Pequeno guia de consistência (Incremento 2). A identidade não mudou:
verde escuro, creme e laranja. O objetivo é só parar a divergência —
cada tela repetia as mesmas dezenas de classes do Tailwind com pequenas
variações de tom, raio e espaçamento.

## Cores (tokens em `src/index.css`, `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--color-brand-bg` | `#172E22` | Fundo da página |
| `--color-brand-surface` | `#1E3A2B` | Cartões e painéis |
| `--color-brand-surface-light` | `#254534` | Hover de superfícies |
| `--color-brand-border` | `#2A4A37` | Bordas |
| `--color-brand-cream` | `#F7F2E9` | Texto principal |
| `--color-brand-muted` | `#A9BEB0` | Texto de apoio |
| `--color-brand-accent` | `#D4873F` | Ações, destaques, preço recomendado |
| `--color-brand-accent-hover` | `#E5964E` | Hover do accent |
| `--color-brand-success` | `#22C55E` | Sucesso / restituição |
| `--color-brand-warning` | `#EAB308` | Atenção |
| `--color-brand-danger` | `#EF4444` | Erro / risco alto |

Contraste: creme sobre verde escuro e muted sobre verde escuro passam
em texto normal. Não usar cinza claro fora da paleta.

## Tipografia

- Títulos: serifada (`font-serif`), `text-2xl`–`text-4xl`, peso bold.
- Rótulo de seção: classe `.selo` (mono, maiúsculas, laranja, 11px).
- Corpo: `text-xs`–`text-sm` em creme; apoio em `.texto-apoio` (muted).
- Valores monetários: sempre `formatarBRL()` (`src/lib/format.ts`) e
  `font-mono` — nunca `toLocaleString` solto no JSX.

## Componentes (`@layer components` em `src/index.css`)

| Classe | Uso |
|---|---|
| `.btn-primary` | Ação principal / CTA de venda (laranja, maiúsculas) |
| `.btn-secondary` | Ação secundária (fundo escuro, borda) |
| `.btn-ghost` | Ação discreta (só texto laranja) |
| `.card` / `.card-hover` | Cartão padrão de conteúdo |
| `.campo` | Input/select/textarea padrão |
| `.selo` | Rótulo de seção |
| `.texto-apoio` | Texto de apoio |

Estados: hover escurece/realça a borda; `:focus-visible` tem outline
laranja global; `:disabled` tem opacidade 0.5 e cursor bloqueado
(definidos no CSS base — não repetir por tela).

## Preços

Fonte única: `src/lib/planos.ts` (`PLANOS` + `precoPlano()`).
Nunca escrever valores de plano direto no JSX — a landing e o
PlanosView já divergiram uma vez (R$ 199/ano vs. R$ 238,80/ano).

## Regras de venda (landing)

- Não inventar depoimentos, clientes ou números de usuários. Prova
  social usa fatos do produto (tabela 2026, modelos comparados,
  limites dos planos) ou placeholders marcados como "Exemplo".
- Preços só os de `src/lib/planos.ts`.
- Todo CTA leva a uma ação real (criar conta, simulador, planos).
- Aviso legal do IRPF permanece: estimativa, não é o cálculo oficial;
  o Declarô não substitui o PGD da Receita Federal.
