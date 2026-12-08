# Guia visual Declarô

Pequeno guia de consistência (Incremento 2; paleta clara atualizada pela
Isabella em 2026-12-08 a partir da segunda imagem da paleta, e layout da
landing refeito no formato Novacraft na mesma data). Em 2026-12-08 a
Isabella pediu o fundo principal em branco puro `#FFFFFF`, no lugar do
creme `#FDFBEF` — o creme `#FDFBEF` não deve mais ser usado. A identidade
mudou duas vezes no mesmo dia — primeiro para Space Cadet + Gargoyle Gas +
Orange, depois para o tema claro atual. O objetivo continua o mesmo —
parar a divergência: cada tela repetia as mesmas dezenas de classes do
Tailwind com pequenas variações de tom, raio e espaçamento.

## Paleta — tema claro (tokens em `src/index.css`, `:root`)

WHITE é a cor principal: o app é claro, com GREEN como cor escura/texto
e ORANGE como acento/CTA.

| Nome | Hex | Token | Uso |
|---|---|---|---|
| WHITE (branco puro) | `#FFFFFF` | `--color-brand-bg` | Fundo principal da página (cor principal) |
| Branco puro | `#FFFFFF` | `--color-brand-surface` | Cartões e painéis (mesmo branco do fundo, separados por borda) |
| Cinza bem claro | `#F5F5F3` | `--color-brand-surface-light` | Seções alternadas e hover de superfícies |
| Borda cinza-clara | `#E5E5E0` | `--color-brand-border` | Bordas sobre fundo claro |
| GREEN | `#235451` | `--color-brand-cream` * | Texto principal, cabeçalhos, navegação e blocos de destaque |
| Verde muted | `#5E6F6A` | `--color-brand-muted` | Texto de apoio sobre fundo claro |
| Verde claro muted | `#C9D6D2` | (uso direto) | Texto de apoio sobre blocos GREEN |
| ORANGE | `#EC5D3D` | `--color-brand-accent` | Ações, destaques, CTA, preço recomendado |
| Orange hover | `#F07A5A` | `--color-brand-accent-hover` | Hover do accent |
| Laranja texto | `#C74324` | `--color-brand-accent-text` | Único laranja legível como texto sobre claro |
| Sucesso | `#22C55E` | `--color-brand-success` | Sucesso / restituição |
| Atenção | `#EAB308` | `--color-brand-warning` | Atenção |
| Erro | `#EF4444` | `--color-brand-danger` | Erro / risco alto |

\* O token mantém o nome antigo `--color-brand-cream` por compatibilidade
com as classes compartilhadas; hoje ele guarda o verde `#235451`.

Cores semânticas (`#22C55E`, `#EAB308`, `#EF4444`) e os azuis/roxos
pontuais de gráficos (`#3B82F6`, `#A855F7`) não fazem parte da paleta
da marca e foram mantidos. Verde de destaque em gradientes: `#1E4A44`
(verde mais escuro, usado nos cartões de destaque da landing).

Paletas antigas (não usar mais):
- 1ª: `#172E22`, `#1E3A2B`, `#254534`, `#2A4A37`, `#F7F2E9`, `#A9BEB0`,
  `#D4873F`, `#D97D36`, `#E5964E`.
- 2ª (tema escuro, 2026-12-08): Space Cadet `#1E223D`, `#282D4D`,
  `#2F3559`, `#3A4066`, Gargoyle Gas `#E6D5B7`, `#BFB49A`, Orange
  `#F54F1B`, `#FF6B35` — substituída pelo tema claro no mesmo dia.
- Creme `#FDFBEF` (fundo principal do tema claro), bege `#F5EFE0`,
  borda bege `#E4DDC6` e hover bege `#EFE8D3` — substituídos por
  branco puro `#FFFFFF` / cinza bem claro `#F5F5F3` / borda
  `#E5E5E0` / hover `#F0F0ED` em 2026-12-08, a pedido da Isabella.

## Regras de uso — onde vai cada cor

- **Fundo claro:** branco puro `#FFFFFF` em toda a página; cartões em
  `#FFFFFF` (separados por borda), seções alternadas em cinza bem
  claro `#F5F5F3`, bordas em `#E5E5E0`.
- **Blocos de destaque:** GREEN `#235451` — navbar, hero da landing,
  bloco de impacto, CTA final antigo (agora laranja, ver abaixo),
  rodapé e o card em destaque do bento de soluções. Texto sobre eles:
  branco `#FFFFFF` e apoio `#C9D6D2`.
- **Texto:** GREEN `#235451` como texto principal, muted `#5E6F6A`
  só para texto de apoio sobre claro. Sobre blocos GREEN, apoio é
  `#C9D6D2`.
- **Orange `#EC5D3D`:** só para acento e CTA — botões principais,
  ícones de destaque, selos, preços recomendados, foco, bordas de
  destaque e o CTA final grande (seção inteira laranja). Nunca para
  texto corrido sobre claro.
- **Texto sobre o laranja:** sempre branco em negrito. Verde sobre
  laranja dá só 2,52:1 e não deve ser usado; branco dá 3,39:1 (AA para
  texto grande/negrito, o melhor possível com as 3 cores da paleta).
- **Laranja como texto:** só o tom escurecido `#C74324` (4,93:1 sobre
  `#FFFFFF`). O laranja vivo `#EC5D3D` como texto sobre claro dá
  3,39:1 e é proibido para texto.
- **Laranja sobre verde:** 2,52:1 — proibido para texto. Em blocos
  GREEN, o laranja aparece só como preenchimento (botões, ícones
  decorativos, selos com texto branco).
- **Contraste medido (WCAG, sobre branco puro `#FFFFFF`):** GREEN
  sobre WHITE 8,54:1 (AAA); WHITE sobre GREEN 8,54:1 (AAA); muted
  `#5E6F6A` sobre WHITE 5,31:1; muted claro `#C9D6D2` sobre GREEN
  5,71:1; laranja texto `#C74324` sobre WHITE 4,93:1 (AA); branco em
  negrito sobre ORANGE 3,39:1 (AA para texto grande/negrito);
  ORANGE sobre WHITE 3,39:1 (proibido para texto).

## Layout da landing (formato Novacraft, 2026-12-08)

Ordem das seções em `src/components/LandingPage.tsx`:

1. **Hero escuro** (GREEN): badge IRPF 2026, headline grande com a
   palavra-chave num selo de fundo laranja com texto branco, subtítulo,
   2 CTAs (principal laranja, secundário outline branco), faixa de
   confiança e faixa de prova (4 fatos do produto), mockup interativo
   do painel.
2. **Soluções** (claro, bento): Score de Malha Fina (card em destaque
   verde), Otimizador “E se…”, Declaração Guiada, Simulador, Checklist
   e Raio-X — cada card com ícone, texto curto e “Saiba mais” que abre
   a tela correspondente no app.
3. **Nosso processo** (cinza bem claro, 5 passos numerados): Enviar documentos →
   Cruzar com as regras → Ver a restituição → Revisar o risco →
   Declarar no PGD.
4. **Mini simulador** (claro): sliders e resultado ao vivo.
5. **Bloco de impacto** (GREEN): texto + área visual do Raio-X e
   barra laranja de estatísticas (só fatos do produto).
6. **Telas do app** (claro, bento): Dashboard (destaque verde),
   Simulador, Raio-X e Planos, com “Ver tela” para cada uma.
7. **Depoimento** (cinza bem claro): sempre marcado como exemplo/ilustrativo,
   sem nome real.
8. **Planos** (claro, 3 colunas): Premium no meio, em destaque laranja.
9. **FAQ** (claro).
10. **CTA final grande** (seção inteira ORANGE): botões branco
    (principal, texto verde) e outline branco (secundário).
11. **Rodapé** (GREEN).

## Tipografia

- Títulos: serifada (`font-serif`), `text-2xl`–`text-4xl`, peso bold.
  Headline do hero: `text-4xl sm:text-5xl lg:text-7xl`, extrabold.
- Rótulo de seção: classe `.selo` (mono, maiúsculas, laranja escuro, 11px).
- Corpo: `text-xs`–`text-sm` em verde; apoio em `.texto-apoio` (muted).
- Valores monetários: sempre `formatarBRL()` (`src/lib/format.ts`) e
  `font-mono` — nunca `toLocaleString` solto no JSX.

## Componentes (`@layer components` em `src/index.css`)

| Classe | Uso |
|---|---|
| `.btn-primary` | Ação principal / CTA de venda (laranja, texto branco em negrito, maiúsculas) |
| `.btn-secondary` | Ação secundária (fundo branco, borda cinza-clara, texto verde) |
| `.btn-ghost` | Ação discreta (só texto laranja escuro) |
| `.card` / `.card-hover` | Cartão padrão de conteúdo (branco, borda cinza-clara) |
| `.campo` | Input/select/textarea padrão (fundo branco) |
| `.selo` | Rótulo de seção (laranja escuro) |
| `.texto-apoio` | Texto de apoio (muted sobre claro) |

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
