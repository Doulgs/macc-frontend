# HourTech — Design System

> **Direção visual:** Precision Blue — a precisão de um produto financeiro combinada com o minimalismo tecnológico da Synapse e a arquitetura de cards em duas camadas da terceira referência (Efferd LLC).
>
> **Versão:** 1.2 · Especificação de interface para implementação · Web SaaS · Light + Dark

## Identidade esmeralda HourTech V2

A paleta V2 substitui os valores cromáticos Precision Blue de referência deste documento. O código em
[`src/styles/tokens.css`](../src/styles/tokens.css) define os valores atuais dos dois temas. A interface escura usa
as superfícies da paleta original. O tema claro usa superfícies claras com tom esmeralda e ações em verde
escuro para manter o contraste. Sucesso, alertas, erros e séries de gráficos continuam diferenciáveis.

O login e o cadastro usam o fundo V2 em tela cheia e o formulário em um card de vidro centralizado.
A borda tem luz localizada junto ao cursor e o interior recebe um brilho difuso. Em telas de toque e
com movimento reduzido, o card usa vidro estático.

## 1. Propósito e escopo

Este documento é a fonte de verdade visual para o SaaS de gestão da HourTech. Deve orientar a evolução de todas as páginas autenticadas, incluindo dashboard, financeiro, comercial, inteligência, automações, administração e componentes compartilhados. O objetivo é obter uma interface premium, consistente, densa quando necessário, acessível e previsível para operações diárias de gestão.

O redesign é **visual e de experiência**, não uma reestruturação de regras de negócio. Preservar navegação, permissões, workflows, entidades, filtros, estados, contratos de API, dados reais, identidade e logotipo existentes. Não substituir gráficos funcionais por elementos decorativos, nem introduzir funcionalidades fictícias.

### 1.1. Referências visuais e decisões

| Elemento | Imagem 1 — Synapse (referência) | Imagem 2 — HourTech (atual) | Direção adotada |
|---|---|---|---|
| Identidade | Preto quase absoluto, brilho azul sutil | Azul-marinho e azul vivo | Azul de produto com superfícies neutras sofisticadas |
| Superfícies | Cards escuros, bordas discretas, cantos arredondados | Cards claros, sombras e contornos azulados | Bordas finas neutras e elevação controlada |
| Tipografia | Títulos serifados, corpo sans-serif, código monoespaçado | Sans-serif compacta, números em destaque | Sans-serif em toda a aplicação operacional; serifada opcional apenas em marketing |
| Espaçamento | Grandes intervalos e composição arejada | Dashboard compacto e informativo | Respiro deliberado, densidade operacional preservada |
| Navegação | Barra flutuante em formato de cápsula | Sidebar persistente, topbar e seletor de workspace | Sidebar funcional preservada; cápsulas reservadas a controles compactos |
| Ícones | Traços finos e fundos suavemente coloridos | Ícones de navegação, setas financeiras | Ícones lineares consistentes, tiles tonais apenas quando úteis |
| Gráficos | Não há gráficos financeiros na referência | Séries de receitas/despesas, donut, pizza e radares | Visualização analítica com contraste, legenda clara e escala consistente |
| Efeitos | Halo azul e painel de código contornado | Sombras visíveis em vários cards | Halo opcional em superfícies não operacionais, sombras quase imperceptíveis |

**Observação de origem:** as imagens mostram somente trechos de uma landing page e do dashboard atual. Valores de cor amostrados incluem `#030303`, `#080808`, `#0A1027` na Synapse; `#001026`, `#041D3B`, `#09264C`, `#1283E2`, `#76CEF9`, `#F1F5F9`, `#FFFFFF`, `#101D31` e `#AA2738` na HourTech. Os tokens, breakpoints, componentes e comportamentos definidos abaixo são propostas de design, não especificações extraídas de um repositório. Os exemplos de dados do dashboard são ilustrativos e nunca devem ser hardcoded.

### 1.2. Terceira referência — Efferd LLC: cards em duas camadas

A terceira imagem complementa as anteriores, sem substituir a identidade HourTech. A quarta imagem, um recorte ampliado do widget Gross Revenue, é a referência prioritária para a geometria: duas superfícies sobrepostas, com o cabeçalho traseiro mais estreito e o painel frontal mais largo, cobrindo a extremidade inferior do cabeçalho. O painel frontal possui contorno contínuo e quatro cantos arredondados. Não é um painel encaixado dentro de uma moldura externa. Aplicar o padrão aos KPIs e widgets analíticos nos dois temas.

| Referência | Preservar | Não copiar literalmente |
|---|---|---|
| Synapse | Minimalismo, superfícies discretas, refinamento de bordas | Layout de landing page e tipografia serifada operacional |
| HourTech | Marca, azul institucional, navegação, indicadores, gráficos e dados | Excesso de sombras e preenchimentos saturados |
| Efferd LLC | Cabeçalho traseiro tonal e estreito + painel frontal mais largo, arredondado e sobreposto, conforme recorte da imagem 4 | Gráficos monocromáticos que eliminariam semântica financeira; funcionalidades e dados de marketing |

**Prioridade:** para a anatomia dos cards de dashboard e análise, a seção 9.5 prevalece sobre exemplos antigos de cards planos. Para cores, marca, tipografia e dados, continuam valendo os tokens Precision Blue. A versão light é uma adaptação projetada, não uma reprodução de uma referência clara que não foi fornecida.

## 2. Princípios inegociáveis

1. **O conteúdo é o protagonista.** Valores, tabelas, decisões e ações devem dominar a hierarquia. Efeitos visuais nunca competem com os dados.
2. **Uma identidade, dois temas.** Light e dark compartilham estrutura, espaçamento, tipografia, raio, estados e semântica. Apenas tokens adaptativos mudam.
3. **Azul com intenção.** Usar azul para identidade, navegação ativa, ações primárias e séries específicas; não pintar todas as superfícies.
4. **Elevação por superfície e borda.** A profundidade vem primeiro de contraste tonal, depois de sombra. No dark, usar diferenças discretas de luminância em vez de sombras pesadas.
5. **Consistência acima de ornamentação.** Não criar um estilo diferente em cada módulo. Todos consomem os mesmos componentes e tokens.
6. **Densidade controlada.** Não transplantar os grandes vazios de uma landing page para fluxos financeiros. Tabelas e formulários devem continuar produtivos.
7. **Acessibilidade é requisito funcional.** Contraste, foco, navegação por teclado, leitores de tela, zoom e estados não dependentes de cor são obrigatórios.
8. **Ações previsíveis.** Cada tela tem uma ação primária clara. Ações secundárias, perigosas e raras recebem hierarquia inferior ou menus contextuais.

## 3. Paleta e tokens semânticos

A paleta de identidade é o vínculo entre os dois temas. As superfícies do light devem ter um viés frio muito discreto; as do dark devem aproximar-se do preto da Synapse sem perder definição de componentes.

### 3.1. Identidade e escala azul

| Token primitivo | HEX | Uso |
|---|---|---|
| blue-50 | `#EFF7FF` | Fundo tonal claro |
| blue-100 | `#DFEEFF` | Seleção e hover claros |
| blue-200 | `#B9DCFF` | Acentos suaves |
| blue-300 | `#93C5FD` | Gráficos / texto sobre navy |
| blue-400 | `#60A5FA` | Ação primária no dark |
| blue-500 | `#1283E2` | Identidade HourTech, gráficos |
| blue-600 | `#1264B7` | Ação primária no light, links |
| blue-700 | `#104F91` | Hover da ação primária clara |
| blue-800 | `#0B3B75` | Destaque tonal profundo |
| blue-900 | `#09264C` | Superfície de marca |
| blue-950 | `#001026` | Navy institucional |

`blue-500` não deve ser usado automaticamente com texto branco de tamanho normal; usar o token semântico `primary` para botões. Manter a marca reconhecível não significa reproduzir todas as cores antigas.

### 3.2. Tokens de superfície, conteúdo e interação

| Token CSS | Light | Dark | Função |
|---|---|---|---|
| background | `#F1F5F9` | `#080B10` | Fundo principal |
| foreground | `#101D31` | `#EAF0F8` | Texto principal |
| card / popover | `#FFFFFF` | `#0D1117` | Cards, diálogos, popovers |
| surface-subtle | `#F7F9FC` | `#111720` | Agrupamentos internos |
| surface-raised | `#FFFFFF` | `#161C25` | Superfície elevada |
| muted | `#E9EEF4` | `#1A222D` | Fundo neutro desabilitado/secundário |
| muted-foreground | `#52637A` | `#9CAABD` | Texto secundário |
| border | `#DCE4EE` | `#232D3A` | Divisórias e bordas decorativas |
| input | `#A0AEC0` | `#52637A` | Contorno funcional, com reforço quando necessário |
| control-border | `#71849A` | `#71849A` | Limite essencial de controles |
| primary | `#1264B7` | `#60A5FA` | CTA, link e foco de identidade |
| primary-foreground | `#FFFFFF` | `#06101C` | Texto sobre CTA |
| primary-hover | `#104F91` | `#93C5FD` | Hover da ação primária |
| secondary | `#E9EEF4` | `#1A222D` | Botões secundários tonais |
| secondary-foreground | `#263C55` | `#DCE6F2` | Texto de botões secundários |
| accent | `#E1F0FF` | `#142B46` | Seleção, hover de menu, tile |
| accent-foreground | `#0B2948` | `#B9DCFF` | Texto sobre seleção |
| ring | `#1264B7` | `#60A5FA` | Foco acessível |
| overlay | `rgba(5,15,30,.48)` | `rgba(0,0,0,.68)` | Fundo de modal |

A borda decorativa pode ter baixo contraste se não for a única informação estrutural. Controles cuja identificação depende do contorno devem usar `control-border` e apresentar contraste de pelo menos 3:1 contra a superfície adjacente.

### 3.2.1. Tokens específicos dos cards em duas camadas

| Token CSS | Light | Dark | Uso |
|---|---|---|---|
| layered-shell | `#E9EEF4` | `#161C25` | Superfície do cabeçalho traseiro |
| layered-body | `#FFFFFF` | `#0D1117` | Painel frontal de dados |
| layered-shell-border | `#DCE4EE` | `#232D3A` | Contorno do cabeçalho traseiro |
| layered-body-border | `#D3DEE9` | `#283442` | Contorno frontal contínuo e junção sobreposta |
| layered-header-foreground | `#52637A` | `#9CAABD` | Rótulos e ícones do cabeçalho |
| layered-featured-shell | `#E1F0FF` | `#142B46` | Cabeçalho do KPI em destaque |
| layered-featured-foreground | `#0B2948` | `#B9DCFF` | Rótulo do cabeçalho em destaque |

As bordas são decorativas; controles interativos continuam sujeitos às regras de contraste e foco. Não usar os tokens do cabeçalho traseiro como substitutos globais de `card` ou `popover`. O painel frontal mantém o mesmo fundo neutro inclusive no KPI em destaque.

### 3.3. Sidebar e topbar

Por padrão, a sidebar mantém uma presença navy nos dois temas, recuperando a assinatura do sistema atual sem contaminar a área de trabalho. No dark ela fica mais próxima do preto azulado. A topbar acompanha a superfície do conteúdo e não precisa ser uma extensão integral da sidebar.

| Token | Light | Dark |
|---|---|---|
| sidebar | `#001026` | `#090E16` |
| sidebar-foreground | `#EAF0F8` | `#EAF0F8` |
| sidebar-muted | `#ADC4E0` | `#9CAABD` |
| sidebar-border | `#233A55` | `#202B38` |
| sidebar-accent | `#102944` | `#141D29` |
| sidebar-accent-foreground | `#EAF0F8` | `#EAF0F8` |
| sidebar-primary | `#B9DCFF` | `#142B46` |
| sidebar-primary-foreground | `#0B2948` | `#B9DCFF` |
| sidebar-ring | `#93C5FD` | `#60A5FA` |

O item selecionado pode ter um indicador vertical de 2 px, mas a combinação de texto, fundo tonal e `aria-current="page"` deve comunicar a seleção independentemente desse detalhe.

### 3.4. Status e semântica financeira

| Semântica | Light (texto / fundo) | Dark (texto / fundo) |
|---|---|---|
| Success | `#166534` / `#E9F8EF` | `#86EFAC` / `#102A1B` |
| Warning | `#92400E` / `#FFF4DA` | `#FCD34D` / `#32240F` |
| Danger | `#B4233A` / `#FDECEF` | `#FCA5A5` / `#32181E` |
| Info | `#1264B7` / `#E1F0FF` | `#93C5FD` / `#142B46` |
| Neutral | `#52637A` / `#E9EEF4` | `#9CAABD` / `#1A222D` |

Receita é azul na visualização de séries para preservar o padrão atual; despesa é vermelho. Verde indica resultado favorável, confirmação ou situação regular, não todo lançamento de receita. Vermelho indica risco, atraso crítico, resultado desfavorável ou ação destrutiva, quando semanticamente correto. Amarelo/âmbar indica atenção. Despesas não são necessariamente um erro: não colorir o card inteiro de vermelho. Em comparações, avaliar o significado do indicador: aumento de receitas pode ser favorável; aumento de despesas pode ser desfavorável, conforme a métrica. Sempre exibir sinal, rótulo e contexto, e não depender somente da cor.

### 3.5. Contraste

Valores aproximados calculados pela fórmula de luminância relativa WCAG para alguns pares propostos:

| Par | Razão |
|---|---:|
| Texto principal light / background | 15,43:1 |
| Texto secundário light / card | 6,13:1 |
| Branco / primary light | 5,95:1 |
| Texto principal dark / card | 16,51:1 |
| Texto secundário dark / card | 8,02:1 |
| Texto do botão / primary dark | 7,52:1 |
| Danger light / card | 6,48:1 |
| Danger dark / surface-raised | 9,02:1 |

Meta WCAG 2.2 AA: 4,5:1 para texto normal; 3:1 para texto grande e elementos não textuais quando exigido. Esses cálculos são amostras de tokens sólidos, não uma certificação de acessibilidade do produto. Verificar todos os estados reais, incluindo transparências, gráficos, badges, controles e focus rings.

## 4. Tipografia

**Fonte principal proposta:** Geist Sans. Alternativas de fallback: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif. Se a aplicação já tiver uma fonte sans-serif adequada, migrar apenas após medir mudanças de layout e consistência.

**Monoespaçada:** Geist Mono ou ui-monospace para logs, IDs técnicos e código. Não usar monospace em toda tabela financeira. Usar `font-variant-numeric: tabular-nums lining-nums` em valores, percentuais, totais e colunas de números.

A serifada ornamental da Synapse é opcional exclusivamente em landing pages e comunicações institucionais. Não adotar essa fonte em cards financeiros, títulos de formulário, navegação ou tabelas: o contexto operacional exige legibilidade e alinhamento numérico.

| Papel | Tamanho / line-height | Peso | Tracking |
|---|---|---|---|
| Display (login/marketing) | 40 / 48 px | 600–700 | -0.045em |
| Título de página | 30–32 / 38 px | 650–700 | -0.035em |
| Título de seção | 20–22 / 28 px | 600 | -0.025em |
| Valor KPI | 26–30 / 34 px | 650–700 | -0.035em |
| Título de card | 16 / 24 px | 600 | -0.015em |
| Corpo | 14 / 21 px | 400–500 | normal |
| Campo/ação | 14 / 20 px | 500–600 | normal |
| Navegação/tabela | 13–14 / 20 px | 400–550 | normal |
| Texto auxiliar | 12–13 / 18 px | 400–500 | normal |
| Eyebrow (opcional) | 11 / 16 px | 600 | 0.10em |

Preferir `rem` no CSS. Usar sentence case: “Contas a pagar”, não “CONTAS A PAGAR” como padrão. Não reduzir textos de tabela a 10 px para caber em colunas. Evitar pesos e tamanhos aleatórios: a escala deve governar tudo. Não truncar moeda em cards; permitir quebra controlada, ajuste de layout ou coluna mais larga.

## 5. Espaçamento, formas e profundidade

### 5.1. Escala espacial (base 4 px)

| Token | px | Uso |
|---|---:|---|
| space-1 | 4 | Espaço mínimo entre ícone e indicador |
| space-2 | 8 | Ícone e texto, grupos compactos |
| space-3 | 12 | Controles, listas densas |
| space-4 | 16 | Gap principal de cards e formulários |
| space-5 | 20 | Padding de cards KPI |
| space-6 | 24 | Padding de cards analíticos e páginas |
| space-8 | 32 | Separação entre seções |
| space-10 | 40 | Seções especiais / empty states |
| space-12 | 48 | Composições amplas / autenticação |
| space-16 | 64 | Landing page e marketing |

### 5.2. Raios e dimensões

| Elemento | Raio |
|---|---:|
| Badge, pequeno tile | 6–8 px |
| Botão, input, item de navegação | 8–10 px |
| Dropdown, popover | 12 px |
| Card simples | 14–16 px |
| Card em duas camadas | 16 px traseiro / 16 px frontal |
| Modal | 16–20 px |
| Grande painel de autenticação | 24 px |
| Avatar, indicador circular, chip específico | 999 px |

Dimensões: botão e input padrão 40 px de altura; compacto 32 px apenas em desktop com ação claramente acessível; touch 44 px recomendado. Botão de ícone 40 × 40 px; ícone 16–20 px. Avatar padrão 32 px. Cards não têm alturas fixas universais: sua altura nasce da informação; equalizar somente cards da mesma linha.

### 5.3. Elevação e efeitos

- **Nível 0:** background, sem sombra.
- **Nível 1:** card, borda 1 px, sombra light extremamente sutil; no dark, borda e contraste de superfície. Para cards analíticos e KPIs, aplicar a dupla camada da seção 9.5, sem adicionar uma segunda sombra.
- **Nível 2:** popover, dropdown e sticky header, sombra moderada.
- **Nível 3:** modal, drawer, overlay e sombra mais pronunciada.
- Evitar gradientes chamativos, glow em todo card, glassmorphism em tabelas, bordas neon, blur intenso e sombras azuladas pesadas.
- Permitir halo radial azul de opacidade máxima aproximada de 8% no dark e 5% no light apenas em login, onboarding, cabeçalhos institucionais ou empty state; jamais atrás de texto denso/gráfico.
- Permitir no máximo um card KPI em destaque por grupo, com cabeçalho tonal azul e tokens de contraste apropriados, mantendo o corpo neutro. O saldo negativo não deve parecer uma celebração visual.

## 6. Shell, grid e responsividade

Aplicação desktop-first, responsiva sem esconder operações necessárias. A experiência no mobile deve priorizar leitura, navegação e formulários essenciais; tabelas complexas podem ter rolagem horizontal local.

| Elemento | Especificação proposta |
|---|---|
| Sidebar expandida | 248 px, área fixa/estável, scroll interno |
| Sidebar recolhida | 72 px, ícones com tooltip e rótulo acessível |
| Topbar | 64 px, sticky, fundo sólido, borda inferior |
| Content | `min-width: 0`, largura flexível; max-width opcional 1920 px |
| Padding de página | 24 px desktop, 20 px tablet, 16 px mobile |
| Grid | 12 colunas desktop, gaps 16–20 px |
| Largura de formulário | 560–760 px por coluna, conforme complexidade |

### 6.1. Navegação

Preservar o logotipo HourTech, seletor de workspace, Visão geral, Financeiro e seus subitens (Contas financeiras, Transações, Contas a pagar, Contas a receber, Fluxo de caixa, Orçamentos), Comercial, Inteligência, Automações e Administração. A navegação deve usar as rotas reais existentes. Não inferir submenus de módulos não visíveis nas referências.

- Logo + nome do produto no topo; workspace abaixo, com nome, ícone e affordance de troca.
- Grupos expansíveis com chevron, estados ativo/hover/foco e expansão estável durante navegação interna.
- Subitens com indentação de 12–16 px, sem caixas contornando o grupo inteiro. Usar agrupamento espacial e divisor quando necessário.
- Perfil e logout no rodapé da sidebar se já existirem; evitar duplicação desnecessária entre perfil da sidebar e topbar. A topbar pode ser a entrada principal de conta/tema, mantendo no rodapé apenas identidade e ação útil.
- Topbar: botão de recolher, breadcrumb ou título contextual, busca, notificações e conta. Busca sem funcionalidade real deve permanecer desabilitada ou ausente, nunca simular busca.
- Não copiar a navbar de marketing da Synapse: a estrutura lateral é mais adequada ao volume de módulos do SaaS.

### 6.2. Breakpoints

| Viewport CSS | Comportamento |
|---|---|
| ≥ 1536 px | Sidebar expandida, 5 KPIs se conteúdo couber, grid analítico amplo |
| 1280–1535 px | Sidebar expandida ou recolhida; 3–5 KPIs por linha conforme largura real |
| 1024–1279 px | Sidebar compacta por padrão, 2–3 KPIs, gráficos de 6–12 colunas |
| 768–1023 px | Sidebar drawer/compacta conforme espaço, 2 KPIs, gráficos empilháveis |
| < 768 px | Sidebar off-canvas, header compacto, 1–2 KPIs conforme largura, gráficos em 1 coluna |

As grades de cards devem responder à largura do **container**, não só ao viewport; a sidebar modifica a largura útil. Usar CSS Grid `minmax()` e container queries quando disponíveis, com fallback media query. Para cards monetários usar largura mínima operacional sugerida de 210–240 px; não forçar 5 colunas se os valores reais não couberem. Evitar scroll horizontal do documento. Menus e dialogs não devem ultrapassar viewport, incluindo teclado virtual mobile.

## 7. Dashboard — especificação da página de visão geral

### 7.1. Hierarquia e composição

```text
┌───────────────┬────────────────────────────────────────────────────────────┐
│ HourTech          │ Topbar: breadcrumb • busca • notificações • perfil         │
│ Workspace     ├────────────────────────────────────────────────────────────┤
│ Visão geral   │ Visão geral                    Filtros | Comparar empresas │
│ Financeiro    │ Olá, [usuário]                         Nova despesa | + Venda│
│  Contas       │ [Workspace] • [Período]                                    │
│  Transações   │ [Saldo] [Receitas] [Despesas] [A receber] [A pagar]        │
│  ...          │ [Receitas e despesas................] [Transações.......]  │
│ Comercial     │ [Despesas categoria] [Por conta...] [Por usuário.........]  │
│ Inteligência  │                                                            │
│ Automações    │                                                            │
│ Administração │                                                            │
│ Perfil        │                                                            │
└───────────────┴────────────────────────────────────────────────────────────┘
```

- Cabeçalho: título contextual, saudação existente, workspace e intervalo de datas. Não usar saudação gigante que desloque os indicadores. Manter saudação a 30–32 px, compacta.
- Ações: `Nova venda` primária; `Nova despesa` secundária outline; `Filtros` outline com contagem quando ativo; `Comparar empresas` secundária/ghost. Em mobile permitir overflow menu para ações menos frequentes.
- Filtros: período claramente visível, chips removíveis se aplicáveis, `Limpar filtros` acessível; não ocultar filtro de workspace nem alterar dados silenciosamente.
- Grade KPI em 5 colunas quando houver espaço. Linha de análise: 7/5 ou 8/4 colunas para séries temporais e donut; linha inferior 4/4/4. Empilhar por breakpoint.
- Cards analíticos: altura mínima sugerida 300 px; 320–360 px quando legendas exigirem. Ajustar com base no conteúdo e no espaço, sem fixar altura que cause corte de labels.

### 7.2. KPIs

Estrutura obrigatória de cada KPI: cabeçalho traseiro tonal (rótulo, ícone discreto de 14–16 px e ação contextual somente se existente), painel frontal independente, mais largo, com valor, informação auxiliar, variação ou estado. Cabeçalho com 36–40 px de altura visível; corpo com padding de 16–20 px e gap de 8–12 px; bordas de 1 px e raios de 16 px nas duas superfícies. O cabeçalho é recuado 4 px em cada lado e se estende 12 px por trás do painel frontal. Não manter o tile grande de ícone nesta variante. Aplicar a anatomia da seção 9.5 a todos os cinco KPIs.

| Card | Conteúdo / regra |
|---|---|
| Saldo disponível | BRL, saldo consolidado; negativo com sinal explícito e tratamento de alerta se pertinente |
| Receitas recebidas | Total recebido; variação e período de comparação; candidato ao único destaque tonal |
| Despesas pagas | Total pago; comparação contextualizada; sem assumir que toda variação é ruim |
| A receber | Total pendente e contagem vencida, se retornados pela API |
| A pagar | Total pendente e contagem vencida, se retornados pela API |

Exemplo de formatação em pt-BR: `R$ 55.547,00`, `-R$ 58.852,00`, `+87,2%`. Implementar com `Intl.NumberFormat` e validar convenções locais; não concatenar moeda manualmente. Não alterar sinal, precisão, arredondamento ou regra de saldo da aplicação por razões de estilo. Para valores ausentes, usar `—` com estado explicativo; zero deve continuar `R$ 0,00`.

## 8. Data visualization

A interface financeira deve priorizar interpretação correta, não volume de gráficos. Preservar a informação atual até que mudança de visualização seja aprovada. As mesmas categorias mantêm cor consistente em todo o produto e nos dois temas.

### 8.1. Tokens de séries

| Série | Light | Dark |
|---|---|---|
| Receitas | `#1264B7` | `#60A5FA` |
| Despesas | `#B4233A` | `#F87171` |
| Transferências | `#7055BB` | `#A78BFA` |
| Ajustes | `#526B86` | `#94A3B8` |
| Categoria adicional A | `#B66A0A` | `#FBBF24` |
| Categoria adicional B | `#087F83` | `#2DD4BF` |

O contraste entre séries e superfícies precisa ser verificado em cada biblioteca e tamanho de traço. Usar rótulos, formas, estilos de linha e legendas, principalmente para paletas maiores ou deficiências de visão de cores. Não usar sequência cíclica de cores arbitrárias para representar categorias conhecidas. Definir mapeamento por ID, persistente entre telas e filtros.

### 8.2. Receitas e despesas (série temporal)

- Linha 2 px, suavização somente se não sugerir valores inexistentes; preferir interpolação linear ou monotônica adequada. Nunca permitir overshoot que invente máximos, mínimos ou valores negativos.
- Preenchimento de área opcional com opacidade 8–14%, sem degradê opaco que esconda interseções. Desativar preenchimento se duas áreas competirem pela leitura.
- Eixos e grid em `muted-foreground` e `border`, sem linhas verticais excessivas. Limitar ticks pelo espaço disponível.
- Legenda visível (Receitas, Despesas), tooltip compartilhado por data, moeda completa, keyboard-accessible quando suportado.
- Respeitar ausência de dados (`null`), sem transformar dias desconhecidos em zero. Escala e baseline devem refletir a métrica.

### 8.3. Donut e despesas por categoria

- Donut plano, sem extrusão ou sombra de fatia. Espessura do anel 22–30%, gap sutil; total central e rótulo secundário.
- Legenda com cor, nome, total e percentual quando útil. Evitar rótulo sobre fatias pequenas; usar legenda externa ou tooltip. Em mobile legenda abaixo.
- Para muitas categorias, considerar barras horizontais ordenadas ou agrupar visualmente em “Outros” com acesso ao detalhamento. Não esconder valores relevantes.
- No gráfico de despesas por categoria, preferir donut ou barras como futura evolução aprovada, mantendo o total de despesas abaixo. A pizza atual pode ser mantida inicialmente com estilo mais sóbrio.

### 8.4. Movimentação por conta e por usuário

Preservar os radares atuais em uma primeira etapa, removendo saturação e excesso de preenchimento. Eixos com rótulos legíveis; legenda e tooltip com valores reais. Não truncar nomes sem alternativa de leitura. Como melhoria posterior, barras horizontais agrupadas são geralmente mais precisas para comparar contas/usuários em valor absoluto; propor essa migração separadamente, sem alterar automaticamente a informação.

### 8.5. Acessibilidade e estados de gráfico

Oferecer resumo textual e tabela acessível de dados quando necessário. Usar tooltip como complemento, nunca única forma de acessar números essenciais. Prever loading, vazio, parcial, erro e desatualizado. Skeleton preserva tamanho do gráfico; erro não se confunde com ausência de movimentação. Evitar animação de entrada longa e respeitar `prefers-reduced-motion`.

## 9. Biblioteca de componentes

Preferir componentes existentes (shadcn/ui, se for a stack efetiva), adaptando a base por tokens. Não duplicar implementação por módulo. Os nomes a seguir são contratos propostos; alinhar aos nomes reais do repositório.

| Componente | Regras visuais e funcionais |
|---|---|
| `AppShell` | Sidebar, topbar, content slot, skip link, scroll controlado |
| `PageHeader` | Título, descrição opcional, breadcrumb, ações e filtros responsivos |
| `Button` | Default primário, secondary, outline, ghost, destructive; ícone 16 px, gap 8 px, loading sem mudar largura |
| `Input`, `Textarea` | Label persistente, placeholder auxiliar, contorno, foco, erro abaixo e `aria-describedby` |
| `Select`, `Combobox` | Altura de input, item selecionado identificável, busca quando lista longa, teclado completo |
| `Checkbox`, `Radio`, `Switch` | Estado explícito, área de clique generosa, rótulo associado; switch para alteração imediata |
| `Card` | Base simples para superfícies não analíticas; variantes `default`, `subtle`, `featured`, `interactive` |
| `LayeredCard` | Primitiva analítica de duas camadas, com slots de cabeçalho, corpo e ações; seção 9.5 |
| `MetricCard` | Composição de `LayeredCard`; label e ícone no cabeçalho, valor tabular e contexto no corpo; suporta loading/empty |
| `ChartCard` | Composição de `LayeredCard`; título e ações no cabeçalho, descrição, legenda, estado e gráfico no corpo |
| `Badge` | Fundo tonal, texto legível, 12 px, altura aproximada 22–24 px; somente status/atributos relevantes |
| `DataTable` | Cabeçalho, filtros, ordenação, paginação, ações, seleção e empty/loading/error consistentes |
| `Dialog` | Confirmação ou edição pequena; título, descrição, foco contido, escape, retorno de foco |
| `Sheet` | Edição ou inspeção contextual quando não exigir navegação dedicada; scroll interno e footer estável |
| `Tabs` | Indicador ativo azul, sem bordas pesadas; navegação por teclado; URL quando estado deve persistir |
| `DropdownMenu` | Agrupamento de ações, ícones consistentes, destructive separado |
| `Tooltip` | Informação suplementar, não substituir label; delay curto, keyboard focus |
| `Toast` | Confirmação/erro transiente, status textual, ação de retry quando real, não único canal de erro |
| `EmptyState` | Ícone discreto, título, explicação objetiva e CTA pertinente |
| `Skeleton` | Mesma geometria final, sem brilho agressivo, reduz movimento conforme preferência |
| `ThemeToggle` | Claro/Escuro/Sistema, preferências persistidas, tema global |

### 9.1. Botões e estados

- Primário: `primary` + `primary-foreground`, sem gradiente obrigatório. Um por contexto de ação principal.
- Outline: fundo de card, `control-border`, texto principal; hover `surface-subtle`.
- Ghost: sem borda permanente; hover `accent`/`surface-subtle`.
- Destrutivo: fundo/contorno danger conforme variante e contraste; nunca confirmar exclusão crítica apenas com cor.
- Estados obrigatórios: default, hover, active, focus-visible, disabled, loading. Ações de envio devem impedir duplicidade durante processamento, mantendo feedback visível. Disabled deve usar aparência diferenciada sem apagar informação necessária.

### 9.2. Tabelas e listagens

- Toolbar: pesquisa, filtros, ações, exportação apenas se disponível, contagem e visão configurável se existir. Usar espaço responsivo sem empilhar dezenas de botões.
- Linhas padrão 48–52 px; compactas 40–44 px somente quando solicitado. Cabeçalho 40–44 px. Padding horizontal 12–16 px. Separadores horizontais leves, sem grade completa.
- Texto e datas à esquerda; valores, quantidades e percentuais à direita. Números tabulares. Evitar zebra forte; hover discreto. Não usar cor como único indicador de status.
- Colunas longas podem truncar com acesso ao conteúdo integral. Ações por linha em menu contextual, salvo operações frequentes que mereçam visibilidade direta.
- Ordenação indicada por seta, `aria-sort` e interação por teclado. Não reordenar inesperadamente enquanto usuário interage.
- Paginação e filtros preservados conforme comportamento existente. Foco de teclado e ações em scroll horizontal devem permanecer acessíveis. Usar tabela semântica real sempre que possível.

### 9.3. Formulários e operações financeiras

- Labels acima, descrições abaixo quando necessário, campos obrigatórios claros. Placeholder não substitui label.
- Colunas lado a lado somente se semanticamente relacionadas e houver largura suficiente (ex.: data e vencimento). Mobile em coluna única.
- Campos de moeda e data respeitam pt-BR e a modelagem existente; valores enviados não devem depender da string formatada. Preservar precisão decimal do backend.
- Validação próxima ao campo, resumo quando longo, foco no primeiro erro após submissão. Erro do servidor explicado sem limpar entradas válidas.
- `Cancelar` secundário; `Salvar`/`Registrar` primário; ações destrutivas isoladas. Operações irreversíveis precisam de confirmação adequada ao risco. Não criar confirmações para cada ação trivial.
- Em sheets, scroll interno e footer persistente sem cobrir campos focados. Para formulários extensos, preferir página própria.

### 9.4. Feedback, estados vazios e notificações

Distinguir ausência de dados, resultado vazio por filtro, acesso negado, erro de rede, carregamento inicial e atualização em background. Não exibir sucesso antes da confirmação da operação real. Para atualização, manter dados anteriores visíveis quando seguro e sinalizar atualização; não piscar a tela inteira. Mensagens em pt-BR, específicas e acionáveis; sem stack traces expostos ao usuário.

### 9.5. Layered Card — padrão visual obrigatório (referência Efferd LLC)

#### 9.5.1. Anatomia — Overlapping Layered Card (referência 4, Gross Revenue)

**Correção obrigatória v1.2:** a referência ampliada mostra a camada traseira MAIS ESTREITA e o painel frontal MAIS LARGO. O painel de conteúdo não está dentro do cabeçalho nem dentro de uma carcaça com borda perimetral. As duas superfícies são irmãs dentro de um wrapper invisível; a frontal cobre a parte inferior da traseira. O contorno traseiro desaparece por trás da frente, não acompanha as laterais nem a base do corpo.

```text
    ╭──────────────────────────────────────╮      ← camada traseira tonal
    │ [ícone] Receitas e despesas      [↗] │      ← cabeçalho recuado dos dois lados
 ╭──┴──────────────────────────────────────┴──╮   ← camada frontal SOBRE a traseira
 │                                            │   ← frente mais larga em ambos os lados
 │  R$ 55.547,00          R$ 80.029,00         │
 │                                            │
 │             gráfico / conteúdo             │
 │                                            │
 ╰────────────────────────────────────────────╯   ← somente uma borda na base
```

O desenho ASCII é esquemático: os cantos superiores frontais são arredondados e sua borda superior é contínua, inclusive na zona de sobreposição. A borda de baixo do cabeçalho fica oculta. Não desenhar uma linha de junção adicional.

| Propriedade | KPI | Painel analítico |
|---|---|---|
| Raio traseiro / frontal | 16 / 16 px | 16 / 16 px |
| Bordas | 1 px por superfície | 1 px por superfície |
| Recuo horizontal do cabeçalho | 4 px de cada lado | 4 px de cada lado |
| Sobreposição vertical | 12 px | 12 px |
| Altura visível do cabeçalho | mínimo 36 px | mínimo 44 px |
| Padding do cabeçalho | 8 px 14 px + sobreposição inferior | 10 px 18 px + sobreposição inferior |
| Corpo frontal | largura 100%; padding 16–20 px | largura 100%; padding 20–24 px; 16 px mobile |
| Gap entre cards | 12–16 px | 16–20 px |
| Sombra | apenas no painel frontal, sutil no light; nenhuma no dark | idem |

Os valores em CSS px são decisões de implementação proporcionais à imagem, não medições do CSS original (a escala da captura não foi fornecida). A quarta referência determina a relação geométrica: largura traseira menor, frente sobreposta, cantos arredondados independentes e ausência de moldura externa. A largura da frente define os limites do grid; nenhum elemento vaza lateralmente para o gap entre cards. Não usar padding no wrapper, `overflow: hidden`, borda externa no wrapper, nem recuar o corpo.

Dark: traseira mais clara que a frente. Light: traseira cinza-azulada suave e frente branca. A geometria é idêntica nos dois temas. A cor continua Precision Blue, sem copiar o gráfico monocromático nem alterar a semântica financeira. Não adicionar uma terceira moldura em gráficos, tabelas internas ou skeletons.

#### 9.5.2. Aplicação e conteúdo

- **KPIs:** todos os cinco cards do dashboard devem compartilhar a mesma anatomia, com cabeçalhos alinhados e valores tabulares. O KPI em destaque recebe somente cabeçalho tonal azul; o corpo permanece neutro. Não exibir reticências ou ações inexistentes.
- **Gráficos e widgets:** receitas/despesas, transações, despesas por categoria e movimentações por conta/usuário usam a mesma primitiva. Título e controles no cabeçalho; descrição, legenda, gráfico e totais no corpo. Preservar semântica e cores de séries financeiras; não adotar o monocromatismo da referência.
- **Outros módulos:** usar a variante em resumos financeiros, widgets de inteligência e painéis analíticos com cabeçalho próprio. Tabelas agrupadas podem usar o cabeçalho sobreposto quando houver toolbar/título, sem envolver cada linha em card. Cards simples de formulários, dialogs, popovers e blocos decorativos continuam com a base `Card` quando duas camadas não acrescentam hierarquia.
- **Estados:** loading, vazio e erro mantêm as duas superfícies sobrepostas; substituir somente o conteúdo frontal. Hover em cards interativos altera o contorno frontal discretamente, não desloca o corpo. Cards informativos não recebem cursor de clique. Ações de cabeçalho devem ter nome acessível e foco visível; nunca esconder uma ação essencial em hover.
- **Responsividade:** não remover a segunda borda em mobile. Permitir quebra de títulos e valores, manter a ordem semântica e usar `min-width: 0` em slots flex/grid. Cabeçalhos com ações podem crescer em altura. Tooltips, menus e focus rings não devem ser cortados pelo wrapper ou pela sobreposição; usar portais conforme os componentes existentes.

#### 9.5.3. Critério de fidelidade

Ao comparar com a quarta imagem, verificar que o cabeçalho começa 4 px mais para dentro em cada lado, o painel frontal o cobre em 12 px e apenas a frente desce até a base. As quatro curvas do painel frontal precisam ser perceptíveis. Reprovar qualquer versão com corpo recuado, moldura externa perimetral, cabeçalho de mesma largura, divisor horizontal isolado ou gap vertical. Validar a silhueta em ambos os temas e em mobile.

## 10. Iconografia e movimento

Usar uma única família de ícones lineares, preferencialmente Lucide se compatível com o projeto. Traço 1,75–2 px, alinhamento óptico centralizado, tamanho 18 px na sidebar, 16 px em controles e 20 px em cards. Evitar mesclar ícones preenchidos, de contorno, emojis e bibliotecas incompatíveis. SVGs decorativos usam `aria-hidden`; controles icon-only têm `aria-label`.

| Token | Duração | Uso |
|---|---:|---|
| motion-fast | 120 ms | Hover, focus e mudança de cor |
| motion-normal | 180 ms | Dropdown, tooltip, accordion pequeno |
| motion-slow | 240 ms | Sheet, modal, recolhimento de sidebar |

Easing `cubic-bezier(0.2, 0.8, 0.2, 1)`. Animar preferencialmente `opacity` e `transform`; para sidebar, transição de largura curta e sem jank se necessário. Não usar entrada em cascata em todo dashboard, hover que aumenta cards, bounce em botões, rolagem forçada ou parallax operacional. `prefers-reduced-motion: reduce` deve remover movimento não essencial, sem eliminar feedback de estado.

## 11. Implementação dos tokens — CSS de referência

A proposta utiliza CSS custom properties com valores HEX completos. Adotar **uma única convenção**. Se o projeto usa variáveis HSL sem função, migrar as referências de maneira consistente; não misturar `hsl(var(--primary))` com `#HEX`. Os exemplos são para CSS moderno; a integração com Tailwind/shadcn depende da versão instalada e dos arquivos reais.

```css
:root {
  color-scheme: light;
  --background: #F1F5F9;
  --foreground: #101D31;
  --card: #FFFFFF;
  --card-foreground: var(--foreground);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --surface-subtle: #F7F9FC;
  --surface-raised: #FFFFFF;
  --layered-shell: #E9EEF4;
  --layered-body: #FFFFFF;
  --layered-shell-border: #DCE4EE;
  --layered-body-border: #D3DEE9;
  --layered-header-foreground: #52637A;
  --layered-featured-shell: #E1F0FF;
  --layered-featured-foreground: #0B2948;
  --radius-layered-rear: 1rem;
  --radius-layered-front: 1rem;
  --layered-header-inset: 4px;
  --layered-overlap: 12px;
  --muted: #E9EEF4;
  --muted-foreground: #52637A;
  --border: #DCE4EE;
  --input: #A0AEC0;
  --control-border: #71849A;
  --primary: #1264B7;
  --primary-foreground: #FFFFFF;
  --primary-hover: #104F91;
  --secondary: #E9EEF4;
  --secondary-foreground: #263C55;
  --accent: #E1F0FF;
  --accent-foreground: #0B2948;
  --ring: #1264B7;
  --overlay: rgba(5, 15, 30, .48);
  --success: #166534;
  --success-surface: #E9F8EF;
  --warning: #92400E;
  --warning-surface: #FFF4DA;
  --danger: #B4233A;
  --danger-surface: #FDECEF;
  --destructive: #B4233A;
  --destructive-foreground: #FFFFFF;
  --info: #1264B7;
  --info-surface: #E1F0FF;
  --sidebar: #001026;
  --sidebar-foreground: #EAF0F8;
  --sidebar-muted: #ADC4E0;
  --sidebar-border: #233A55;
  --sidebar-accent: #102944;
  --sidebar-accent-foreground: #EAF0F8;
  --sidebar-primary: #B9DCFF;
  --sidebar-primary-foreground: #0B2948;
  --sidebar-ring: #93C5FD;
  --chart-income: #1264B7;
  --chart-expense: #B4233A;
  --chart-transfer: #7055BB;
  --chart-adjustment: #526B86;
  --chart-category-a: #B66A0A;
  --chart-category-b: #087F83;
  --chart-1: var(--chart-income);
  --chart-2: var(--chart-expense);
  --chart-3: var(--chart-transfer);
  --chart-4: var(--chart-adjustment);
  --chart-5: var(--chart-category-a);
  --radius: 0.625rem;
  --radius-card: 1rem;
  --radius-dialog: 1.25rem;
  --shadow-card: 0 1px 2px rgba(16,29,49,.035), 0 2px 8px rgba(16,29,49,.025);
  --shadow-popover: 0 8px 24px rgba(16,29,49,.12);
  --shadow-dialog: 0 24px 72px rgba(16,29,49,.18);
  --motion-fast: 120ms;
  --motion-normal: 180ms;
  --motion-slow: 240ms;
  --motion-easing: cubic-bezier(.2,.8,.2,1);
  --sidebar-width: 15.5rem;
  --sidebar-width-collapsed: 4.5rem;
  --header-height: 4rem;
  --page-padding: 1.5rem;
  --space-1: .25rem;
  --space-2: .5rem;
  --space-3: .75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --font-ui: var(--font-geist-sans, Inter), system-ui, sans-serif;
  --font-code: var(--font-geist-mono, ui-monospace), monospace;
}

.dark {
  color-scheme: dark;
  --background: #080B10;
  --foreground: #EAF0F8;
  --card: #0D1117;
  --surface-subtle: #111720;
  --surface-raised: #161C25;
  --layered-shell: #161C25;
  --layered-body: #0D1117;
  --layered-shell-border: #232D3A;
  --layered-body-border: #283442;
  --layered-header-foreground: #9CAABD;
  --layered-featured-shell: #142B46;
  --layered-featured-foreground: #B9DCFF;
  --muted: #1A222D;
  --muted-foreground: #9CAABD;
  --border: #232D3A;
  --input: #52637A;
  --control-border: #71849A;
  --primary: #60A5FA;
  --primary-foreground: #06101C;
  --primary-hover: #93C5FD;
  --secondary: #1A222D;
  --secondary-foreground: #DCE6F2;
  --accent: #142B46;
  --accent-foreground: #B9DCFF;
  --ring: #60A5FA;
  --overlay: rgba(0,0,0,.68);
  --success: #86EFAC;
  --success-surface: #102A1B;
  --warning: #FCD34D;
  --warning-surface: #32240F;
  --danger: #FCA5A5;
  --danger-surface: #32181E;
  --destructive: #FCA5A5;
  --destructive-foreground: #32181E;
  --info: #93C5FD;
  --info-surface: #142B46;
  --sidebar: #090E16;
  --sidebar-muted: #9CAABD;
  --sidebar-border: #202B38;
  --sidebar-accent: #141D29;
  --sidebar-primary: #142B46;
  --sidebar-primary-foreground: #B9DCFF;
  --sidebar-ring: #60A5FA;
  --chart-income: #60A5FA;
  --chart-expense: #F87171;
  --chart-transfer: #A78BFA;
  --chart-adjustment: #94A3B8;
  --chart-category-a: #FBBF24;
  --chart-category-b: #2DD4BF;
  --shadow-card: none;
  --shadow-popover: 0 8px 24px rgba(0,0,0,.35);
  --shadow-dialog: 0 24px 72px rgba(0,0,0,.55);
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-ui);
  -webkit-font-smoothing: antialiased;
}

.numeric {
  font-variant-numeric: tabular-nums lining-nums;
}

/* Aplicar em componentes interativos, preservando os estilos de foco existentes
   até que cada componente seja validado. */
:where(button, a, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.app-sidebar { --ring: var(--sidebar-ring); }

.ds-card {
  min-width: 0;
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}

/* Wrapper invisível; duas superfícies irmãs, com a frente sobre a traseira. */
.ds-layered-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  isolation: isolate;
  color: var(--foreground);
  /* Sem padding, border, background, radius ou shadow no wrapper. */
}
.ds-layered-header {
  box-sizing: border-box;
  position: relative;
  z-index: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .5rem;
  min-width: 0;
  min-height: calc(2.75rem + var(--layered-overlap));
  margin-inline: var(--layered-header-inset);
  padding: .625rem 1.125rem calc(.625rem + var(--layered-overlap));
  background: var(--layered-shell);
  border: 1px solid var(--layered-shell-border);
  border-radius: var(--radius-layered-rear);
  color: var(--layered-header-foreground);
}
.ds-layered-body {
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  margin-top: calc(-1 * var(--layered-overlap));
  background: var(--layered-body);
  border: 1px solid var(--layered-body-border);
  border-radius: var(--radius-layered-front);
  padding: var(--space-6);
  box-shadow: var(--shadow-card);
  color: var(--foreground);
}
.ds-layered-card[data-variant="metric"] .ds-layered-header {
  min-height: calc(2.25rem + var(--layered-overlap));
  padding: .5rem .875rem calc(.5rem + var(--layered-overlap));
}
.ds-layered-card[data-variant="metric"] .ds-layered-body {
  padding: var(--space-4);
}
.ds-layered-card[data-featured="true"] .ds-layered-header {
  background: var(--layered-featured-shell);
  color: var(--layered-featured-foreground);
}
/* Não cortar overflow. Menus/tooltips devem usar portal; o padding inferior
   reserva a área sobreposta para que o corpo não cubra controles do cabeçalho. */
.ds-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--space-4);
}

@media (max-width: 767px) {
  :root { --page-padding: 1rem; }
  .ds-layered-body { padding: var(--space-4); }
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-fast: 0ms;
    --motion-normal: 0ms;
    --motion-slow: 0ms;
  }
  html { scroll-behavior: auto !important; }
  /* Componentes com animações próprias devem consumir esses tokens ou
     desativar explicitamente as animações não essenciais. */
}
```

### 11.1. Mapeamento Tailwind/shadcn (exemplo Tailwind v4)

Se a aplicação usa Tailwind v4, mapear os tokens no stylesheet global com `@theme inline`. Manter o mapeamento existente para demais utilitários; o trecho não é uma substituição cega do arquivo atual.

```css
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-muted: var(--sidebar-muted);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-chart-income: var(--chart-income);
  --color-chart-expense: var(--chart-expense);
  --color-surface-subtle: var(--surface-subtle);
  --color-surface-raised: var(--surface-raised);
  --color-layered-shell: var(--layered-shell);
  --color-layered-body: var(--layered-body);
  --color-layered-shell-border: var(--layered-shell-border);
  --color-layered-body-border: var(--layered-body-border);
  --color-layered-header-foreground: var(--layered-header-foreground);
  --color-layered-featured-shell: var(--layered-featured-shell);
  --color-layered-featured-foreground: var(--layered-featured-foreground);
  --color-control-border: var(--control-border);
  --color-primary-hover: var(--primary-hover);
  --color-success: var(--success);
  --color-success-surface: var(--success-surface);
  --color-warning: var(--warning);
  --color-warning-surface: var(--warning-surface);
  --color-danger: var(--danger);
  --color-danger-surface: var(--danger-surface);
  --color-info: var(--info);
  --color-info-surface: var(--info-surface);
  --radius-lg: var(--radius);
  --radius-xl: var(--radius-card);
  --radius-2xl: var(--radius-dialog);
  --font-sans: var(--font-ui);
  --font-mono: var(--font-code);
}
```

Em Tailwind v3, usar `theme.extend.colors` no arquivo de configuração e mapear para `var(--token)` conforme convenção do projeto. Se precisar de utilitários de opacidade, escolher formato de canais CSS compatível com a versão. Evitar valores literais como `bg-[#...]`, `text-blue-500` e `dark:bg-black` em componentes de negócio; usar tokens semânticos (`bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`). Cor de uma série deve vir de token de gráfico, não de botão.

### 11.2. Exemplo React — LayeredCard, MetricCard e ChartCard

Composição ilustrativa que consome o CSS da seção 11. Adaptar ao componente compartilhado real; não acumular padding e bordas de uma base shadcn `Card` sobre o wrapper. Header e body são irmãos; não envolver o body dentro do header. Manter heading level adequado à página.

```tsx
import type { ReactNode } from 'react'

type LayeredCardProps = {
  title: string
  icon?: ReactNode
  actions?: ReactNode
  children: ReactNode
  variant?: 'metric' | 'chart'
  featured?: boolean
}

export function LayeredCard({
  title, icon, actions, children, variant = 'chart', featured = false,
}: LayeredCardProps) {
  return (
    <section className="ds-layered-card" data-variant={variant} data-featured={featured}>
      <header className="ds-layered-header">
        <div className="flex min-w-0 items-center gap-2">
          {icon && <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">{icon}</span>}
          <h3 className="min-w-0 break-words text-sm font-medium">{title}</h3>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </header>
      <div className="ds-layered-body">{children}</div>
    </section>
  )
}

type MetricCardProps = Omit<LayeredCardProps, 'children' | 'variant'> & {
  value: string
  detail?: ReactNode
}

export function MetricCard({ value, detail, ...props }: MetricCardProps) {
  return (
    <LayeredCard {...props} variant="metric">
      <p className="numeric break-words text-[1.75rem] font-semibold leading-tight tracking-tight text-foreground">
        {value}
      </p>
      {detail && <div className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</div>}
    </LayeredCard>
  )
}

export function ChartCard({ children, ...props }: Omit<LayeredCardProps, 'variant'>) {
  return <LayeredCard {...props} variant="chart">{children}</LayeredCard>
}
```

Usar `actions` apenas para controles reais, como menu de opções ou expansão quando suportada. Em `detail`, aplicar tokens de status e texto explícito segundo a regra de negócio; não inferir tendência pela cor. Evitar envolver um `LayeredCard` em outro `Card`, pois isso cria uma moldura perimetral que contradiz a referência. O wrapper é invisível e a frente tem largura total. Garantir que a biblioteca de gráficos não aplique um fundo opaco diferente do painel interno.

## 12. Gerenciamento de tema

### 12.1. Experiência do usuário

Disponibilizar no menu de perfil (ou área de preferências) três modos: Claro, Escuro e Sistema. Mostrar ícone e rótulo textual. O padrão sugerido é Sistema; o usuário pode alterar manualmente. Persistir escolha localmente e, se já houver mecanismo de preferências por conta, sincronizar via backend sem criar dependência para renderização inicial.

### 12.2. Regras técnicas

- Tema deve ser resolvido no elemento `html`, por classe `.dark` (ou convenção já existente, escolhida de forma única).
- Em Next.js com App Router, usar provider cliente integrado à raiz. Se já existir solução, reutilizá-la. `next-themes` é uma opção, não uma dependência obrigatória.
- Evitar flash de tema (FOUC) e divergência de hidratação. Aplicar preferência antes da primeira pintura via mecanismo apropriado ao provider e à política CSP do projeto.
- Caso usar `next-themes`, exemplo de configuração: `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`. Renderizar o seletor somente após resolver estado cliente quando necessário; reservar espaço para evitar layout shift. `suppressHydrationWarning` apenas no `html` quando justificado pela estratégia do provider; não ocultar erros de hidratação genéricos.
- Todas as superfícies, overlays, portais, scrollbars nativas, SVGs e gráficos devem atualizar junto ao tema. Não manter canvas com cor antiga. Para bibliotecas SVG, preferir `var(--chart-income)` se suportado; para canvas, resolver tokens com `getComputedStyle(document.documentElement)` no cliente e atualizar ao trocar tema, sem loops de renderização.
- Não armazenar a preferência somente no estado efêmero de página. Não vincular escolha de tema a dados de outro workspace ou usuário inadvertidamente.

## 13. Autenticação e demais módulos

### 13.1. Login e cadastro

Aplicar o espírito da Synapse mais livremente aqui: fundo limpo, gradiente radial azul muito discreto, logotipo original, título claro, formulário com largura 360–420 px, labels, contraste e foco. Em telas grandes, painel institucional opcional com composição visual sóbria; em mobile, priorizar formulário e marca. Nunca usar arte decorativa como fundo de inputs. Prever recuperação de senha e estados já suportados, sem inventar fluxo de autenticação.

### 13.2. Financeiro

Contas, transações, contas a pagar/receber, fluxo de caixa e orçamentos compartilham `PageHeader`, `FilterBar`, `DataTable`, `StatusBadge`, `MoneyValue`, `FormField` e `EmptyState`. Saldo, competência, vencimento, status e ações seguem as regras semânticas financeiras. Assegurar consistência de moeda, datas e alinhamento.

### 13.3. Comercial, inteligência, automações e administração

Aplicar a mesma shell, hierarquia de títulos, cards, tabelas, formulários, menus e estados. Para editores de fluxo, se existentes, usar canvas em superfície neutra, nodes com raio e borda do sistema, seleção acessível e conexões distinguíveis; não inventar ferramentas. Para gráficos adicionais, aplicar mapeamento de séries e leitura acessível. Configurações devem agrupar campos por finalidade, com navegação e permissões existentes. Áreas de administração não ganham outra identidade visual.

## 14. Arquitetura de frontend sugerida

Exemplo compatível com uma organização Next.js/React. Ajustar ao repositório existente, sem renomear pastas ou rotas apenas para replicar a sugestão.

```text
app/
  globals.css                    # tokens e estilos globais
  layout.tsx                     # provider de tema, fontes e metadados
  (authenticated)/               # shell compartilhada e rotas existentes
components/
  ui/                            # primitivas shadcn ou equivalentes, incluindo LayeredCard
  layout/                        # AppShell, Sidebar, Topbar, PageHeader
  shared/                        # FilterBar, EmptyState, StatusBadge, MoneyValue
  finance/                       # MetricCard, ChartCard e componentes financeiros
  theme/                         # ThemeProvider, ThemeToggle
lib/
  format/                        # moeda, data, números e percentuais
  charts/                        # mapeamento semântico de séries e helpers
```

Se houver design system existente, evoluí-lo incrementalmente. Não criar wrappers sem necessidade. Usar composição e variantes em vez de condicionais de tema repetidas. Manter tipagem, interfaces e acessibilidade dos componentes-base. Centralizar decisões visuais; não alterar backend, banco, autenticação, tenancy, endpoints ou regras financeiras nesta iniciativa.

## 15. Acessibilidade, desempenho e internacionalização

- Meta WCAG 2.2 AA: contraste, foco visível não obscurecido, nome/role/valor de controles, ordem de tabulação, skip link e interação sem mouse. Alvos interativos de pelo menos 24 × 24 CSS px ou exceções aplicáveis; preferir 44 × 44 em touch.
- Validar zoom 200%, reflow em 320 CSS px quando aplicável, textos longos, menus e dialogs. Tabelas/visualizações que exigem 2D podem ter scroll local.
- Preservar foco ao fechar overlay ou excluir elemento; anunciar resultados relevantes via `aria-live` sem narrar atualizações excessivas. Dialogs com focus trap e título associado.
- Usar HTML semântico: `nav`, `main`, headings ordenados, `button` para ações, `a` para links e `table` para dados tabulares.
- Formatação em `pt-BR`; respeitar timezone e precisão do domínio. Não converter datas financeiras somente para facilitar exibição. Preferir funções centralizadas de moeda, data e percentual.
- Usar fontes locais/otimizadas e apenas pesos necessários; carregar gráficos pesados sob demanda quando pertinente. Evitar efeitos caros, layout thrashing e animações de mount em massa.
- Skeletons devem evitar CLS; medir desempenho real antes/depois (LCP, INP, CLS) quando houver ambiente instrumentado. Não alegar melhoria percentual sem medição.

## 16. Antipadrões — não implementar

- Simular o Layered Card com mera divisória horizontal, corpo recuado dentro de carcaça, cabeçalho de mesma largura que a frente, gap vertical, bordas quadradas no topo do corpo, sombra dupla ou moldura perimetral no wrapper.
- Copiar a landing page literalmente: navbar flutuante, serifas em valores, vazios enormes e brilho neon em todo dashboard.
- Recriar o light atual com azul em todos os cards, sidebar contornada em excesso e sombras pesadas.
- Usar branco puro em todo fundo claro sem hierarquia ou preto puro em todas as superfícies dark sem distinção.
- Inverter automaticamente as cores da imagem para criar tema dark.
- Usar valores de HEX aleatórios por página, CSS inline de tema ou regras dark duplicadas por componente.
- Misturar cores semânticas, ocultar números em tooltip, desenhar gráficos 3D, suavizar curvas de forma enganosa.
- Usar múltiplos CTAs primários competindo, controles sem rótulo, ícones decorativos em excesso ou labels ilegíveis.
- Alterar dados reais para reproduzir a imagem; hardcode de valores, nomes, períodos e contagens de demonstração.
- Reescrever fluxos funcionais, APIs ou permissões sem solicitação; substituir uma rota ou funcionalidade existente por mock.

## 17. Plano de implementação incremental

| Fase | Escopo | Entregável / condição de saída |
|---|---|---|
| 0 — Inventário | Stack, versão Tailwind, componentes, rotas, tema atual, gráficos, tokens | Mapa de arquivos, capturas de baseline light/dark e lista de riscos |
| 1 — Fundação | Tokens CSS, tipografia, provider, tema Sistema, primitives | Componentes-base e LayeredCard em ambos os temas, sem flash de tema conhecido |
| 2 — Shell | Sidebar, topbar, navegação, cabeçalho, layout responsivo | Rotas existentes intactas, navegação e perfil acessíveis |
| 3 — Dashboard | KPIs, filtros, ações, 5 gráficos e estados | Comparação visual lado a lado com baseline; mesmos dados e comportamentos |
| 4 — Módulos | Listagens, tabelas, formulários, dialogs, sheets, feedback | Padrões reutilizados nos módulos reais, sem duplicação desnecessária |
| 5 — QA | Regressão visual, a11y, responsividade, fluxo funcional, desempenho | Evidências e correções das divergências; revisão para merge |

Não substituir globalmente todas as classes antes de auditar o impacto. Em cada etapa, revisar diferenças de comportamento, testar rotas existentes e limitar alterações ao escopo visual. Caso haja mudança funcional necessária, registrar separadamente para aprovação.

## 18. Checklist de aceite e revisão visual

### Fundação e temas
- [ ] Light e dark representam a mesma identidade e mantêm layout equivalente.
- [ ] Claro/Escuro/Sistema persistem corretamente após reload e navegação.
- [ ] Não há flash perceptível de tema, portal com tema incorreto ou erro de hidratação relacionado.
- [ ] Primitivas usam tokens semânticos; sem novos hex hardcoded em páginas de negócio.
- [ ] Todos os estados reais de texto/controle satisfazem os critérios de contraste aplicáveis.

### Dashboard e densidade
- [ ] Alinhamento dos cards KPI, valores legíveis, sinais e formatação pt-BR preservados.
- [ ] Todos os KPIs e widgets analíticos usam a mesma primitiva LayeredCard, com cabeçalho tonal mais estreito e painel frontal mais largo sobreposto.
- [ ] Cabeçalho recuado 4 px por lado; frente com largura total e sobreposição de 12 px; quatro cantos frontais arredondados; borda traseira inferior oculta; nenhuma moldura perimetral no wrapper. Verificar light e dark, sem gap vertical ou sombra dupla.
- [ ] Destaque azul restrito ao cabeçalho do KPI selecionado; conteúdo neutro e legível.
- [ ] Cabeçalhos longos, menus, tooltips, loading, empty e error não deformam a dupla camada nem cortam foco.
- [ ] Um CTA primário por contexto, filtros visíveis e seleção de workspace funcional.
- [ ] Gráficos não perdem informações, legendas ou precisão; tooltip e estados de dados disponíveis.
- [ ] Bordas, raio, sombras, espaçamento e iconografia consistentes.
- [ ] Sem truncamento de valores monetários, títulos essenciais ou ações de navegação.

### Responsividade e interação
- [ ] Capturas em ambos os temas a 1440×900, 1920×1080, 1280×800, 1024×768, 768×1024 e 390×844 CSS px; verificar também reflow a 320 px.
- [ ] Testar sidebar expandida, recolhida e drawer; menu de perfil, filtros e popovers.
- [ ] Teclado: Tab/Shift+Tab, Enter/Space, Escape e navegação de menus conforme padrão do componente.
- [ ] Focus visível, leitores de tela, zoom, touch e reduced-motion.
- [ ] Loading, empty, error, disabled, success, warning e atualização de dados.

### Regressão funcional
- [ ] Dados e totais exibidos antes/depois coincidem para o mesmo workspace, período e filtros.
- [ ] Criar venda/despesa, visualizar contas e transações, filtrar, editar e navegar conforme workflows existentes.
- [ ] Nenhuma alteração não autorizada de regras de negócio, permissões, endpoints ou tenant isolation.
- [ ] Executar lint, typecheck, build e testes existentes; realizar testes de regressão visual/funcional conforme infraestrutura disponível.

### Critério de qualidade visual final
A primeira impressão deve remeter à organização da HourTech e ao refinamento da Synapse e à construção em duas camadas da Efferd LLC, sem parecer uma landing page aplicada sobre um dashboard. Comparar capturas com as referências e revisar hierarquia, alinhamento, ritmo de espaçamento, densidade, contraste, bordas, elevação, consistência dos componentes e legibilidade dos gráficos. Não aprovar apenas pela aparência de uma tela isolada: os padrões precisam funcionar no produto inteiro e com dados reais extensos.

## 19. Instrução operacional para agente de implementação

Ao receber este `design.md` juntamente com o código do produto:

1. Leia o documento integralmente e faça inventário dos estilos e componentes existentes. Identifique stack e versões reais, sem presumir que o exemplo CSS se aplica diretamente.
2. Preserve toda funcionalidade, semântica, rotas, dados, permissões e identidade HourTech. Não crie mocks no lugar de features reais.
3. Implemente os tokens de light/dark e a fundação primeiro. Implemente a primitiva LayeredCard e migre MetricCard/ChartCard para ela, conforme seção 9.5. Atualize componentes compartilhados antes de páginas isoladas.
4. Aplique shell e dashboard conforme a hierarquia proposta. Migre os demais módulos para as mesmas primitivas, mantendo densidade operacional.
5. Se houver conflito com implementação atual, prefira compatibilidade funcional e documente a decisão. Não introduza dependências novas sem justificar.
6. Execute a checklist e compare capturas reais em light/dark e diferentes larguras. Verifique contraste calculado e comportamento interativo, não apenas screenshots.
7. Ao concluir, entregue resumo de arquivos alterados, componentes migrados, decisões de design, testes executados, evidências visuais e limitações. Não declare aprovação visual ou funcional sem validação real.

**Definition of Done:** o design system está centralizado, os temas são coerentes, as telas reais continuam funcionais, as operações financeiras permanecem legíveis e todas as verificações relevantes foram executadas ou tiveram impedimentos explicitamente registrados.

---

**Status desta especificação:** proposta baseada nas quatro imagens fornecidas (a quarta prevalece na geometria dos cards); não houve acesso ao código-fonte, execução do SaaS, confirmação de fontes instaladas, validação da biblioteca de gráficos ou QA de uma implementação real. Tokens e exemplos precisam ser integrados e testados na stack efetiva.
