# ARCHITECTURE.md — Arquitetura e diretrizes de desenvolvimento

> **Escopo:** frontend do SaaS de gestão, baseado em Next.js App Router e TypeScript.
> **Arquitetura oficial proposta:** Hybrid Feature-Based Architecture (arquitetura híbrida orientada a módulos de negócio).
> **Público:** agentes de IA, desenvolvedores e revisores de código.
> **Objetivo:** garantir que novas funcionalidades sejam construídas de maneira consistente, modular, segura, testável e alinhada ao Design System.

Este documento é um contrato de desenvolvimento. Leia-o integralmente antes de criar, alterar, mover ou remover arquivos. As árvores e exemplos representam o padrão desejado, não uma declaração de que os arquivos, bibliotecas ou scripts já existem. Inspecione o repositório e confirme as versões e convenções reais antes de executar uma tarefa.

## 1. Instruções obrigatórias para agentes

- **DEVE** respeitar as fronteiras arquiteturais, o escopo da tarefa e as convenções deste documento.
- **DEVE** consultar instruções adicionais do repositório (`AGENTS.md` da raiz e locais, README, documentação técnica e `docs/DESIGN.md`, quando aplicável). Instruções mais específicas aplicam-se ao respectivo escopo, sem contrariar requisitos de segurança.
- **DEVE** investigar implementações semelhantes e reutilizar componentes, contratos e padrões existentes antes de criar abstrações novas.
- **DEVE** preservar alterações locais do usuário e funcionalidades não relacionadas à tarefa.
- **DEVE** verificar os fluxos de dados, permissões, isolamento de tenants e impactos em outros módulos quando pertinentes.
- **NÃO DEVE** alterar versões, adicionar dependências, migrar arquitetura, mudar contratos públicos ou introduzir tecnologias sem necessidade demonstrável e autorização quando houver impacto relevante.
- **NÃO DEVE** criar arquivos vazios, camadas artificiais, mocks em produção ou abstrações especulativas apenas para reproduzir a árvore de referência.
- **NÃO DEVE** suprimir erros de tipagem, lint ou testes para aparentar que uma implementação funciona.
- **NÃO DEVE** fazer commit, push, abrir PR, aplicar migrações em ambientes compartilhados ou executar deploy sem autorização explícita.
- Quando uma decisão relevante não estiver definida, adote a alternativa mínima, reversível e compatível com o projeto; registre a decisão. Se envolver risco de perda de dados, segurança ou mudanças irreversíveis, solicite autorização antes de executar.

### Ordem de execução

1. Leia as instruções do projeto e o escopo da solicitação.
2. Inspecione `package.json`, lockfile, `tsconfig.json`, configurações Next.js, estrutura de `src/` e módulos relacionados.
3. Identifique o domínio proprietário da funcionalidade e os contratos já existentes.
4. Planeje o conjunto mínimo de alterações e as validações necessárias.
5. Implemente respeitando as fronteiras de dependência.
6. Revise o diff, valide os fluxos e execute os checks disponíveis.
7. Informe arquivos alterados, decisões, verificações realizadas, limitações e pendências.

## 2. Stack e princípios

| Tecnologia            | Responsabilidade                                                         |
| --------------------- | ------------------------------------------------------------------------ |
| Next.js App Router    | Roteamento, layouts, renderização, Route Handlers e recursos server-side |
| React                 | Composição de interfaces e interatividade                                |
| TypeScript            | Tipagem estática e contratos                                             |
| Tailwind CSS          | Estilização com tokens semânticos                                        |
| shadcn/ui             | Primitivos de interface e Design System                                  |
| Axios                 | Transporte HTTP quando adotado pelo projeto                              |
| React Hook Form + Zod | Formulários e validação quando adotados                                  |
| Zustand               | Estado cliente compartilhado quando necessário                           |

A stack acima é a referência de trabalho. Não instale automaticamente bibliotecas ausentes. Use o mecanismo de autenticação, backend, cache, testes e gerenciamento de dependências que o repositório efetivamente utiliza. A arquitetura não depende de um provedor de backend específico.

Princípios: alta coesão por domínio, baixo acoplamento, responsabilidade única, composição, segurança por padrão, simplicidade e evolução incremental. Não transforme o frontend em uma réplica da arquitetura do backend; use somente as camadas necessárias.

## 3. Estrutura oficial do projeto

```text
project/
├── AGENTS.md
├── docs/
│   ├── ARCHITECTURE.md           # Contrato arquitetural
│   └── DESIGN.md                 # Design System, quando existente
├── public/                       # Arquivos estáticos públicos do Next.js
│   ├── images/
│   └── icons/
├── src/
│   ├── app/                      # Routing e entrypoints Next.js
│   ├── api/                      # Infraestrutura HTTP compartilhada
│   ├── assets/                   # Assets importáveis pelo código
│   ├── components/               # Componentes globais e Design System
│   ├── config/                   # Configurações tipadas
│   ├── constants/                # Constantes globais
│   ├── contexts/                 # React Context compartilhado
│   ├── hooks/                    # Hooks genéricos compartilhados
│   ├── lib/                      # SDKs, adaptadores e integrações
│   ├── modules/                  # Funcionalidades e domínios de negócio
│   ├── providers/                # Composição de providers globais
│   ├── services/                 # Serviços transversais, independentes de domínio
│   ├── stores/                   # Estado cliente global
│   ├── styles/                   # CSS global, tokens e temas
│   ├── types/                    # Tipos genuinamente compartilhados
│   └── utils/                    # Funções utilitárias puras e genéricas
├── .env.example                  # Nomes de variáveis e exemplos não sensíveis
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
└── tsconfig.json
```

Não crie todos os diretórios de uma vez. Introduza uma pasta apenas quando tiver uma responsabilidade concreta. Preserve os arquivos de configuração existentes, inclusive suas extensões e nomes reais.

### 3.1. Responsabilidade e limites de cada diretório

| Diretório         | Deve conter                                                             | Não deve conter                                                       |
| ----------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `public/`         | Imagens, ícones, fontes e outros arquivos públicos                      | Segredos, dados privados, páginas React                               |
| `src/app/`        | Rotas, layouts, metadata, boundaries, Route Handlers e composição       | Implementações extensas de telas e regras de domínio                  |
| `src/api/`        | HTTP client, interceptors, normalização de erros de transporte          | Componentes, estado de UI, endpoints Next.js, serviços de domínio     |
| `src/assets/`     | Imagens e recursos importados por módulos                               | Rotas, lógica de negócio                                              |
| `src/components/` | UI reutilizável, layouts, feedback, navegação e componentes genéricos   | Componentes que dependem de regras de um domínio específico           |
| `src/config/`     | Configuração, validação de env e parâmetros técnicos                    | Credenciais fixas, funções de negócio                                 |
| `src/constants/`  | Valores estáveis e transversais                                         | Constantes que pertencem exclusivamente a um módulo                   |
| `src/contexts/`   | Contexts genéricos, contratos e hooks de consumo associados             | Cópias de stores, dados remotos indiscriminados                       |
| `src/hooks/`      | Hooks independentes de domínio                                          | `useCustomers`, `useInvoices` e outros hooks de negócio               |
| `src/lib/`        | Instâncias de SDKs e integração com bibliotecas externas                | Fluxos de negócio ou duplicação do HTTP client                        |
| `src/modules/`    | Tudo o que pertence a cada domínio                                      | Componentes genéricos duplicados ou infraestrutura global             |
| `src/providers/`  | Composição de providers e configuração do runtime React                 | Regras de domínio e inicialização desnecessária de estado             |
| `src/services/`   | Serviços transversais, por exemplo telemetria ou notificações genéricas | Serviços CRUD de um domínio específico                                |
| `src/stores/`     | Estado cliente transversal, por exemplo preferências de UI              | Cópias indiscriminadas de dados remotos ou estado local de formulário |
| `src/styles/`     | Tokens, temas e estilos globais                                         | CSS duplicado por tela                                                |
| `src/types/`      | Contratos compartilhados, como paginação genérica                       | Tipos exclusivos de um domínio                                        |
| `src/utils/`      | Funções puras, formatação e transformações genéricas                    | I/O, hooks, regras de domínio e efeitos colaterais ocultos            |

### 3.2. Como decidir onde um arquivo pertence

- É uma rota, layout ou convenção do framework? `src/app/`.
- É específico de clientes, financeiro ou outro domínio? `src/modules/<domain>/`.
- É uma interface reutilizável e independente de domínio? `src/components/`.
- É infraestrutura de comunicação HTTP? `src/api/`.
- É integração com SDK externo? `src/lib/`.
- É uma função genérica e pura? `src/utils/`.
- É um hook genérico? `src/hooks/`.
- É um estado exclusivo de uma tela? Mantenha-o local à tela ou ao componente.

Em caso de dúvida, mantenha o código no módulo proprietário até existir reutilização concreta. Não promova código de domínio para uma pasta global apenas porque poderia ser reutilizado no futuro.

## 4. App Router — camada de entrada

```text
src/app/
├── (private)/
│   ├── dashboard/page.tsx
│   ├── customers/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── financial/page.tsx
│   ├── settings/page.tsx
│   └── layout.tsx
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── forgot-password/page.tsx
│   └── layout.tsx
├── (public)/
│   ├── terms/page.tsx
│   └── privacy/page.tsx
├── api/                         # Apenas se houver endpoints próprios
│   └── health/route.ts
├── layout.tsx
├── page.tsx
├── loading.tsx
├── error.tsx
└── not-found.tsx
```

- `(private)` agrupa rotas autenticadas; `(auth)` agrupa fluxos de autenticação; `(public)` agrupa páginas públicas. Os parênteses não aparecem na URL.
- `src/app/(private)/customers/page.tsx` atende `/customers`, não `/private/customers`.
- Não declare a mesma URL em dois grupos distintos. Se `/` estiver em `app/page.tsx`, não duplique a rota em outro grupo.
- `public/` na raiz é para arquivos estáticos; `src/public/` não cria páginas públicas nem publica arquivos automaticamente.
- Preserve o layout raiz e use layouts de grupo para compor shells de navegação e autenticação.
- Utilize `loading.tsx`, `error.tsx`, `not-found.tsx`, metadata, `generateMetadata`, `route.ts` e demais convenções quando necessárias e conforme a versão instalada.
- `error.tsx` é um Client Component; não marque todo o layout ou toda a árvore como client por conveniência.
- Use `next/link` e APIs de `next/navigation`, não um segundo roteador client-side.
- Utilize `proxy.ts` ou `middleware.ts` conforme a versão instalada e o padrão existente, se necessário. Não trate esse mecanismo como a única barreira de autorização.

### 4.1. Páginas devem ser finas

Uma página é um adaptador entre a URL e o módulo. Pode resolver parâmetros, sessão, metadata, redirects, dados iniciais server-side e composição da tela. Não deve implementar CRUD, concentrar regras de negócio ou conter centenas de linhas de JSX de domínio.

```tsx
// src/app/(private)/customers/page.tsx
import { CustomersScreen } from "@/modules/customers";

export default function CustomersPage() {
  return <CustomersScreen />;
}
```

Para páginas dinâmicas, adapte a assinatura de `params` e `searchParams` à versão do Next.js instalada. Valide parâmetros não confiáveis e use `notFound()` quando apropriado. Não duplique a lógica da tela entre rotas.

### 4.2. Autenticação e autorização

O nome `(private)` não implementa segurança. O layout privado pode compor o shell e fazer uma verificação inicial de sessão, mas não substitui a validação próxima ao acesso aos dados. Valide identidade, tenant, permissões e propriedade do recurso no backend ou na camada server-side que efetivamente controla o acesso. Route Handlers e Server Actions devem realizar suas próprias verificações quando manipulam dados protegidos. Esconder um botão na UI não autoriza nem protege uma operação.

## 5. Módulos de negócio — núcleo da arquitetura

```text
src/modules/
├── auth/
├── dashboard/
├── customers/
├── financial/
├── subscriptions/
├── users/
├── workspaces/
└── settings/
```

Os nomes são exemplos de domínios, não uma lista de funcionalidades obrigatórias. Antes de criar um novo módulo, confirme se já existe um módulo proprietário. Um módulo não deve ser criado para cada botão, rota ou modal. Agrupe capacidades coesas de negócio.

### 5.1. Anatomia de um módulo

```text
src/modules/customers/
├── components/
│   ├── customer-card.tsx
│   ├── customer-table.tsx
│   ├── customer-form.tsx
│   └── customer-filters.tsx
├── screens/
│   ├── customers-screen.tsx
│   └── customer-details-screen.tsx
├── hooks/
│   ├── use-customers.ts
│   └── use-customer.ts
├── services/
│   ├── customer.service.ts
│   └── customer.server.ts          # Opcional: operações exclusivas do servidor
├── schemas/
│   └── customer.schema.ts
├── stores/
│   └── customer.store.ts
├── types/
│   └── customer.types.ts
├── constants/
│   └── customer.constants.ts
├── utils/
│   └── customer.mapper.ts
└── index.ts                      # API pública, segura para seu público consumidor
```

| Camada        | Responsabilidade                                                          |
| ------------- | ------------------------------------------------------------------------- |
| `screens/`    | Compor uma experiência de tela e coordenar componentes do domínio         |
| `components/` | Componentes visuais específicos do domínio                                |
| `hooks/`      | Orquestração de interatividade, consulta, mutação e estado cliente        |
| `services/`   | Operações de negócio do frontend, adaptação de contratos e acesso a dados |
| `schemas/`    | Validação e parsing de entradas e contratos quando aplicável              |
| `stores/`     | Estado cliente que precisa ser compartilhado dentro do módulo             |
| `types/`      | Entidades, DTOs, inputs, outputs e tipos específicos                      |
| `constants/`  | Constantes do domínio                                                     |
| `utils/`      | Mapeamento e funções puras específicas do domínio                         |
| `index.ts`    | Exportação explícita da interface pública do módulo                       |

São opcionais todas as subpastas que não forem necessárias. Um módulo simples pode possuir apenas `screens/`, `components/` e `index.ts`. Um módulo pode ter outras pastas justificadas, como `actions/` ou `tests/`, respeitando os padrões existentes.

### 5.2. Fronteiras entre módulos e API pública

- Consumidores externos importam apenas a interface pública do módulo, normalmente `@/modules/customers`.
- Arquivos internos de um módulo usam imports relativos ou aliases internos consistentes; não importam o próprio `index.ts` para evitar ciclos.
- Não exponha todos os arquivos via `export *`. Exporte somente os contratos realmente públicos.
- Não misture exports client-safe e server-only no mesmo barrel. Use uma entrada explícita como `@/modules/customers/server` para exports exclusivos do servidor, se necessário, com `import "server-only"` onde aplicável.
- Use `import type` para dependências exclusivamente de tipo.
- Módulos podem consumir a API pública de outro módulo quando houver uma dependência legítima e unidirecional. Evite acoplamento por estruturas internas. Se dois módulos passarem a depender um do outro, reorganize a composição ou extraia um contrato compartilhado sem regras de domínio conflitantes.

```tsx
// src/modules/customers/index.ts
export { CustomersScreen } from "./screens/customers-screen";
export type { Customer } from "./types/customer.types";
```

```tsx
// Permitido: consumidor externo
import { CustomersScreen } from "@/modules/customers";

// Evitar: consumidor externo acessando implementação interna
// import { CustomerTable } from "@/modules/customers/components/customer-table";
```

### 5.3. Matriz de dependências

| Origem                                   | Pode depender de                                                                       | Não deve depender de                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `app`                                    | módulos públicos, componentes compartilhados, providers, código server-side apropriado | implementação interna de módulos sem contrato explícito |
| `modules/*/screens`                      | componentes, hooks, services e contratos do próprio domínio, UI global                 | arquivos de rota ou layouts concretos do `app`          |
| `modules/*/components`                   | UI compartilhada, tipos e hooks apropriados                                            | screens, rotas ou componentes internos de outro módulo  |
| `modules/*/hooks`                        | services, stores, schemas, types e hooks genéricos                                     | screens, componentes visuais, `app`                     |
| `modules/*/services`                     | api, lib, schemas, types, utils                                                        | React UI, hooks, stores de interface, `app`             |
| `components`                             | UI, hooks e utilitários genéricos, contratos compartilhados                            | módulos específicos de negócio ou `app`                 |
| `api`, `lib`, `config`, `utils`, `types` | infraestrutura/contratos de nível compatível                                           | módulos de negócio, screens, componentes, `app`         |

Um layout ou provider global que precise compor funcionalidades de domínio deve ser montado na camada `app` ou em um adaptador de composição explícito; não inverta dependências criando imports ocultos de módulos em componentes genéricos. A configuração de navegação pode receber itens por props para manter Sidebar e Header independentes de domínio.

```mermaid
flowchart TD
    R[App Router / entrypoints] --> P[Screens de domínio]
    P --> C[Componentes de domínio]
    P --> H[Hooks / orquestração client-side]
    P --> S[Services server-side quando necessário]
    C --> H
    C --> U[UI compartilhada]
    H --> D[Services de domínio]
    H --> T[Estado cliente]
    D --> I[API / Lib]
    S --> I
    I --> B[Backend / fonte de dados]
```

O diagrama representa caminhos típicos; não obriga Server Components a usarem hooks client-side nem cria dependências de servidor para cliente indevidas. A direção dos dados retornados é inversa à chamada.

## 6. Server Components e Client Components

- Use Server Components por padrão no App Router. Adicione `"use client"` apenas na fronteira que exige estado, eventos, efeitos, hooks client-side ou APIs do navegador.
- Não transforme `page.tsx` ou `layout.tsx` em Client Component sem necessidade. Uma página server-side pode renderizar componentes client-side menores.
- Mantenha secrets, credenciais privilegiadas, consultas privadas e SDKs exclusivamente server-side fora do grafo de imports de Client Components.
- Proteja módulos exclusivos do servidor com `import "server-only"`, quando aplicável e disponível no projeto.
- Passe dados serializáveis e somente os campos necessários do servidor para o cliente.
- Não use `window`, `document` ou `localStorage` durante renderização server-side; acesse-os em uma fronteira cliente apropriada.
- Evite hydration mismatch: não calcule valores aleatórios, dependentes do relógio ou de APIs do navegador de maneira divergente no HTML inicial.
- Server Components podem acessar serviços server-side diretamente; não precisam chamar um Route Handler da própria aplicação via HTTP apenas para acessar os mesmos dados.
- Use Server Actions somente se o projeto adotar esse padrão e houver benefício concreto. Valide dados e autorização dentro de cada ação.

## 7. Comunicação com APIs e acesso a dados

```text
src/api/
├── client.ts
├── interceptors/               # Configuração e composição, quando necessárias
└── errors/                     # Erros de transporte normalizados

src/modules/customers/
└── services/
    ├── customer.service.ts     # Operações de clientes
    └── customer.server.ts      # Opcional, exclusivamente server-side

src/app/api/
└── health/route.ts            # Endpoint HTTP do próprio Next.js
```

### 7.1. Responsabilidades

`src/api/` é infraestrutura de transporte. `src/modules/<domain>/services/` define operações de domínio. `src/app/api/` publica endpoints do Next.js quando necessários (BFF, integrações, callbacks, webhooks etc.). Não use `src/api` para publicar rotas.

- Reutilize a instância HTTP configurada, em vez de criar uma por componente.
- Centralize base URL, timeout, tratamento técnico de erros e interceptors no cliente HTTP.
- Não misture clientes públicos e privilegiados. Em SSR, não armazene tokens ou contexto de usuário em uma instância global mutável compartilhada entre requests.
- Não implemente requisições HTTP diretamente em componentes visuais. Use um service por domínio, chamado por um hook, Server Component, Server Action ou adaptador apropriado.
- Preserve o contrato real do backend. Não invente endpoints, respostas, headers, campos ou permissões.
- Tipagens TypeScript não validam respostas em runtime; use validação em fronteiras não confiáveis quando pertinente.
- Evite retries automáticos de mutações não idempotentes e loops de refresh de token. Preserve cancelamento quando a operação exigir.
- Utilize o mecanismo de cache já adotado; se não existir, não instale uma biblioteca automaticamente. Separe estado remoto de estado local.
- Defina política de invalidação/refetch após mutações. Não exiba dados obsoletos sem indicação quando isso afetar decisões do usuário.
- Para dados privados, confirme as políticas de cache e revalidação da versão instalada. Não compartilhe resultados personalizados entre usuários ou tenants.
- Não use toast dentro do HTTP client como comportamento genérico para toda falha. Deixe o chamador decidir como apresentar o erro.

### 7.2. Tratamento de falhas

Normalize erros técnicos em uma representação compatível com os padrões existentes. Trate, quando aplicável: validação (400/422), sessão inválida (401), acesso negado (403), recurso inexistente (404), conflito (409), limitação (429), falhas de servidor (5xx), timeout e indisponibilidade de rede. Não exponha stack traces, payloads sensíveis ou mensagens técnicas ao usuário final. Não transforme falhas em sucesso retornando arrays vazios de maneira silenciosa.

## 8. Estado, hooks e formulários

| Tipo de estado                              | Local preferencial                                              |
| ------------------------------------------- | --------------------------------------------------------------- |
| Abertura de modal, expansão e seleção local | `useState` ou estado local do componente                        |
| Filtros, paginação e busca compartilháveis  | URL / `searchParams`, quando fizer sentido                      |
| Dados remotos                               | Mecanismo de consulta/cache adotado ou carregamento server-side |
| Formulários                                 | React Hook Form + Zod, se adotados                              |
| Estado cliente de um domínio                | `modules/<domain>/stores/`, se necessário                       |
| Preferências transversais                   | `src/stores/` ou Context apropriado                             |
| Dependência de runtime, tema ou contexto    | Provider/Context existente                                      |

- Não duplique a mesma fonte de verdade entre URL, Context, Zustand e estado local.
- Use Context para disponibilizar dependências/contexto a uma árvore, e Zustand quando houver necessidade concreta de estado cliente compartilhado e seletores.
- Não crie um store para cada componente ou formulário. Não persista tokens, credenciais ou dados sensíveis em armazenamento client-side.
- Se stores forem usados durante SSR, evite estado global compartilhado entre requests e siga o padrão de inicialização/hidratação do projeto.
- Limpe ou segmente estado e cache associado ao tenant ao trocar de workspace ou efetuar logout.
- Hooks devem iniciar com `use`, respeitar as Rules of Hooks e expor contratos claros. Prefira operações explícitas a hooks que disparam efeitos inesperados.
- Use Zod para validar entradas; quando útil, derive tipos com `z.infer`. Diferencie DTO de formulário quando os formatos não forem equivalentes.
- Apresente mensagens de validação acessíveis por campo, preserve valores em falhas recuperáveis e impeça submissões duplicadas.
- O backend deve validar novamente as entradas e regras de negócio. Validação do frontend não é uma barreira de segurança.

## 9. Design System e UI/UX

```text
src/components/
├── ui/                  # Primitivos shadcn/ui
├── layout/              # Shell, sidebar, header, footer
├── shared/              # Composições transversais
├── forms/               # Campos e elementos de formulário genéricos
├── feedback/            # Empty state, skeleton, error state
├── data-display/        # Data table, indicadores genéricos
├── charts/              # Primitivos e wrappers de gráficos
└── navigation/          # Breadcrumbs, menus, navegação
```

- Leia `docs/DESIGN.md`, se presente, antes de implementar ou modificar interfaces. Ele é a referência visual; este documento estabelece a arquitetura e a organização do código.
- Reutilize componentes shadcn/ui e composições existentes. Não crie um segundo Button, Dialog, Input ou Card sem justificativa.
- Componentes genéricos recebem dados, slots e callbacks por props; não acessam diretamente domínios de negócio.
- Componentes específicos, como `CustomerCard`, ficam no módulo, mesmo quando utilizam um Card genérico internamente.
- Preserve o padrão de sidebar, header, breadcrumbs, espaçamento, hierarquia tipográfica, bordas, raios, estados e anatomia de componentes já aprovados.
- Utilize tokens semânticos (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border` etc., conforme configuração existente), evitando valores arbitrários e cores fixas incompatíveis com temas.
- Suporte Dark e Light de forma consistente. Reutilize o ThemeProvider existente; não introduza um segundo mecanismo de alternância. Respeite preferências persistidas e, quando previsto, o tema do sistema.
- Centralize tokens, variáveis CSS e estilos globais em `src/styles/` ou no local já configurado. Importe a folha global na entrada apropriada do App Router. Não duplique tokens em várias folhas.
- Mantenha responsividade, navegação por teclado, foco visível, labels de formulário, contraste, mensagens de erro acessíveis e suporte a preferências de movimento reduzido.
- Não use cor como única informação de status. Use textos, ícones ou outra indicação semântica complementar.
- Para operações remotas, implemente estados de loading, vazio, sucesso, erro e, quando aplicável, acesso negado. Diferencie ausência real de dados de falha na consulta.
- Confirme ações destrutivas conforme o impacto e mantenha feedback coerente com o sistema existente.
- Não substitua dados reais por números ou gráficos fictícios para preencher a interface em produção.

## 10. Convenções de código e nomenclatura

| Item                  | Convenção                                    | Exemplo                           |
| --------------------- | -------------------------------------------- | --------------------------------- |
| Diretórios            | kebab-case                                   | `customer-management/`            |
| Módulos               | domínio em inglês, consistente com o projeto | `customers/`                      |
| Arquivo de componente | kebab-case + `.tsx`                          | `customer-table.tsx`              |
| Componente React      | PascalCase                                   | `CustomerTable`                   |
| Screen                | `<feature>-screen.tsx`                       | `customers-screen.tsx`            |
| Hook                  | `use-<feature>.ts`                           | `use-customers.ts`                |
| Service               | `<entity>.service.ts`                        | `customer.service.ts`             |
| Serviço server-only   | `<entity>.server.ts`                         | `customer.server.ts`              |
| Schema                | `<entity>.schema.ts`                         | `customer.schema.ts`              |
| Store                 | `<entity>.store.ts`                          | `customer.store.ts`               |
| Tipos                 | `<entity>.types.ts`                          | `customer.types.ts`               |
| Mapper                | `<entity>.mapper.ts`                         | `customer.mapper.ts`              |
| Constantes            | `<entity>.constants.ts`                      | `customer.constants.ts`           |
| Funções e variáveis   | camelCase                                    | `getCustomers`                    |
| Tipos e interfaces    | PascalCase                                   | `Customer`, `CreateCustomerInput` |
| Constantes fixas      | UPPER_SNAKE_CASE quando apropriado           | `DEFAULT_PAGE_SIZE`               |
| Testes                | padrão do runner existente                   | `customer.schema.test.ts`         |

Use inglês para nomes técnicos e código novo, salvo convenção contrária do repositório. Textos da interface devem seguir o idioma, tom e mecanismo de internacionalização existentes. Preserve nomes especiais do Next.js (`page.tsx`, `layout.tsx`, `route.ts`, etc.).

- Prefira named exports; utilize default exports onde o framework exigir ou a convenção existente justificar.
- Evite `any`, casts forçados, `@ts-ignore`, assertions sem validação, números mágicos e duplicação de contratos.
- Não introduza classes ou padrões de design complexos se funções e composição resolverem a necessidade.
- Evite funções e componentes excessivamente extensos; extraia responsabilidades coesas, não fragmentos sem significado.
- Não altere formatação ou nomes de arquivos não relacionados à tarefa.
- Comentários devem explicar decisões e restrições não óbvias, não repetir o código.

### 10.1. Aliases

Mantenha `@/` apontando para `src/` quando esse padrão estiver configurado. Exemplo de trecho do `tsconfig.json` (não substitua a configuração completa):

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

```tsx
import { Button } from "@/components/ui/button";
import { CustomersScreen } from "@/modules/customers";
import { api } from "@/api/client";
import type { Customer } from "@/modules/customers";
```

Configure aliases do shadcn/ui de forma compatível em `components.json`. Evite cadeias extensas de `../../..` para cruzar camadas. Dentro do mesmo módulo, imports relativos curtos são aceitáveis.

## 11. Segurança e isolamento multi-tenant

Se o sistema utilizar tenants/workspaces, cada agente DEVE preservar o isolamento em todas as operações. Não suponha que o workspace selecionado no navegador é prova de autorização.

- Derive identidade e sessão de uma fonte confiável. Valide a associação do usuário ao tenant, suas permissões e o escopo do recurso no backend/camada autorizadora.
- Em listagem, detalhe, criação, edição, exclusão, exportação, busca e agregações, aplique o escopo autorizado. Nunca permita acesso cruzado apenas alterando um ID ou tenant em uma requisição.
- Se o backend aceitar um identificador de tenant por parâmetro ou header, valide-o contra a sessão e as permissões do usuário. Não invente um header se o contrato não existir.
- Inclua o escopo de tenant nas chaves de cache de dados privados e invalide o contexto anterior ao mudar de workspace. Considere também requisições antigas ainda em andamento.
- Permissões na UI são recursos de experiência; a autorização efetiva é server-side. Teste acesso direto por URL e operações proibidas.
- Não armazene secrets em `NEXT_PUBLIC_*`, `public/`, commits, logs ou bundles client-side. Variáveis `NEXT_PUBLIC_*` são públicas.
- Reutilize o fluxo de sessão existente, sem inventar um mecanismo paralelo de JWT/refresh ou persistência de tokens. Preserve proteções CSRF e cookies seguros quando o mecanismo adotado as exigir.
- Não use credenciais administrativas em código client-side. Não desative políticas de acesso para fazer testes ou contornar problemas de integração.
- Valide entradas, redirects e URLs externas; evite renderização de HTML não confiável. Não registre dados sensíveis desnecessariamente.
- Se houver webhooks, valide autenticidade conforme o provedor, trate idempotência quando necessário e evite registrar segredos.

## 12. Receita para implementar um módulo do zero

Exemplo: funcionalidade de clientes. Aplique somente etapas correspondentes aos requisitos reais.

1. Identifique as capacidades, rotas, permissões, modelos, operações e estados esperados. Consulte o backend ou contratos existentes.
2. Verifique se `customers` já existe; se existir, amplie-o em vez de criar um módulo paralelo.
3. Crie `types/` e `schemas/` necessários, diferenciando dados de resposta e entradas de formulário.
4. Implemente `services/` reutilizando o transporte HTTP/SDK existente. Separe operações server-only quando necessário.
5. Implemente a estratégia de consulta e mutação, incluindo cache, estados e erros. Crie hooks/stores somente se necessários.
6. Crie componentes de domínio e reutilize a UI compartilhada.
7. Componha a screen, garantindo estados de interface e responsividade.
8. Exporte somente os pontos públicos em `index.ts` e, se necessário, em uma entrada server-only separada.
9. Crie a rota fina no Route Group adequado e conecte navegação, permissões e layouts existentes, se necessário.
10. Valide contratos, comportamento, autorização, isolamento, dark/light e regressões. Revise o diff.

### 12.1. Exemplo mínimo de código

Os exemplos abaixo são ilustrativos. Assumem TypeScript, Zod, Axios já configurado e um endpoint hipotético `GET /customers` que retorna `Customer[]`. Confirme e adapte o contrato antes de usá-los. Eles não representam um módulo CRUD completo nem uma implementação de autorização.

**`src/modules/customers/types/customer.types.ts`**

```ts
export interface Customer {
  id: string;
  name: string;
  email: string;
}
```

**`src/modules/customers/schemas/customer.schema.ts`**

```ts
import { z } from "zod";

export const customerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
});

export const customersSchema = z.array(customerSchema);
```

Em código real, se schema e tipo representam exatamente o mesmo contrato, prefira derivar `Customer` do schema com `z.infer<typeof customerSchema>` para evitar divergência. Caso os formatos sejam distintos, use mappers explícitos.

**`src/modules/customers/services/customer.service.ts`**

```ts
import { api } from "@/api/client";
import { customersSchema } from "../schemas/customer.schema";
import type { Customer } from "../types/customer.types";

export async function getCustomers(signal?: AbortSignal): Promise<Customer[]> {
  const { data } = await api.get<unknown>("/customers", { signal });
  return customersSchema.parse(data);
}
```

**`src/modules/customers/hooks/use-customers.ts`**

```ts
"use client";

import { useEffect, useState } from "react";
import { getCustomers } from "../services/customer.service";
import type { Customer } from "../types/customer.types";

type CustomersState = { status: "loading" } | { status: "success"; customers: Customer[] } | { status: "error" };

export function useCustomers() {
  const [state, setState] = useState<CustomersState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });

    getCustomers(controller.signal)
      .then((customers) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", customers });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [attempt]);

  return { state, retry: () => setAttempt((value) => value + 1) };
}
```

Este hook é um exemplo de fallback sem biblioteca de consulta. Se o projeto adotar outra solução de dados, use-a em vez de criar um cache paralelo. O exemplo não inclui troca de tenant: em um SaaS multi-tenant, a consulta, seu estado e seu ciclo de vida precisam ser associados ao tenant autorizado para impedir vazamento de dados.

**`src/modules/customers/components/customer-list.tsx`**

```tsx
import type { Customer } from "../types/customer.types";

export function CustomerList({ customers }: { customers: Customer[] }) {
  return (
    <ul className="divide-y rounded-lg border bg-card text-card-foreground">
      {customers.map((customer) => (
        <li key={customer.id} className="p-4">
          <p className="font-medium">{customer.name}</p>
          <p className="text-sm text-muted-foreground">{customer.email}</p>
        </li>
      ))}
    </ul>
  );
}
```

**`src/modules/customers/screens/customers-screen.tsx`**

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { CustomerList } from "../components/customer-list";
import { useCustomers } from "../hooks/use-customers";

export function CustomersScreen() {
  const { state, retry } = useCustomers();

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Clientes</h1>
      {state.status === "loading" && <p role="status">Carregando clientes...</p>}
      {state.status === "error" && (
        <div role="alert" className="space-y-2">
          <p>Não foi possível carregar os clientes.</p>
          <Button variant="outline" onClick={retry}>
            Tentar novamente
          </Button>
        </div>
      )}
      {state.status === "success" &&
        (state.customers.length === 0 ? (
          <p className="text-muted-foreground">Nenhum cliente encontrado.</p>
        ) : (
          <CustomerList customers={state.customers} />
        ))}
    </section>
  );
}
```

Na implementação real, reutilize PageHeader, Skeleton, EmptyState e ErrorState do Design System quando existirem. Use o carregamento server-side quando for mais adequado do que a consulta no cliente.

**`src/modules/customers/index.ts`**

```ts
export { CustomersScreen } from "./screens/customers-screen";
export type { Customer } from "./types/customer.types";
```

**`src/app/(private)/customers/page.tsx`**

```tsx
import { CustomersScreen } from "@/modules/customers";

export default function CustomersPage() {
  return <CustomersScreen />;
}
```

## 13. Como modificar ou migrar funcionalidades existentes

Não execute refatoração global apenas porque o repositório ainda não segue esta arquitetura. Migre incrementalmente e preserve o comportamento.

1. Inventarie rotas, layouts, imports, serviços, testes, assets e contratos atuais.
2. Escolha um domínio com fronteiras claras e mova sua implementação para `src/modules/<domain>/`.
3. Preserve as URLs públicas e a composição dos layouts. Se renomear `(app)` para `(private)`, confirme que não criou colisões nem alterou sem intenção a hierarquia de layouts.
4. Adapte imports e exports; remova duplicações somente depois de verificar consumidores.
5. Preserve chamadas, permissões, estados de interface e contratos existentes.
6. Valide o módulo migrado antes de iniciar outro. Não mova nem exclua pastas que contenham alterações locais não relacionadas.

Se o projeto já possui `src/services/customers.service.ts`, por exemplo, migre para `src/modules/customers/services/` quando a tarefa incluir essa refatoração. Não mantenha duas implementações ativas da mesma regra.

## 14. Testes, qualidade e performance

- Consulte os scripts do `package.json` e o lockfile antes de executar comandos. Use o gerenciador e o runner adotados (npm, pnpm, yarn ou bun).
- Execute lint, typecheck, testes relevantes e build, conforme scripts disponíveis e escopo. Não suponha que `next lint` existe na versão instalada.
- Exemplo, se o projeto usar pnpm e definir os scripts correspondentes: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Se não houver script de typecheck, avalie `pnpm exec tsc --noEmit` conforme a configuração existente.
- Não instale uma suíte de testes automaticamente quando inexistente. Documente essa limitação e execute verificações disponíveis.
- Escreva testes unitários para schemas, mappers e regras relevantes; testes de integração para consultas e mutações; testes de interface/E2E para fluxos críticos, usando a infraestrutura existente.
- Verifique casos normais, erros, vazio, loading, permissões, IDs inválidos e isolamento entre tenants quando aplicável.
- Use dados de teste e ambientes não produtivos. Não execute testes que modifiquem dados de produção.
- Evite waterfalls desnecessárias, requisições duplicadas, dependências pesadas e renders excessivos. Não aplique memoização ou lazy loading sem motivo técnico.
- Use paginação ou virtualização quando o volume justificar. Preserve acessibilidade e comportamento de seleção.
- Confirme a ausência de erros de hidratação e de vazamentos de informações no bundle e nos logs.
- Não declare que um teste passou sem executá-lo. Informe comandos, resultados e limitações reais, incluindo falhas preexistentes identificadas.

## 15. Definition of Done — checklist obrigatório

Avalie todos os itens pertinentes antes de encerrar a tarefa. Indique itens não aplicáveis ou não verificados, com motivo.

### Arquitetura

- [ ] A rota permanece fina e usa o Route Group correto.
- [ ] O código de negócio pertence ao módulo proprietário.
- [ ] Componentes globais são realmente reutilizáveis e independentes de domínio.
- [ ] Não existem imports circulares, deep imports indevidos ou dependências invertidas.
- [ ] A interface pública do módulo é mínima e separa exports client-safe e server-only.
- [ ] Não foram criadas pastas, dependências ou abstrações desnecessárias.

### Implementação e segurança

- [ ] Contratos reais de API, tipagens e schemas foram respeitados.
- [ ] Server/Client boundaries e segredos estão protegidos.
- [ ] Autenticação, autorização e escopo de tenant foram considerados, quando aplicáveis.
- [ ] Consultas e mutações tratam erros, cache e cancelamento quando necessários.
- [ ] Não há dados fictícios em produção ou supressões indevidas de falhas.

### Interface

- [ ] A interface respeita o Design System e utiliza componentes existentes.
- [ ] Dark e Light, responsividade e acessibilidade foram avaliados.
- [ ] Loading, empty, error e demais estados relevantes foram implementados.
- [ ] Navegação, formulários e ações destrutivas funcionam corretamente.

### Entrega

- [ ] Diff revisado e alterações restritas à tarefa.
- [ ] Lint, tipagem, testes e build executados quando disponíveis e aplicáveis.
- [ ] Limitações, falhas e decisões não verificadas documentadas.
- [ ] Nenhum commit, push, PR, deploy ou migração não autorizada foi realizado.

## 16. Formato de entrega de tarefas por agentes de IA

Ao finalizar, apresente um relatório objetivo com:

```markdown
## Resumo

- O que foi implementado e por quê.

## Arquivos alterados

- caminho/do/arquivo.tsx — responsabilidade da alteração.

## Decisões arquiteturais

- Fronteiras, reutilização, decisões e impactos relevantes.

## Validações

- Comando ou verificação — passou / falhou / não executado (motivo).

## Limitações e pendências

- Riscos, hipóteses, contratos não confirmados ou dependências externas.
```

Não inclua resultados fictícios. Não considere o trabalho concluído apenas porque arquivos foram criados. Se uma validação estiver bloqueada, descreva o bloqueio e o que resta para verificar.

## 17. Regras rápidas para evitar desvios

| Evite                                          | Faça                                                   |
| ---------------------------------------------- | ------------------------------------------------------ |
| Implementar toda a tela em `page.tsx`          | Compor uma screen do módulo                            |
| Colocar todos os serviços em `src/services`    | Colocar serviços de domínio no respectivo módulo       |
| Colocar `CustomerForm` em `components/ui`      | Usar `modules/customers/components`                    |
| Duplicar botões ou primitivas do Design System | Reutilizar componentes globais                         |
| Importar o interior de outro módulo            | Consumir a interface pública                           |
| Marcar toda a aplicação com `"use client"`     | Delimitar interatividade em componentes menores        |
| Requisições diretas em componentes visuais     | Usar services e orquestração adequada                  |
| Zustand para qualquer estado                   | Usar estado local, URL ou cache conforme a necessidade |
| Layout privado como única segurança            | Autorizar cada acesso e mutação sensível               |
| Criar `src/public` para páginas públicas       | Manter rotas em `app/(public)` e assets em `public/`   |
| Inventar endpoints e dados                     | Confirmar contratos reais                              |
| Migrar toda a estrutura numa tarefa pequena    | Evoluir de forma incremental                           |

**Regra central:** `app` define como a funcionalidade é acessada; `modules` define o que a funcionalidade faz; `components` define os elementos visuais compartilhados; `api` e `lib` fornecem infraestrutura; as demais pastas globais concentram exclusivamente responsabilidades transversais.

## 18. Referências oficiais

As regras específicas de organização acima são decisões de arquitetura deste projeto, não exigências universais do Next.js. Consulte a documentação compatível com a versão instalada:

- [AGENTS.md](https://agents.md/)
- [Next.js — App Router](https://nextjs.org/docs/app)
- [Next.js — Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js — Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)
- [Next.js — Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js — Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js — Authentication](https://nextjs.org/docs/app/guides/authentication)
- [Next.js — Data Security](https://nextjs.org/docs/app/guides/data-security)
- [shadcn/ui](https://ui.shadcn.com/docs)
