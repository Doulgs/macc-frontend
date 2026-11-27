# PERFORMANCE.md — Desempenho, escalabilidade e eficiência

> Escopo: frontend Next.js App Router/React/TypeScript, renderização, navegação, dados, cache, recursos estáticos e integrações do SaaS.
> Objetivo: manter a experiência responsiva e previsível à medida que crescem usuários, tenants e volume de dados, sem sacrificar segurança, correção ou manutenibilidade.
> Público: agentes de IA, desenvolvedores e revisores.

## 1. Regras obrigatórias

- Leia `ARCHITECTURE.md`, `API.md` e `SECURITY-AND-MULTI-TENANCY.md` quando a tarefa afetar renderização, dados, cache ou integrações. Consulte `DESIGN.md` quando afetar a interface.
- Confirme versões instaladas, configuração, mecanismos de cache, ambiente de execução e scripts existentes. Para Next.js, consulte a documentação local indicada no `AGENTS.md`; não assuma defaults de versões anteriores.
- Priorize medição, correção e simplicidade. Otimize gargalos demonstrados; não introduza memoização, cache, bibliotecas ou abstrações indiscriminadamente.
- Segurança, autorização, isolamento de tenant e integridade dos dados têm precedência sobre desempenho.
- Não modifique configurações globais de renderização/cache para resolver uma única tela sem avaliar impacto nas demais rotas.
- Não invente resultados de benchmark, metas atingidas ou garantias de performance. Registre ambiente, dados, metodologia e limitações.
- Não adicione dependências, infraestrutura, filas, CDN, cache distribuído ou serviços pagos sem necessidade demonstrável e autorização quando houver impacto relevante.

## 2. Diagnóstico antes da otimização

1. Identifique o fluxo crítico, o sintoma e as condições para reprodução.
2. Estabeleça uma baseline com dados representativos (inclusive tenants grandes, quando possível, usando dados de teste autorizados).
3. Classifique o gargalo: rede, backend, banco, renderização servidor, hidratação, JavaScript, layout, imagens, memória ou cache.
4. Faça a menor alteração capaz de resolver a causa, respeitando fronteiras arquiteturais.
5. Compare antes/depois sob condições equivalentes e valide efeitos colaterais.
6. Registre resultados, trade-offs e próximos passos; reverta otimizações sem benefício demonstrável quando apropriado.

Priorize build de produção (`next build`/script equivalente e execução do artefato gerado) para medir experiência real; o servidor de desenvolvimento possui overhead próprio. Use profiling de desenvolvimento quando necessário para identificar causas. Não compare números de ambientes diferentes como se fossem equivalentes.

Ferramentas possíveis, conforme disponíveis: Chrome DevTools (Network, Performance, Memory), React DevTools Profiler, Lighthouse, Web Vitals/RUM, análise de bundles, tracing/APM do backend e planos de execução de queries em ambiente autorizado. Não instale ferramentas apenas para cumprir uma lista.

## 3. Métricas e orçamentos

Metas de referência, não SLA contratado. Calibre por rota, dispositivo, região, perfil de rede e carga real. Core Web Vitals: avalie o percentil 75 das visitas reais, separando mobile e desktop quando houver amostra suficiente.

| Métrica                          | Referência inicial                        | O que representa                                   |
| -------------------------------- | ----------------------------------------- | -------------------------------------------------- |
| LCP                              | até 2,5 s                                 | Renderização do maior elemento de conteúdo         |
| INP                              | até 200 ms                                | Responsividade às interações                       |
| CLS                              | até 0,1                                   | Estabilidade visual                                |
| TTFB                             | até 800 ms como referência de diagnóstico | Latência até o primeiro byte; não é Core Web Vital |
| API p50/p95                      | Definir por operação e ambiente           | Latência típica e de cauda                         |
| JS transferido por rota          | Baseline + orçamento acordado             | Custo de download/parse/execução                   |
| Erros, timeouts e cache hit rate | Baseline e metas por serviço              | Confiabilidade e eficiência                        |

Para fluxos autenticados, meça também tempo até dados úteis, navegação entre módulos, aplicação de filtros, resposta de mutações e troca de workspace. Lighthouse/lab ajuda no diagnóstico, mas não substitui INP e demais métricas de campo. Não trate uma pontuação isolada como critério universal de aprovação.

## 4. Renderização e App Router

- Server Components são a opção inicial para UI sem necessidade de interatividade cliente. Mantenha secrets, SDKs privilegiados e leitura autorizada no servidor.
- Use Client Components nos menores limites práticos: eventos, estado, APIs do browser, bibliotecas interativas e providers. Não transforme layout raiz ou módulo inteiro em Client Component por conveniência.
- Passe props serializáveis e mínimas através da fronteira server/client. Não serialize entidades completas, credenciais ou dados de outros escopos.
- Não faça HTTP contra Route Handlers do próprio Next.js a partir do servidor quando um service server-only compartilhado resolver a mesma operação com segurança.
- Escolha renderização estática, dinâmica, streaming e mecanismos de revalidação de acordo com o contrato da rota e a versão instalada. Não force estático em páginas privadas nem desative cache globalmente sem avaliar consequências.
- Use `loading.tsx` e limites de Suspense adequados quando melhorarem a experiência, sem esconder falhas ou renderizar conteúdo protegido antes da autorização.
- Paralelize operações independentes após a resolução de seus pré-requisitos de autenticação/tenant. Operações dependentes, sequenciais ou transacionais não devem ser paralelizadas artificialmente.
- Evite waterfalls de dados no servidor e no cliente. Busque dados no proprietário correto, não em todos os componentes filhos.
- Mantenha layouts compartilhados estáveis; providers globais devem ser mínimos, necessários e não disparar consultas irrelevantes em toda navegação.
- Use navegação e prefetch nativos quando apropriado; avalie listas com muitos links e consultas caras. Prefetch não é autorização.

## 5. Estratégia de dados e cache

Diferencie cache de request/render, cache persistente server-side, cache de navegação, cache de dados no cliente e cache HTTP/CDN. Confirme comportamento, duração e invalidação de cada mecanismo na versão instalada. Não presuma que Axios, SDKs ou clientes externos tenham o mesmo comportamento do `fetch` integrado ao framework.

| Tipo de dado                                   | Estratégia inicial                                                               |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| Asset público versionado                       | Cache longo quando o mecanismo de versionamento permitir                         |
| Conteúdo público compartilhável                | Cache/revalidação conforme frescor do domínio                                    |
| Dado privado de workspace                      | Sem cache compartilhado até provar isolamento, autorização e invalidação         |
| Sessão, permissões e dados altamente sensíveis | Sem cache compartilhado; estratégia privada explícita e compatível com revogação |
| Indicadores e relatórios pesados               | Agregação/cache por escopo, janela, filtros e permissões, quando justificado     |
| Estado temporário de UI                        | Estado local; não persistir sem necessidade                                      |

### 5.1 Chaves e isolamento

- Cache de dados privados deve considerar tenant/workspace autorizado, usuário ou perfil efetivo quando o resultado variar por identidade/permissão, operação, filtros, ordenação, paginação e demais dimensões relevantes.
- Uma chave contendo o ID do tenant não substitui autorização. Autorize leitura e preenchimento do cache; não confie em identificador fornecido pelo browser.
- Não permita cache compartilhado de respostas personalizadas por CDN/proxy sem política segura, explicitamente validada.
- Não use um singleton server-side mutável para armazenar sessão ou tenant corrente. Não grave tokens, PII ou resultados privados em logs de cache.
- Se não for possível demonstrar a segurança do cache privado, mantenha a consulta sem cache compartilhado.

Exemplo conceitual de chave cliente (adapte à biblioteca existente; valores de escopo devem vir do contexto autorizado):

```ts
const customerListKey = (
  scope: {
    tenantId: string;
    principalScope: string;
  },
  filters: {
    search: string;
    page: number;
    pageSize: number;
  },
) =>
  ["customers", scope.tenantId, scope.principalScope, "list", filters.search, filters.page, filters.pageSize] as const;
```

`principalScope` é um identificador não secreto que representa a identidade/escopo efetivo quando necessário. Não use o token de acesso como chave. O exemplo não estabelece contrato do backend nem exige biblioteca de consulta.

### 5.2 Frescor, invalidação e concorrência

- Defina frescor e expiração conforme domínio; não aplique o mesmo TTL a todas as entidades. Permissões revogadas e operações financeiras exigem tratamento compatível com suas garantias de consistência.
- Após mutação bem-sucedida, invalide apenas consultas afetadas (detalhe, lista, indicadores e agregações pertinentes) no escopo correto. Use APIs suportadas pela versão instalada.
- Atualizações otimistas somente para operações reversíveis e com rollback, confirmação do servidor e proteção contra respostas fora de ordem. Não presuma sucesso em operações críticas.
- Deduplicate requisições idênticas dentro do mesmo escopo, quando seguro. Limite retries e aplique backoff/jitter conforme `API.md`; não gere tempestades de refresh/retry.
- Ao trocar tenant ou efetuar logout, cancele ou invalide requisições antigas, limpe/segmente estado e cache, encerre subscriptions e impeça que respostas atrasadas preencham o novo contexto.
- Evite persistência indiscriminada de dados privados em localStorage, service workers, cache offline ou IndexedDB.

## 6. Listagens, filtros, dashboards e relatórios

- Faça paginação, busca, ordenação e filtros no backend quando o volume não for pequeno e limitado. Confirme contrato de paginação; use cursor ou offset conforme API e requisitos de estabilidade.
- Defina tamanho máximo de página e limites de exportação em conjunto com o backend. Não faça download de todas as páginas para montar uma tabela.
- Use debounce em busca textual remota quando necessário (por exemplo, 250–400 ms como ponto de partida a validar); não atrase ações explícitas nem toda interação por padrão.
- Cancele ou ignore respostas obsoletas; mantenha parâmetros coerentes com a URL quando a navegação precisar ser compartilhável.
- Evite N+1 de chamadas e queries. Prefira endpoints que retornem o DTO necessário ou agregações adequadas, sem expor colunas extras.
- Não carregue todos os módulos, tabs e detalhes antecipadamente. Carregue dados quando necessários, preservando acessibilidade e previsibilidade.
- Virtualize listas extensas apenas quando o profiling mostrar benefício. Preserve navegação por teclado, foco, leitura acessível e comportamento de scroll.
- Dashboards: carregue agregados, não coleções brutas; priorize KPIs essenciais, desacople gráficos pesados e evite atualizar todos os cards ao mudar filtro local.
- Exports grandes devem ser paginados/streamed ou jobs assíncronos quando a infraestrutura suportar, com autorização e escopo mantidos. Não crie filas sem necessidade.

## 7. React, estado e formulários

- Estado local para interação local; URL para filtros compartilháveis; mecanismo de dados remotos existente para server state; Zustand/Context apenas quando compartilhamento justificar.
- Evite duplicar estado derivável ou copiar todo o cache remoto para stores globais.
- Use seletores estreitos e estáveis no Zustand; não assine a store inteira quando um campo for suficiente.
- Evite Contexts monolíticos que propagam mudanças de alta frequência a toda a árvore. Separe responsabilidades conforme necessidade real.
- `useMemo`, `useCallback` e `memo` não são obrigatórios. Use quando custo/identidade forem relevantes e medidos ou necessários ao contrato da biblioteca; considere recursos do React Compiler se efetivamente adotado.
- Não execute trabalho pesado, side effects ou requisições no corpo de render. Use efeitos apenas para sincronização necessária; limpe timers, listeners, requests e subscriptions.
- Use keys estáveis de domínio; não use índices para listas reordenáveis ou com estado por item.
- Formulários extensos: use a estratégia de assinatura/validação do React Hook Form existente, evitando observar todos os campos na raiz. Não relaxe validação server-side para acelerar input.

## 8. Bundle, assets e interface

- Mantenha código server-only fora do bundle cliente. Não reexporte módulos privilegiados por barrels consumidos pelo browser.
- Prefira imports seletivos e verifique o bundle real antes de reorganizar imports por suposição. Não carregue bibliotecas inteiras por uma única operação simples.
- Considere lazy loading para editores, gráficos, mapas, diagramas e modais pesados não essenciais na renderização inicial. Use o mecanismo compatível com Next.js/React instalado; não desative SSR indiscriminadamente.
- Reutilize primitivas do shadcn/ui e tokens do `DESIGN.md`. Evite bibliotecas de UI e ícones redundantes.
- Use `next/image` quando adequado, dimensões/aspect ratio estáveis e `sizes` coerente; configure origens remotas restritas. Arquivos privados exigem fluxo de entrega autorizado.
- Priorize somente imagens/fontes críticas; não aplique preload a tudo. Otimize formatos e dimensões, use fontes/subsets necessários e mecanismo de fontes existente.
- Reserve espaço para imagens, gráficos, tabelas e skeletons para reduzir CLS. Skeletons devem reproduzir estrutura aproximada sem esconder erro definitivo.
- Animações devem ser curtas, não bloquear interações, evitar layout thrashing e respeitar `prefers-reduced-motion`. Preserve contraste, foco e acessibilidade.
- Não carregue analytics/scripts de terceiros no caminho crítico sem necessidade. Avalie consentimento, custo e impacto de segurança.

## 9. Backend, banco e integrações

Estas regras descrevem contratos de integração, não autorização para alterar infraestrutura ou banco que estejam fora do escopo do repositório.

- Propague paginação, filtros e projeções suportadas; não compense um endpoint ineficiente transferindo todo o processamento para o browser.
- Avalie índices com base em queries reais, seletividade, ordenação e planos de execução. Em multi-tenancy, considere escopo do tenant nos índices conforme padrão de consulta; não crie índices compostos cegamente.
- Evite N+1, overfetch, contagens caras por linha e agregações repetidas. Avalie custo de escrita, armazenamento e manutenção antes de adicionar índices ou materializações.
- Aplique timeout, limites de concorrência, backpressure e tratamento de falhas conforme contrato. Não dispare `Promise.all` sem limite sobre coleções grandes.
- Realtime/polling: limite escopo e frequência, pause polling quando adequado, limpe subscriptions e reconexões; nunca desative verificação de tenant para otimizar.
- Conexões, pool, workers e escalabilidade devem respeitar runtime, limites e topologia efetivos. Não configure concorrência ou pool com valores arbitrários de produção.
- Consultas e jobs precisam manter autorização/isolamento também durante otimização, precomputação, cache e execução em lote.

## 10. Observabilidade e regressões

- Instrumente latência, erros e tamanho de resposta por operação/rota normalizada; use request ID/tracing quando disponível. Evite labels de alta cardinalidade, dados sensíveis e IDs de usuário/tenant em métricas por padrão.
- Correlacione frontend e backend sem propagar secrets. Meça sucesso, erro, timeout, retry e comportamento de cache separadamente.
- Valide cenários cold/warm cache, primeira navegação e navegação recorrente, redes lentas e volume representativo. Teste mobile e desktop conforme escopo.
- Para PRs de performance, informe baseline, cenário, alteração, resultado, limitações e impacto sobre custo, segurança e manutenção. Não imponha meta absoluta sem histórico e ambiente acordados.
- Se não houver ambiente de produção, dados representativos ou ferramenta de medição, registre a limitação. Teste funcional não prova ganho de desempenho.

## 11. Antipatterns

| Evite                                       | Prefira                                            |
| ------------------------------------------- | -------------------------------------------------- |
| `use client` no layout raiz sem necessidade | Limites cliente pequenos                           |
| Cache global de respostas privadas          | Cache isolado e autorizado ou sem compartilhamento |
| Requisição duplicada por componente         | Service compartilhado e deduplicação segura        |
| Listar tudo para filtrar no browser         | Paginação e filtros no backend                     |
| Memoizar todo componente                    | Profiling e otimização seletiva                    |
| Colocar dados remotos em várias stores      | Uma fonte de verdade e invalidação explícita       |
| Prefetch de todos os registros              | Priorização e carregamento sob demanda             |
| Timeout/retry ilimitado                     | Limites e backoff conforme contrato                |
| Desativar RLS/autorização para acelerar     | Otimizar query/política preservando segurança      |
| Medir apenas no `next dev`                  | Build de produção e cenários equivalentes          |

## 12. Definition of Done

- [ ] Gargalo e escopo identificados; baseline registrada quando aplicável.
- [ ] Renderização, fronteiras server/client e dependências adequadas à versão instalada.
- [ ] Consultas, paginação, payloads, concorrência e invalidação revisados.
- [ ] Cache e estado isolados por contexto; nenhum vazamento entre tenants/usuários.
- [ ] Autorização, integridade, acessibilidade e estados de erro preservados.
- [ ] Build, lint, tipagem e testes existentes executados conforme escopo e disponibilidade.
- [ ] Medições antes/depois comparáveis ou limitação declarada; sem alegações não verificadas.
- [ ] Nenhuma dependência/infraestrutura ou configuração global introduzida sem justificativa.
- [ ] Alterações, trade-offs, resultados e pendências documentados.

## 13. Referências

- Documentação local do Next.js indicada pelo bloco gerenciado em `AGENTS.md`.
- Next.js — Production Checklist: https://nextjs.org/docs/app/guides/production-checklist
- Next.js — Caching: https://nextjs.org/docs/app/guides/caching
- React — `memo`: https://react.dev/reference/react/memo
- Web Vitals: https://web.dev/articles/vitals
- Contratos do backend, ferramentas de observabilidade e configuração efetiva do repositório.
