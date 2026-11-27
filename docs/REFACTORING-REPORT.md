# Relatório da refatoração do frontend MACC

Data: 27/11/2026. Escopo: `macc-frontend`. Registro operacional: [plano](memory/REFACTORING-PLAN.md).

## Resumo executivo

A implementação saiu de telas concentradas em `features` e infraestrutura em `lib` para dez módulos com fachadas explícitas, services de domínio e responsabilidades compartilhadas separadas. As URLs anteriores foram preservadas. A migração não introduziu dependências, endpoints de backend, alterações de banco, commits, pushes ou deploys.

Foram criados `List`, `Pagination`, `DateRangePicker`, `SelectColor`, `SelectIcon` e o módulo visual de funil. Os componentes usam Tailwind, primitives instaladas e tokens existentes. Os scripts de validação ausentes foram implementados. Lint, typecheck, 17 testes e build de produção passaram na revisão isolada, executada com Node 26.13.0. A versão mínima declarada de Node não foi testada separadamente.

Correção de referência: o Design System já havia sido fornecido em `../assets/design.md` (Precision Blue, v1.2). A indicação anterior de contrato ausente estava incorreta. O documento foi lido integralmente e copiado sem alterações para [docs/DESIGN.md](DESIGN.md), caminho referenciado pelo AGENTS. A conformidade integral ainda não é declarada: há verificações visuais e de acessibilidade pendentes, e os testes de autorização cruzada, revogação e CRUD com persistência exigem fixtures de backend isoladas.

## Arquitetura anterior e final

| Responsabilidade     | Antes                                              | Agora                                                                             |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------- |
| Domínios             | `features/*`, arquivos extensos                    | `modules/*`, screens/components/services/types/schemas/utils conforme necessidade |
| Entrada das telas    | Import de implementações internas                  | Rotas finas importando a fachada do módulo                                        |
| Grupos de rotas      | `(app)` e autenticação em `(public)`               | `(private)`, `(auth)` e `(platform)`, mantendo os caminhos públicos               |
| Transporte           | `lib/api.ts`                                       | `api/client`, `errors`, `pagination`, `queries`, `query-keys`                     |
| Operações de domínio | Chamadas de mutação nas telas                      | Services nos módulos, com o mesmo cliente HTTP                                    |
| Escopo de consulta   | Conta/workspace                                    | Conta/workspace/usuário na chave das consultas privadas                           |
| Estado global        | Preferências e providers em `lib`                  | `stores`, `providers`, `contexts`, `hooks`                                        |
| Tipos                | Misturados à infraestrutura                        | `types/api.ts` e contrato gerado `types/api-contract.ts`                          |
| Estilos              | `app/globals.css`, `app/tokens.css`                | `styles/globals.css`, `styles/tokens.css`; configuração shadcn ajustada           |
| Componentes          | Fachadas com `Modern*`, acesso a detalhes internos | APIs semânticas e dependências pelas fachadas públicas                            |
| Listagens            | Tabelas/paginações repetidas                       | Família `List` e `Pagination` compartilhadas                                      |

A infraestrutura HTTP e o BFF continuam distintos. Não foi criado outro BFF nem outra instância Axios. O motor de cadastros `records` permanece orientado pelos metadados existentes: separar cada cadastro em um motor duplicado aumentaria a manutenção sem mudar a responsabilidade.

## Módulos refatorados

| Módulo          | Responsabilidade e implementação                                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `auth`          | Tela, schemas de autenticação, constantes e service; redirecionamentos e fluxos existentes preservados                                    |
| `branding`      | Marca, consulta pública, normalização de logo, estilo e valores padrão                                                                    |
| `workspaces`    | Shell, navegação, seleção de empresa, conta, equipes, convites e aparência; componentes e schemas extraídos                               |
| `records`       | Cadastros e detalhes financeiros/comerciais, formulários, campos, definições, ações e tabelas; service compartilhado pelo motor existente |
| `dashboard`     | Dashboard, relatórios, comparação, períodos e gráficos; exportação em service                                                             |
| `workflows`     | Listagem, editor, nós, tipos, constantes e operações de publicação                                                                        |
| `notifications` | Listagem e service de marcação de leitura                                                                                                 |
| `onboarding`    | Entrada inicial e verificação, com integração de reenvio em service                                                                       |
| `platform`      | Tela, hook, componentes de marcas/domínios/contas/funcionalidades e service administrativo                                                |
| `funnels`       | Quadro visual em `/funnels`, etapas, cores, ícones, oportunidades locais e movimentação acessível                                         |

As fachadas interdomínio são explícitas. Não há ciclos de imports, incluindo imports de tipos, segundo o teste estático. Os handlers server-side continuam em `app/api`; módulos interativos não exportam credenciais ou implementações server-only.

## Componentes e APIs públicas

| Família             | Complexidade     | API e decisão                                                                                                                  |
| ------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `button`            | Compound         | `Button` e slots; comportamento de submit dos consumidores existentes preservado                                               |
| `layered-card`      | Compound         | `Card.Header`, `Card.Body`, `Card.Footer`; adaptadores `MetricCard`, `ChartCard` e `LayeredCard` compõem a mesma implementação |
| `dialog`            | Component System | `Modal`, slots, `ModalProvider`, `useModal`, `useModalService`; `Dialog` como composição de compatibilidade                    |
| `list`              | Compound         | `List.Header`, `List.Body`, `List.Item`, `List.Footer`, `List.Table`, `List.Actions`, `List.Action`, `List.Separator`          |
| `pagination`        | Compound         | Paginação controlada de base 1; `.Root`, `.Info`, `.Navigation`, `.PageSize`; cálculo puro com limites seguros                 |
| `fields`            | Compound         | Input nativo simples, `Field`, `InputController` e slots de label/ícone/ajuda/contador/limpeza                                 |
| `select`            | Compound         | Select acessível com controller e slots; valores vazios/acentuados preservados                                                 |
| `filter-popover`    | Compound         | Trigger, conteúdo, cabeçalho e corpo; proprietário do estado definido pelo consumidor                                          |
| `popover`           | Compound         | Primitive Radix e conteúdo animado, colisão e camada do modal; entrada respeita movimento reduzido                             |
| `search-input`      | Simples          | `Search`/`SearchInput`, debounce opcional e nome acessível                                                                     |
| `feedback`          | Compound         | Feedback, loading, empty e error; adaptadores existentes sem cópia de lógica                                                   |
| `chart-data`        | Compound         | `ChartDataDisclosure`; adaptação `ChartData` preserva os consumidores                                                          |
| `date-range-picker` | Compound interno | Datas civis ISO, presets, dois meses no desktop, um no mobile, confirmação e cancelamento                                      |
| `select-color`      | Compound interno | HEX/RGB/HSV, preview, cópia, confirmação e limpeza opcional; HSV mantém matiz ao reduzir brilho                                |
| `select-icon`       | Compound interno | Busca e confirmação sobre catálogo explícito de ícones Lucide; `IconPreview` reutilizável                                      |
| `_shared`           | Infraestrutura   | Helpers e configurações compartilhados, sem regras de domínio nem provider singleton                                           |

A referência Dover foi analisada nos quatro diretórios indicados. A implementação adapta composição e interação ao MACC: não copia dependências ausentes, tipos inseguros ou identificadores globais de animação. O estado dos pickers é local a cada instância.

As listagens de cadastros usam a busca, filtros, tabela, ações e paginação compartilhadas. Equipe, relatórios, empresas, notificações, plataforma e tabelas auxiliares consomem a família conforme sua semântica. Legendas de gráficos e navegação mantêm componentes próprios. Não foram inventados criadores, avatares ou datas para reproduzir a referência.

O empilhamento dos modais imperativos agora conserva a camada de cada instância quando outra termina a animação de saída. O fechamento resolve a promessa uma vez; desmontagem limpa os resultados pendentes. O botão de fechamento preserva a combinação de `busy` e `disabled`.

### Uso mínimo

```tsx
<List>
  <List.Header>{/* Busca e filtros do domínio */}</List.Header>
  <List.Body>{/* List.Table ou List.Item conforme a semântica */}</List.Body>
  <List.Footer>
    <Pagination
      page={page}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(1);
      }}
    />
  </List.Footer>
</List>
```

O consumidor controla paginação e reseta a página ao alterar busca, filtros ou tamanho. APIs existentes de base zero são adaptadas no consumidor. Listas locais não simulam busca global em uma página parcial do servidor.

## Segurança e multi-tenancy

- As consultas privadas incluem conta, workspace e usuário na chave. A troca de empresa cancela/remove consultas do escopo anterior e remonta o provider de modais e a árvore privada.
- Headers de escopo são produzidos por requisição; nenhum header global mutável de empresa foi introduzido.
- Testes de services verificam métodos, endpoints, payloads, headers de empresa/grant, idempotência e `AbortSignal` usando adapter Axios local, sem acesso de escrita à API real.
- O navegador verificou A → B → A com listas distintas e restauração da lista original. Isso comprova o fluxo observado; não substitui teste de acesso indevido no backend.
- O BFF preserva cookies HttpOnly, allowlist, verificação de origem, timeout, refresh e `no-store`. Checks sem credenciais observaram 401 em recurso protegido, 403 para POST de origem externa e 404 em recurso não permitido.
- Providers e stores são criados por instância. Preferências de interface permanecem no armazenamento local; o funil é efêmero e não persiste dados privados.
- Permissões existentes continuam controlando navegação e ações. Autorização real, vínculos e propriedade dos recursos continuam responsabilidade do backend.

Nenhuma vulnerabilidade CRITICAL foi comprovada. Não houve alteração de RBAC, banco, sessão ou política do backend. Não foram executados testes reais de escalada de privilégios, revogação, acesso cruzado por ID, upload, jobs ou mutações concorrentes. O tratamento existente de erros ainda depende de mensagens públicas seguras fornecidas pelo backend; a refatoração preservou esse contrato.

## Performance

A paginação limita registros no servidor; a janela visual de páginas é limitada e funciona para contagens grandes. O catálogo de ícones é explícito, sem importar um pacote inteiro de ícones dinamicamente. Gráficos mantêm o carregamento dinâmico já existente. Não foi adicionada virtualização, memoização ou cache sem necessidade comprovada.

Cancelamento e chaves de escopo foram preservados/reforçados. O cliente de consultas continua por provider, com retry limitado para consultas e sem retry automático de mutações. O build isolado usa `.next-review`, evitando disputar o diretório de desenvolvimento.

Não há medições comparáveis de LCP, INP, memória ou bundle antes/depois. Tempos de build de execuções com cache diferente não são apresentados como ganho de performance. O inventário passou de 165 para 301 arquivos de fonte pela decomposição das responsabilidades; isso não é uma medida de bundle ou desempenho.

## Arquivos principais

- Infraestrutura: `src/api/*`, `src/types/*`, `src/hooks/use-scoped-query.ts`, `src/contexts/workspace/*`, `src/providers/*`, `src/stores/preferences.store.ts`.
- Módulos: `src/modules/{auth,branding,dashboard,funnels,notifications,onboarding,platform,records,workflows,workspaces}` e respectivas fachadas.
- UI: famílias listadas acima em `src/components/ui`; antigas fachadas `Modern*` e `modern-select` removidas após migração dos consumidores.
- Rotas: `src/app/(private)`, `(auth)`, `(platform)`, layout e import de tipos do BFF.
- Configuração: `components.json`, `next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, scripts do `package.json`.
- Validação: `scripts/test-unit.mjs`, `scripts/review.mjs`, `tests/register.mjs`, `tests/architecture.test.mjs`, `tests/service-contracts.test.mjs`, `tests/pagination-calendar-color.test.mjs`, `tests/ui-contracts.test.mjs`.
- Estilos: `src/styles/{globals,tokens}.css`; Tailwind nos componentes, CSS global restrito à infraestrutura e tokens.

O manifesto local completo está em `docs/memory/refactoring-files.txt`. As alterações que já estavam no index foram preservadas; não houve novo staging. O lockfile anterior não foi regravado nesta refatoração.

## Validações

| Verificação                   | Baseline                     | Resultado final                                                          |
| ----------------------------- | ---------------------------- | ------------------------------------------------------------------------ |
| `pnpm lint`                   | Passou                       | Passou                                                                   |
| `pnpm typecheck`              | Passou                       | Passou                                                                   |
| `pnpm test:unit`              | Falhou: runner ausente       | 17 testes passaram                                                       |
| Testes UI incluídos no runner | 5 passaram                   | 6 passaram, incluindo estabilidade das camadas                           |
| `pnpm build` isolado          | Passou                       | Passou, todas as rotas anteriores presentes e `/funnels` adicionada      |
| `pnpm isolated`               | Script ausente               | Passou: lint → tipos → testes → build                                    |
| Grafo de imports              | Auditoria inicial registrada | Sem ciclos; testes contra deep imports e UI acoplada a domínio/HTTP      |
| Rotas públicas anteriores     | Inventariadas                | Teste compara todos os caminhos anteriores removendo apenas Route Groups |
| Diff                          | Alterações locais existentes | `git diff --check` e `git diff --cached --check` passaram                |

No navegador foram verificados dashboard, dez destinos de navegação dos módulos, listagem financeira, paginação, tamanho da página, última página, busca sem resultados, ações permitidas, seleção/confirmação de período, validação de HEX, escolha de ícone, edição e movimentação locais no funil, reset por reload, troca de workspace, fechamento por Escape e retorno de foco ao trigger. Não houve erros de console capturados nessa sessão.

Listas foram inspecionadas em dark/light no desktop e em viewport de 390 px. O mobile manteve a largura do documento em 390 px e a tabela rolou no próprio corpo. Modal light e funil dark foram capturados em mobile; o funil também em desktop. Os campos obrigatórios impediram salvar o formulário vazio. Esses checks não constituem um teste automatizado de CRUD persistente.

Evidências locais: `docs/memory/evidence/`. Logs da revisão e baseline: `docs/memory/*baseline*.log`, `docs/memory/macc-final-isolated.log`. Os arquivos de acompanhamento são locais e já estão ignorados pelo repositório.

## Revisão do contrato visual enviado

O arquivo `docs/DESIGN.md` é uma cópia byte a byte do documento fornecido em `../assets/design.md`, sem alterações para acomodar a implementação. As decisões posteriores do usuário são registradas aqui, separadamente, e prevalecem onde refinam a especificação original:

| Tema                | Documento original                                 | Decisão posterior preservada                                                                    |
| ------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Superfícies dark    | Background #080B10, corpo #0D1117 e header #161C25 | Background #101722, corpo #161E2A e header #0D1116                                              |
| Cards               | Bordas decorativas de 1 px                         | Cards e botões sem borda; foco e contornos funcionais de campos preservados                     |
| Geometria dos cards | Recuo 4 px e sobreposição 12 px                    | Recuo 2 px e sobreposição 24 px, conforme referência posterior                                  |
| Shell               | Topbar pode ser independente, breadcrumb opcional  | Sidebar/header contínuos com curva; breadcrumb oculto; perfil somente no header                 |
| Sidebar             | Padrão inicial de navegação agrupada               | Referência posterior de grupos com divisores, seleção tonal azul e rodapé sem usuário           |
| Botões              | Secundários/outline iniciais                       | Neutros com hover azul tonal; primários continuam azuis                                         |
| Listagens e modais  | Dimensões propostas na versão 1.2                  | Anatomia, espaçamentos e composição das referências posteriores, com List e slots reutilizáveis |
| Implementação       | Exemplos CSS ilustrativos                          | Tailwind nos componentes, tokens e fundação global compartilhados                               |

Revisão de fonte: CardRoot mantém wrapper invisível e header/body irmãos; CardHeader aplica o recuo e CardBody a sobreposição por tokens. Temas usam a mesma estrutura, provider local, preferência persistida e bootstrap inicial. As cores de séries financeiras permanecem semânticas. A revisão não encontrou motivo para reverter os ajustes visuais expressamente solicitados pelo usuário.

Os checks já executados continuam válidos, mas não cobrem integralmente a seção 18: há evidências desktop/mobile, dark/light, foco, filtros e troca de workspace; não há ainda evidência completa de todas as resoluções, leitores de tela, touch, zoom e contraste de todos os estados. Essa limitação é de QA, não de ausência do documento.

## Conformidade por contrato

| Contrato                        | Avaliação baseada em evidências                                                                                                                                                        | Pendência                                                                                                                                                                         |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ARCHITECTURE.md`               | Estrutura, fachadas, rotas finas, ownership, boundaries e ausência de ciclos verificados; build e regressões de URLs passaram                                                          | Dependências de backend e validações funcionais destrutivas explicitadas                                                                                                          |
| `COMPONENTS.md`                 | Complexidade proporcional, APIs semânticas, slots, primitives, estado por instância, reduced-motion e ciclo de vida de modais cobertos por código/checks                               | Auditoria exaustiva de leitor de tela/toque e todas as combinações visuais não executada                                                                                          |
| `DESIGN.md`                     | Contrato fornecido, lido e disponível no caminho canônico; tokens, anatomia dos cards, temas, Tailwind e componentes revisados contra o documento e as decisões posteriores do usuário | Checklist visual parcial: faltam a matriz completa de resoluções, zoom, leitor de tela, touch e contraste de todos os estados; documento disponível, sem bloqueio de documentação |
| `API.md`                        | Transporte único, services, escopo, paginação e contratos existentes preservados; testes com adapter e checks BFF passaram                                                             | Validação de todos os DTOs críticos e integrações reais depende dos contratos/fixtures do backend; não foi inventado runtime schema para cada resposta                            |
| `SECURITY-AND-MULTI-TENANCY.md` | Chaves por identidade, cancelamento, remount, headers por requisição, checks negativos e troca A/B/A verificados                                                                       | Acesso cruzado real, revogação, concorrência de escrita e propriedade no backend não certificados                                                                                 |
| `PERFORMANCE.md`                | Paginação, imports, dynamic charts, cache e providers revisados; build e checks passaram; nenhuma dependência adicionada                                                               | Sem métricas equivalentes antes/depois; sem alegação de ganho quantitativo                                                                                                        |
| `NAMING-CONVENTIONS.md`         | Novos arquivos/APIs/identificadores técnicos em inglês; nomes decorativos removidos; UI continua PT-BR                                                                                 | URLs públicas em português preservadas por compatibilidade, como autorizado pelo pedido                                                                                           |

## Pendências e riscos

1. Concluir a matriz de QA visual prevista no DESIGN.md: capturas nos seis tamanhos dos dois temas, reflow em 320 px, zoom e verificações completas de contraste/acessibilidade. O contrato já está disponível; não depende de reenvio pelo usuário.
2. Executar uma suíte de integração/E2E com usuários, permissões e dois tenants descartáveis para CRUD, autorização cruzada, revogação e concorrência. Não há script E2E nem fixtures descartáveis configuradas nesta entrega.
3. Verificar autenticação completa (login, recuperação, redefinição, convites e logout), administração privilegiada, integrações e escrita em ambiente de teste isolado. Rotas compilaram, mas isso não comprova a execução de todos esses fluxos.
4. Medir performance com condições equivalentes e revisar acessibilidade com leitor de tela e dispositivos de toque reais.
5. Funil permanece uma estrutura visual, conforme solicitado: sem IA, sem endpoint e sem persistência. Sua interface informa que os rascunhos desaparecem ao recarregar ou trocar de workspace.
6. O runner Node pode emitir o aviso de detecção de módulos dos fontes TypeScript. Os testes passam; não foi alterado o tipo global do pacote apenas para ocultar o aviso.

A implementação e as verificações disponíveis foram executadas. Os itens não verificáveis acima permanecem pendências, sem declaração de conformidade integral ou certificação de segurança.
