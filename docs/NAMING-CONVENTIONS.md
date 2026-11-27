# Naming Conventions

> Contrato normativo de idioma, nomenclatura e vocabulário técnico do projeto.
> Escopo: todo código-fonte e artefatos técnicos sob controle do projeto, incluindo frontend, backend, APIs, persistência, testes, configurações e automações, quando aplicáveis.

## 1. Regra fundamental: English Only

Todo identificador técnico novo ou renomeado pelo projeto **DEVE ser escrito em inglês**, independentemente do idioma do usuário, da tarefa, da interface ou da documentação.

- NÃO DEVE utilizar português, espanhol, traduções literais inadequadas ou misturar idiomas no mesmo identificador.
- DEVE utilizar inglês técnico natural, com termos semânticos, objetivos e consistentes com o domínio de negócio.
- DEVE aplicar a regra também a arquivos, diretórios, módulos, rotas, funções, métodos, classes, componentes, propriedades, variáveis, tipos, interfaces, enums, constantes, hooks, providers, stores, services, schemas, DTOs, chaves técnicas, eventos, testes e comentários de código.
- A existência de nomes legados em português NÃO autoriza criar novos nomes em português.
- Identificadores reservados pelo framework, contratos externos e nomes legados cuja migração ainda não foi autorizada devem ser preservados até que possam ser alterados com segurança.

Este documento especializa a seção de nomenclatura de `ARCHITECTURE.md` e `COMPONENTS.md`. Para identificadores técnicos internos novos, a regra de inglês é obrigatória, inclusive onde documentos anteriores permitam seguir uma convenção legada. Outros contratos continuam válidos. Em caso de conflito com uma API pública, segurança ou convenção obrigatória do framework, sinalize a divergência e preserve a compatibilidade.

## 2. Código técnico vs. idioma da interface

A regra de idioma técnico NÃO significa traduzir toda a experiência do usuário para inglês.

| Contexto | Idioma |
|---|---|
| Identificadores, nomes de arquivos e diretórios | Inglês |
| Comentários, JSDoc e mensagens técnicas de diagnóstico produzidas pelo projeto | Inglês |
| Nomes de testes e descrições técnicas de cenários | Inglês |
| Chaves de internacionalização e códigos de erro internos | Inglês |
| Textos de interface, mensagens de validação exibidas, emails e notificações ao usuário | Idioma configurado para a interface, inclusive português (pt-BR) |
| Conteúdo inserido pelos usuários, nomes próprios e dados de negócio | Preservar o conteúdo original |
| Documentação e comunicação com a equipe | Idioma definido pela equipe; português é permitido |
| Contratos de terceiros e valores definidos por integrações | Preservar exatamente o contrato |

Exemplo ilustrativo com uma interface em português (use o mecanismo de i18n existente, se houver):

```tsx
export function CustomerForm() {
  return <Button type="submit">Salvar cliente</Button>;
}
```

`CustomerForm`, `Button` e `submit` são identificadores técnicos; `Salvar cliente` é texto de interface.

Não traduzir valores de dados, nomes próprios, siglas oficiais, formatos de locale, identificadores de fornecedores ou termos legalmente exigidos apenas para satisfazer esta regra.

## 3. Convenções de casing

| Elemento | Padrão | Exemplo |
|---|---|---|
| Diretórios e arquivos de código | `kebab-case` | `customer-management/`, `customer-table.tsx` |
| Segmentos estáticos de URL | `kebab-case` | `/payment-methods` |
| Parâmetros dinâmicos de rota | `camelCase` | `[customerId]` |
| Componentes, classes, tipos e interfaces | `PascalCase` | `CustomerTable`, `CustomerService`, `CustomerResponse` |
| Funções, métodos, variáveis, propriedades TypeScript | `camelCase` | `getCustomerById`, `customerId` |
| Hooks | `camelCase` com prefixo `use` | `useCustomers` |
| Contexts e Providers | `PascalCase` com sufixo semântico | `AuthContext`, `AuthProvider` |
| Constantes fixas de configuração | `UPPER_SNAKE_CASE` | `DEFAULT_PAGE_SIZE` |
| Códigos de erro e membros de enum novos, quando aplicável | `UPPER_SNAKE_CASE` | `CUSTOMER_NOT_FOUND`, `PENDING` |
| Variáveis de ambiente | `UPPER_SNAKE_CASE` | `API_BASE_URL` |
| Tabelas, colunas e índices SQL novos | `snake_case` | `customers`, `created_at`, `idx_customers_tenant_id` |
| Chaves i18n | Hierarquia semântica; casing consistente com o catálogo existente | `customers.form.submit` |
| Eventos de domínio novos | Inglês; convenção do transporte, preferencialmente `domain.action` quando livre | `customer.created` |
| Documentos normativos em `docs/` | `UPPER-KEBAB-CASE.md` | `NAMING-CONVENTIONS.md` |

Os sufixos de arquivos e convenções especiais abaixo complementam `kebab-case`. Não alterar nomes de configuração e arquivos especiais exigidos pelas ferramentas.

## 4. Arquivos, diretórios e módulos

Nomeie diretórios por responsabilidade ou domínio. Use substantivos claros. Módulos de coleções de negócio geralmente usam plural (`customers`, `invoices`, `workspaces`); responsabilidades como `auth` e `billing` podem usar singular ou substantivos incontáveis.

| Responsabilidade | Padrão | Exemplo |
|---|---|---|
| Componente | `<name>.tsx` | `customer-card.tsx` |
| Tela | `<feature>-screen.tsx` | `customers-screen.tsx` |
| Hook | `use-<feature>.ts` | `use-customers.ts` |
| Service | `<entity>.service.ts` | `customer.service.ts` |
| Serviço server-only | `<entity>.server.ts` | `customer.server.ts` |
| Schema | `<entity>.schema.ts` | `customer.schema.ts` |
| Store | `<entity>.store.ts` | `customer.store.ts` |
| Types | `<entity>.types.ts` | `customer.types.ts` |
| Mapper | `<entity>.mapper.ts` | `customer.mapper.ts` |
| Constants | `<entity>.constants.ts` | `customer.constants.ts` |
| Context / Provider | `<name>-context.tsx` / `<name>-provider.tsx` | `auth-context.tsx`, `auth-provider.tsx` |
| Testes | Convenção do runner existente | `customer.schema.test.ts` |
| Fachada pública | `index.ts` | `modules/customers/index.ts` |

```text
src/modules/customers/
├── components/
│   └── customer-table.tsx
├── screens/
│   └── customers-screen.tsx
├── hooks/
│   └── use-customers.ts
├── services/
│   └── customer.service.ts
├── schemas/
│   └── customer.schema.ts
├── types/
│   └── customer.types.ts
└── index.ts
```

Evite espaços, acentos, abreviações obscuras e diferenças de nomes baseadas somente em maiúsculas/minúsculas. A estrutura deve continuar proporcional à complexidade do módulo.

## 5. Next.js App Router e URLs

- Novas rotas internas e públicas definidas pelo projeto DEVEM utilizar segmentos em inglês, minúsculos e `kebab-case`.
- Rotas de coleções DEVEM preferir substantivos plurais quando representarem recursos; páginas de ação podem usar segmentos como `new` ou `edit`.
- Parâmetros dinâmicos DEVEM ter nomes em inglês e suficientemente claros, como `[customerId]`, `[workspaceId]` e `[slug]`.
- Preserve as sintaxes de Route Groups, segmentos dinâmicos, catch-all, parallel routes e demais convenções do Next.js. Exemplos: `(private)`, `(auth)`, `(public)`, `[customerId]`, `[...segments]`, `@details`.
- Preserve nomes reservados como `page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `template.tsx`, `default.tsx` e `global-error.tsx`, quando aplicáveis à versão instalada. Consulte a documentação local indicada pelo `AGENTS.md`.
- O diretório de assets públicos do Next.js permanece na raiz `public/`; nomes de assets próprios também devem seguir inglês e kebab-case quando possível.

```text
src/app/
├── (auth)/
│   └── login/page.tsx
├── (private)/
│   ├── dashboard/page.tsx
│   ├── customers/
│   │   ├── page.tsx
│   │   └── [customerId]/page.tsx
│   └── payment-methods/page.tsx
└── api/
    └── customers/route.ts
```

| Incorreto para novas rotas | Correto |
|---|---|
| `/clientes` | `/customers` |
| `/clientes/novo` | `/customers/new` |
| `/formas_de_pagamento` | `/payment-methods` |
| `/configuracoes/perfil` | `/settings/profile` |
| `[idCliente]` | `[customerId]` |

URLs existentes, inclusive links públicos, URLs indexadas e callbacks, NÃO DEVEM ser renomeadas silenciosamente. Uma migração de URL exige autorização, análise de consumidores, estratégia de compatibilidade e testes. Idiomas em segmentos de locale e slugs derivados de conteúdo não são identificadores técnicos a traduzir automaticamente.

## 6. Funções, métodos, variáveis e estado

Funções devem indicar uma ação por meio de verbo em inglês. Variáveis devem indicar o conteúdo ou o estado representado.

| Intenção | Convenção | Exemplos |
|---|---|---|
| Buscar recurso | `get`, `fetch`, `find`, `list` conforme semântica | `getCustomerById`, `listCustomers` |
| Criar / atualizar / remover | `create`, `update`, `delete`, `remove` | `createCustomer`, `removeMember` |
| Transformar dados | `map`, `parse`, `format`, `serialize` | `mapCustomerResponse`, `formatCurrency` |
| Validar / verificar | `validate`, `is`, `has`, `can`, `should` | `validateCustomerInput`, `hasPermission` |
| Eventos internos de UI | `handle<Action>` | `handleSubmit`, `handleClose` |
| Callbacks públicos | `on<Action>` ou `on<Subject>Change` | `onSave`, `onOpenChange` |
| Estado booleano | `is`, `has`, `can`, `should` | `isLoading`, `hasNextPage`, `canEdit` |
| Setter | `set<Subject>` | `setSelectedCustomer` |
| Coleção e elemento | plural e singular | `customers`, `customer` |
| Factory | `create<Subject>` | `createModalStore` |

Não force prefixos inconsistentes com a semântica existente (por exemplo, `disabled`, `open` e `required` são props convencionais válidas). Evite abreviações não reconhecidas como `clt`, `usrDat` e `fnAux`; siglas usuais como `id`, `url`, `api`, `dto`, `jwt` e `http` são permitidas, com casing consistente (`customerId`, `apiClient`, `getUrl`).

```ts
// Incorrect naming (examples only)
const listaClientes = [];
const clienteSelecionado = null;
function buscarClientes() {}
function handleSalvar() {}

// Correct naming
const customers = [];
const selectedCustomer = null;
function listCustomers() {}
function handleSave() {}
```

Evite nomes vagos como `data`, `item`, `value`, `result`, `temp` e `helper` quando um nome de domínio for mais esclarecedor. Em funções genéricas pequenas, esses nomes podem ser apropriados.

## 7. Componentes, hooks, providers e tipos

Respeite `COMPONENTS.md`: nomes em PascalCase para componentes e tipos, hooks em camelCase com `use`, APIs públicas semânticas e composição por slots quando aplicável.

- Utilize `Modal`, `Modal.Header`, `Modal.Body`, `Modal.Footer`, `ModalProvider`, `useModal()` e `useModalService()`.
- NÃO utilize prefixos ou sufixos decorativos, temporários ou de versão: `Modern`, `Custom`, `Advanced`, `Enhanced`, `New`, `V2`, `V3`. Distinções semânticas reais como `CustomerModal`, `ConfirmDialog` e `DataTable` são válidas.
- Utilize tipos como `Customer`, `CustomerFormProps`, `CreateCustomerInput`, `CustomerResponse`, `CustomerStatus` e `ModalCloseReason`.
- Não adicione prefixos como `I` ou `T` a todos os tipos indiscriminadamente. Parâmetros genéricos como `T` ou `TData` são permitidos quando claros.

```tsx
<Modal open={isOpen} onOpenChange={setIsOpen}>
  <Modal.Content>
    <Modal.Header title="Editar cliente" />
    <Modal.Body>
      <CustomerForm onSave={handleSave} />
    </Modal.Body>
  </Modal.Content>
</Modal>
```

Nomes de APIs fornecidas por Radix UI, shadcn/ui ou outras dependências não devem ser traduzidos nem alterados arbitrariamente.

## 8. APIs, contratos, eventos e persistência

Siga também `API.md` e `SECURITY-AND-MULTI-TENANCY.md`.

- Novos endpoints próprios devem utilizar recursos em inglês e métodos HTTP semânticos, como `GET /api/customers` e `PATCH /api/customers/{customerId}`.
- Para novos contratos próprios, prefira propriedades JSON em camelCase quando não houver convenção de integração que exija outro formato: `customerId`, `createdAt`, `workspaceId`.
- Códigos de erro próprios devem ser estáveis, em inglês e independentes da mensagem localizada, por exemplo `CUSTOMER_NOT_FOUND`.
- Nomeie eventos por domínio e fato ocorrido (`customer.created`, `workspace.member-added`), respeitando a convenção real do sistema de eventos.
- Para esquemas SQL novos sob controle da equipe, prefira tabelas em plural, colunas em snake_case e nomes semânticos de constraints, índices e migrations conforme a ferramenta adotada.
- Exemplo ilustrativo: `customers`, `customer_id`, `created_at`, `updated_at`, `idx_customers_tenant_id`.
- Não presuma que `tenant`, `tenantId`, `workspaceId`, `accountId` e `companyId` sejam sinônimos. Preserve o significado e as fronteiras reais de autorização.
- Não altere payloads, nomes de tabelas, colunas, enums persistidos, claims, cabeçalhos, cookies ou códigos de erro públicos apenas para padronizar idioma. Use mappers/adapters quando houver divergência entre o contrato externo e o modelo interno.

```ts
// Example: preserve a legacy wire contract and expose an English internal model.
type LegacyCustomerResponse = { id_cliente: string };
type Customer = { id: string };

function mapCustomer(response: LegacyCustomerResponse): Customer {
  return { id: response.id_cliente };
}
```

Valores sensíveis nunca devem ser incluídos em logs ou nomes técnicos. O padrão de nome não substitui validação de autorização, escopo do tenant e integridade dos dados.

## 9. Comentários, logs, testes e configurações

- Comentários e JSDoc novos DEVEM estar em inglês e explicar decisões, invariantes e restrições não óbvias, em vez de repetir a implementação.
- Logs técnicos e mensagens de diagnóstico próprias DEVEM usar inglês, com campos estruturados e sem expor informações sensíveis.
- Nomes de suítes e cenários de teste DEVEM descrever em inglês o comportamento esperado; conteúdo localizado necessário para testes deve ser preservado.
- Variáveis de ambiente, flags, chaves de cache, nomes de jobs, scripts e assets próprios DEVEM usar inglês, respeitando o casing e a convenção da ferramenta.
- Variáveis de ambiente públicas e privadas devem seguir as regras da plataforma; nunca adicione `NEXT_PUBLIC_` a segredos.
- Branches, commits e títulos técnicos de PR devem usar inglês quando produzidos pelo agente, respeitando os prefixos, IDs de tarefa e templates existentes. Isso não constitui autorização para criar commits, branches remotas, PRs ou deploys.

```ts
// Keep the selected workspace isolated from previous session state.
const DEFAULT_PAGE_SIZE = 20;
```

Exemplo de descrição de teste: `should reject access to a customer from another workspace`.

## 10. Vocabulário de referência

| Português | Inglês recomendado |
|---|---|
| Cliente | `customer` (ou `client`, se for o termo oficial do domínio) |
| Usuário | `user` |
| Conta | `account` |
| Empresa | `company` |
| Espaço de trabalho | `workspace` |
| Equipe | `team` |
| Membro / vínculo | `member` / `membership` |
| Permissão / função de acesso | `permission` / `role` |
| Configurações | `settings` |
| Cadastro | `registration`, `sign-up` ou `create`, conforme contexto |
| Orçamento | `budget` para planejamento; `quote` ou `estimate` para proposta comercial |
| Venda / pedido | `sale` / `order` |
| Fatura / pagamento | `invoice` / `payment` |
| Receita / despesa | `revenue` / `expense` |
| Vencimento | `dueDate` para data de vencimento financeiro |
| Relatório | `report` |
| Anexo | `attachment` |
| Pesquisa / filtro | `search` / `filter` |
| Data de criação / atualização | `createdAt` / `updatedAt` |

O glossário é orientativo, não cria entidades novas nem altera a semântica do produto. Antes de nomear uma funcionalidade, procure termos equivalentes nos módulos e contratos existentes. Utilize um único termo canônico para cada conceito; não introduza `client` em um domínio que já utiliza `customer` para a mesma entidade.

## 11. Migração de nomenclatura legada

1. Inspecione os arquivos, consumidores, exports, rotas, referências dinâmicas, contratos e testes existentes.
2. Defina o nome canônico em inglês e verifique se ele já possui outro significado no projeto.
3. Renomeie em conjunto os identificadores internos, arquivos, imports, exports e referências dentro do escopo aprovado; preserve alterações locais e código não relacionado.
4. Para renomes que diferem apenas em casing, utilize uma movimentação intermediária quando necessária para o Git e sistemas de arquivos case-insensitive. Verifique o diff antes de continuar.
5. Para contratos públicos, URLs, banco de dados, integrações e chaves persistidas, obtenha autorização para a mudança incompatível e planeje compatibilidade/migração. Não execute alterações destrutivas apenas por nomenclatura.
6. Execute as validações disponíveis e verifique imports quebrados, navegação, contratos, testes e build.
7. Registre nomes legados que precisaram permanecer, motivo e eventual plano de migração. Não esconda exceções criando novas nomenclaturas em português.

Não faça substituição global indiscriminada: o mesmo termo pode existir em código, dados de usuário, traduções, contratos de terceiros e URLs públicas com responsabilidades distintas.

## 12. Validação e Definition of Done

Antes de concluir qualquer tarefa que crie, renomeie ou refatore código, o agente DEVE verificar:

- [ ] Todos os identificadores técnicos novos ou renomeados sob controle do projeto estão em inglês.
- [ ] Arquivos, pastas, rotas, funções, componentes, tipos e constantes seguem o casing e os sufixos definidos.
- [ ] Não existem nomes híbridos, traduções inadequadas, abreviações obscuras ou prefixos decorativos em novos componentes.
- [ ] Termos de domínio são consistentes com os módulos e contratos existentes.
- [ ] Comentários, logs técnicos e descrições de testes novos estão em inglês.
- [ ] Textos localizados, dados de usuários, nomes próprios e contratos externos foram preservados.
- [ ] Nomes especiais do Next.js e demais ferramentas foram respeitados.
- [ ] Renomes atualizaram seus consumidores, imports, exports, referências e testes aplicáveis.
- [ ] Mudanças incompatíveis não foram realizadas sem autorização e plano de migração.
- [ ] Lint, typecheck, testes e build aplicáveis foram executados conforme os scripts disponíveis, ou a impossibilidade foi informada.
- [ ] Exceções legadas e conflitos de contrato foram explicitamente registrados.

Quando existir automação de lint ou validação de nomes no projeto, utilize-a. Ferramentas automatizadas podem auxiliar a verificar casing e convenções de arquivos, mas não garantem que todos os nomes sejam semanticamente corretos em inglês; a revisão técnica continua obrigatória. Não instale ferramentas adicionais sem justificativa.

## 13. Instrução permanente aos agentes

Independentemente do idioma em que receber uma solicitação, produza código com identificadores técnicos em inglês. Mantenha a interface no idioma configurado e responda ao usuário no idioma solicitado. Preserve a compatibilidade, a arquitetura, a segurança e as regras de negócio. Se um nome existente violar este contrato, corrija-o quando estiver dentro do escopo e a mudança for segura; caso contrário, registre a divergência para migração posterior.
