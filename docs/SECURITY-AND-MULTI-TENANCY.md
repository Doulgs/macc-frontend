# SECURITY-AND-MULTI-TENANCY.md — Segurança, autorização e isolamento de tenants

> Escopo: frontend Next.js, fronteiras server-side, APIs, dados, cache e integrações do SaaS.
> Objetivo: impedir acesso indevido, vazamento entre workspaces e violações de autorização.
> Este contrato é obrigatório para toda funcionalidade protegida, inclusive dashboards e relatórios.

## 1. Regras inegociáveis

- DEVE ler `ARCHITECTURE.md` e, para integrações, `API.md`. Para cache e otimizações, consulte também `PERFORMANCE.md`.
- Negue acesso por padrão. Uma identidade válida não implica acesso a qualquer recurso ou tenant.
- Verifique autorização onde os dados são efetivamente acessados/modificados. UI, Route Groups, layout, middleware/proxy e identificadores enviados pelo browser não são barreiras suficientes.
- Nunca flexibilize isolamento, RLS (se adotado), autenticação, autorização ou validação para resolver bug, teste ou desempenho.
- Não invente roles, claims, headers, tabelas, políticas ou relações de propriedade. Inspecione os contratos reais.
- Não implemente um mecanismo de sessão paralelo nem introduza migrações de segurança sem avaliar consumidores e impactos.
- Se uma garantia depender de backend não acessível, declare a dependência. Não declare o fluxo seguro apenas por bloquear um botão no frontend.

## 2. Modelo de identidade e escopo

| Conceito        | Significado arquitetural                                                |
| --------------- | ----------------------------------------------------------------------- |
| Identity / User | Pessoa ou identidade autenticada                                        |
| Account         | Entidade de conta, conforme modelagem real                              |
| Tenant          | Fronteira lógica de isolamento de dados e operações                     |
| Workspace       | Contexto de trabalho selecionável; pode representar tenant ou subescopo |
| Membership      | Vínculo autorizado entre identidade e escopo                            |
| Role            | Agrupamento de permissões, quando adotado                               |
| Permission      | Capacidade de executar operação em escopo específico                    |
| Resource        | Registro, documento, arquivo, job ou entidade protegida                 |
| Ownership       | Relação de propriedade definida pelo domínio                            |
| Entitlement     | Capacidade habilitada por plano/feature, distinta de permissão          |

Não assuma que account, company, tenant e workspace são equivalentes. Confirme cardinalidades, chaves, hierarquia, possibilidade de múltiplos vínculos, roles globais e regras de transferência com o backend. Se houver campos `tenant`, `tenant_owner` ou equivalentes, preserve a semântica existente: o nome do campo não é prova de identidade, autorização nem propriedade. Não imponha uma nova base de entidades ou migration a partir deste documento.

## 3. Fronteiras de confiança e fluxo autorizado

```text
Browser (não confiável)
  → entrada HTTP / Server Action / leitura server-side
  → autenticação e sessão verificada
  → resolução do tenant solicitado a partir de vínculo autorizado
  → autorização da operação + escopo/propriedade do recurso
  → consulta ou mutação restrita ao escopo
  → DTO mínimo autorizado
  → resposta/cache isolados
```

O servidor pode aceitar um seletor de workspace por URL, header, sessão ou body conforme contrato, mas deve validá-lo contra a identidade e os vínculos vigentes. Não confie em campos vindos do cliente para atribuir `tenant`, proprietário, role ou permissões. Se houver subescopos, valide a hierarquia completa.

O contexto autorizado deve ser request-scoped. Não use singleton mutável com usuário/tenant corrente no servidor. Em background jobs, transporte contexto por mensagem autenticada e valide a autorização/escopo apropriados à operação.

## 4. Autenticação e sessões

- Reutilize o provedor e o fluxo existentes. Use bibliotecas estabelecidas em vez de criptografia, JWT ou sessão caseiros.
- Se JWT for adotado, verifique assinatura, algoritmo permitido, emissor, audiência, validade e claims exigidos pelo contrato. Decodificar token no browser não valida identidade. Claims desatualizados não devem manter privilégios revogados indefinidamente.
- Para cookies de sessão, use atributos HttpOnly, Secure em produção, SameSite adequado ao fluxo e escopo mínimo de domínio/path. Proteja mutações contra CSRF quando cookies/credenciais automáticas forem usados.
- Não introduza persistência de access/refresh tokens em localStorage, sessionStorage ou Zustand persist. Se o mecanismo atual usar armazenamento client-side, avalie o risco e planeje migração autorizada, sem quebrar a sessão arbitrariamente.
- Fluxos de login, recuperação, convite e mudança de senha devem usar tokens de propósito limitado, expiração e uso único quando aplicável; não revele existência de contas desnecessariamente.
- Logout deve revogar/encerrar sessão conforme suporte do backend, limpar cache/estado privado, cancelar operações e impedir reapresentação de dados anteriores. Considere sincronização entre abas.
- Para operações críticas, aplique reautenticação/MFA conforme política existente. Rate limiting não deve permitir bloqueio abusivo de contas.
- Nunca logue credenciais, tokens, cookies ou códigos de recuperação.

## 5. Autorização: RBAC, escopo e regras de negócio

Se o projeto adotar RBAC, roles são composição de permissões; não são substitutas de ownership, membership ou regras específicas do recurso. Use políticas/serviços centralizados já existentes. Exemplo conceitual: `customers:read`, `customers:create`, `customers:update`, `customers:delete`, `customers:export`; os nomes não definem o contrato real.

A decisão precisa considerar:

1. Identidade autenticada e sessão vigente.
2. Associação ativa ao tenant/workspace e subescopo solicitado.
3. Permissão para a ação, incluindo regras específicas de recurso/campo.
4. Propriedade, estado e restrições de negócio.
5. Entitlement do plano, se aplicável (feature habilitada não concede permissão).

- Não derive permissão a partir de rota, email, nome de role exibido, `isAdmin` enviado pelo cliente ou feature flag visual.
- Permissões globais administrativas devem ser explícitas, restritas e auditadas; não trate admin de workspace como admin de plataforma.
- Proíba escalada de privilégio: atribuição de roles, convites e alterações de membership precisam de autoridade server-side para o papel alvo e tenant alvo.
- Revogação de membership/role deve invalidar decisões e caches relevantes de acordo com a política de sessão.
- UI pode ocultar ou desabilitar ações com base em permissões, mas requisições diretas continuam sujeitas à autorização.
- Respostas 403/404 devem seguir política consistente para não revelar recursos de terceiros.

## 6. Isolamento de dados

| Operação                       | Garantia exigida                                                  |
| ------------------------------ | ----------------------------------------------------------------- |
| Listagem, busca e autocomplete | Apenas registros do escopo autorizado                             |
| Detalhe por ID                 | Verificar ID e escopo, não apenas existência                      |
| Criação                        | Atribuir escopo a partir do contexto verificado                   |
| Atualização/exclusão           | Restringir alvo e campos ao contexto e permissão                  |
| Operação em lote               | Validar todos os alvos; definir atomicidade e tratamento de falha |
| Agregação/dashboard/exportação | Aplicar o mesmo escopo a contagens, totais, relatórios e arquivos |
| Relacionamentos                | Impedir referências cruzadas não autorizadas entre tenants        |
| Jobs/webhooks                  | Vínculo confiável entre evento, identidade de serviço e tenant    |

Exemplo de consulta conceitual para banco compartilhado (nomes ilustrativos; use parâmetros e schema reais):

```sql
SELECT id, name
FROM customers
WHERE tenant_id = :authorized_tenant_id
  AND id = :customer_id;
```

`authorized_tenant_id` é resolvido no servidor, não copiado cegamente da requisição. Essa condição não substitui verificação de membership, permissões e políticas de recurso.

- Em banco relacional compartilhado, considere constraints e chaves compostas por tenant para relações e unicidade de negócio quando compatíveis com modelagem real. Não transforme unicidade global legítima em unicidade local por suposição.
- Aplique escopo na consulta, não filtre todos os dados na UI. Para writes, restrinja a própria operação e use transação/controle de concorrência quando necessário.
- Se houver RLS, use políticas explícitas de leitura e escrita, incluindo condição para os novos valores. Teste com o papel efetivo da aplicação, não apenas usuário privilegiado. Não desabilite políticas nem exponha service credentials que as contornem.
- Se isolamento depender de schema/database por tenant, resolva a conexão a partir de contexto verificado; não aceite identificadores SQL livres vindos do cliente. Evite reuso de contexto incorreto em pools.
- Mudanças de modelagem, índices, constraints ou políticas exigem migration revisada e testes; não aplique em ambiente compartilhado sem autorização.

## 7. Exemplo de operação server-side

Pseudocódigo: adapte funções e nomes ao repositório, sem criar uma segunda camada de autorização se ela já existir no backend.

```ts
async function getCustomer(requestedWorkspace: string, customerId: string) {
  const identity = await requireVerifiedSession();
  const scope = await resolveAuthorizedScope(identity, requestedWorkspace);
  await requirePermission(identity, scope, "customers:read");
  const customer = await repository.findWithinScope(scope, customerId);
  if (!customer) throw notFoundError();
  await authorizeResource(identity, scope, customer, "read");
  return toAuthorizedCustomerDto(customer, identity, scope);
}
```

Se a autorização efetiva pertencer a um backend externo, implemente/valide essas garantias lá; o frontend apenas usa o contrato e aplica controles de apresentação. Não confie em filtros locais como segurança.

## 8. Troca de workspace: protocolo obrigatório

1. Ao iniciar a troca, interrompa a apresentação de dados privados do escopo anterior (estado transitório/skeleton).
2. Valide o novo vínculo na fonte autorizadora e obtenha contexto atualizado. Não confirme seleção inválida.
3. Cancele requisições anteriores quando possível; associe operações a contexto/geração e ignore resultados atrasados. Cancelamento client-side não desfaz efeitos no servidor.
4. Limpe ou segmente caches, stores, filtros, seleção, formulários e dados persistidos vinculados ao contexto anterior. Nunca reaproveite placeholder do tenant antigo.
5. Desconecte subscriptions e canais realtime anteriores; autorize a nova inscrição. Descarte eventos atrasados do contexto antigo.
6. Atualize navegação, sessão/contexto e dados da nova seleção de forma coerente. Se houver falha, recupere um estado autorizado e conhecido, nunca uma mistura de escopos.
7. Teste alternância rápida A → B → A, requests em andamento, logout/login em outra conta, múltiplas abas e revogação de acesso.

Não invente um header `X-Tenant-ID` nem confie em um workspace armazenado localmente como autorização. O estado de UI é apenas seleção; a prova de acesso vem da camada autorizadora.

## 9. Cache, SSR, realtime e armazenamento

- Chaves de dados privados devem representar identidade/tenant autorizado, escopo e versão de permissões quando relevante, mais recurso/filtros.
- Nunca reutilize cache de usuário A para usuário B ou tenant A para B. Mesmo usuários do mesmo workspace podem possuir permissões diferentes.
- Não use cache persistente compartilhado para resultados privados sem desenho explícito de particionamento, invalidação e autorização por acesso. Por padrão, evite cache HTTP compartilhado de respostas privadas; use `private, no-store` para dados sensíveis quando aplicável.
- Não dependa dos defaults de cache do Next.js; confira versão, fetch, renderização, headers, CDN e revalidação. Não inclua tokens ou PII em chaves/logs.
- Stores SSR e clientes server-side não podem carregar identidade/tenant global mutável entre requests.
- Canais realtime precisam de autorização server-side e escopo; não basta filtrar mensagens depois de recebidas no browser.
- Arquivos privados não pertencem a `public/`. Autorize upload, download, exclusão, exportação e emissão de links assinados; validade curta, escopo mínimo e controle de acesso ao objeto. Prefixos de caminho não substituem política de storage.
- Service workers e cache offline, se existentes, não podem conservar conteúdo privado após logout ou expiração de acesso sem estratégia explicitamente aprovada.

## 10. Fronteira Next.js e proteção de entradas

- `(private)` é organização de rotas, não segurança. Proxy/middleware e layouts são verificações iniciais; Route Handlers, Server Actions e serviços server-only protegem acessos próprios.
- Mantenha código privilegiado server-only e DTOs mínimos ao atravessar para Client Components. Não reexporte serviços privilegiados por barrels consumidos pelo browser.
- Valide parâmetros, JSON, formulários, paginação, tamanho e tipos no servidor. Schemas no frontend são UX.
- Evite mass assignment: aceite somente campos editáveis. Não permita alterar tenant, proprietário, role, preço ou status reservado via payload genérico.
- Use queries parametrizadas/ORM corretamente; evite HTML não confiável e sanitização caseira; valide destinos de redirects e chamadas externas.
- Para upload, limite tamanho e tipo real, trate nome/caminho como não confiáveis e aplique política de processamento/armazenamento.
- Configure CORS com origens autorizadas quando necessário; CORS não é autenticação. Não use origem curinga com credenciais.
- Avalie CSP, HSTS, frame-ancestors, nosniff e referrer policy conforme implantação; teste integrações e não afrouxe políticas indiscriminadamente.
- Não permita que uma URL arbitrária do cliente controle chamadas privilegiadas do servidor (SSRF); use allowlist e valide redirecionamentos.

## 11. Segredos, dados pessoais e integrações

- Variáveis `NEXT_PUBLIC_*`, `public/` e bundles client-side são públicos. Não coloque secrets nesses locais, no Git, em documentação, logs, URLs ou mensagens de erro.
- `.env.example` deve conter nomes e placeholders não sensíveis. Credenciais reais ficam em mecanismo autorizado, com privilégio mínimo e rotação.
- Não use credenciais administrativas no browser nem contorne políticas de acesso em produção. Separe ambientes e credenciais.
- Minimize dados em respostas, telemetria, exports e fixtures. Nunca use dados reais sensíveis em mocks sem autorização e tratamento apropriado.
- Respeite política de retenção, descarte e privacidade aplicável; requisitos legais específicos devem ser validados com responsáveis. Não prometa conformidade jurídica apenas por seguir este arquivo.
- Webhooks e integrações: valide assinatura/autenticidade, escopo, idempotência e vínculo externo com tenant. Não derive tenant apenas de campo livre no payload.
- Aplique limites por identidade/tenant/operação quando suportados, evitando que um tenant monopolize recursos compartilhados. Não confie em IP fornecido por header arbitrário.

## 12. Auditoria, suporte e incidentes

Audite operações críticas conforme capacidade existente: acesso administrativo, alteração de permissões/membership, mudanças de configuração, exportação e operações sensíveis. Registre ator verificado, tenant, ação, alvo mínimo, resultado, horário e correlation ID. Não registre segredos, payloads completos ou dados pessoais desnecessários. Proteja leitura e alteração dos registros e defina retenção.

Acesso de suporte/impersonação, se previsto, exige permissão explícita, escopo, tempo limitado, identificação do operador real e auditoria. Não crie bypass administrativo informal.

Ao detectar possível vazamento, não amplie exposição nem copie dados para logs. Interrompa a mudança insegura, registre evidências mínimas, informe o responsável e priorize contenção e correção com autorização adequada. Não revogue credenciais, apague dados ou altere produção sem autorização.

## 13. Matriz de testes de segurança

Crie fixtures isoladas: usuário A membro de tenant A, usuário B membro de tenant B, usuário com dois vínculos, usuário sem vínculo e papéis com permissões distintas. Teste com o papel/credencial efetivamente usado em produção.

| Cenário                                                  | Resultado esperado                                             |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| Sem sessão acessa rota/endpoint privado                  | Negado/redirect conforme contrato, sem dados                   |
| Usuário autorizado lê recurso do próprio escopo          | Permitido conforme permissão                                   |
| Usuário A solicita ID de B, inclusive por URL direta     | Negado, sem revelar dados de B                                 |
| Usuário altera seletor de tenant para escopo sem vínculo | Negado                                                         |
| Usuário sem permissão chama mutação diretamente          | Negado, nenhuma alteração                                      |
| Payload tenta alterar tenant/role/owner não permitido    | Rejeitado ou ignorado conforme contrato; privilégio preservado |
| Lote mistura recursos de escopos diferentes              | Nenhum efeito indevido; política de atomicidade respeitada     |
| Listagem, busca, agregação, export e storage             | Nenhum dado de terceiros                                       |
| Troca de tenant durante request/subscription             | Nenhum dado anterior aparece no novo contexto                  |
| Logout e login de outra conta                            | Nenhum dado residual                                           |
| Permissão revogada durante sessão                        | Acesso negado conforme política de revogação                   |
| Cache SSR/CDN com duas sessões                           | Conteúdo não cruzado                                           |
| Webhook inválido, repetido ou fora do escopo             | Rejeitado/deduplicado sem efeito indevido                      |

Execute testes negativos e positivos no backend/fronteira autorizadora, não só testes de UI. Ausência de ambiente ou credenciais deve ser reportada, nunca substituída por alegação de aprovação.

## 14. Definition of Done

- [ ] Identidade, vínculo, escopo, permissão e propriedade verificados na camada efetiva.
- [ ] Leitura, escrita, relacionamentos, agregações, arquivos e jobs isolados por tenant.
- [ ] Campos permitidos validados; nenhuma confiança em dados privilegiados do browser.
- [ ] Cache, stores, SSR, realtime e troca de workspace seguros.
- [ ] Secrets server-only e logs/respostas minimizados.
- [ ] Testes de acesso direto, acesso cruzado, revogação e concorrência executados quando aplicáveis.
- [ ] Dependências de backend e verificações não realizadas explicitadas.
- [ ] Nenhuma política enfraquecida para melhorar desempenho ou satisfazer testes.

## 15. Referências

- OWASP — Multi-Tenant Application Security: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP — Authorization: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP — API Security Top 10: https://owasp.org/projects/api-security-project/
- Next.js — Authentication: https://nextjs.org/docs/app/guides/authentication
- Next.js — Data Security: https://nextjs.org/docs/app/guides/data-security
