# API.md — Contrato de comunicação e integração

> Escopo: frontend Next.js App Router/TypeScript, integrações HTTP, SDKs e endpoints próprios.
> Público: agentes de IA, desenvolvedores e revisores.
> Objetivo: comunicação tipada, previsível, observável e segura, sem acoplar a UI à infraestrutura.

## 1. Regras de atuação

- DEVE ler `ARCHITECTURE.md` e `SECURITY-AND-MULTI-TENANCY.md` antes de criar ou modificar integrações. Consulte `PERFORMANCE.md` para consultas, cache, paginação e volume de dados.
- DEVE verificar o contrato real (OpenAPI, código do backend, SDK ou documentação existente), versões, autenticação e convenções antes de escrever código.
- NÃO DEVE inventar endpoints, propriedades, códigos de erro, headers, limites, permissões ou formatos de paginação.
- NÃO DEVE adicionar bibliotecas, um BFF, um segundo cliente HTTP ou um segundo cache sem necessidade demonstrável e autorização quando houver impacto relevante.
- Preserve contratos existentes e compatibilidade. Se faltar contrato, declare o bloqueio ou explicite a proposta; não apresente mocks como integração funcional.
- Exemplos deste documento são ilustrativos, não endpoints ou dependências cuja existência esteja confirmada.

## 2. Fronteiras arquiteturais

```text
src/
├── api/                      # Infraestrutura HTTP compartilhada
│   ├── client.ts             # Cliente browser, se necessário
│   ├── server-client.ts      # Opcional, server-only
│   ├── interceptors/
│   └── errors/
├── lib/                      # Instâncias/adaptadores de SDKs
├── types/                    # Contratos transversais
├── modules/customers/
│   ├── services/
│   │   ├── customer.service.ts
│   │   └── customer.server.ts # Opcional, server-only
│   ├── schemas/customer.schema.ts
│   ├── types/customer.types.ts
│   ├── utils/customer.mapper.ts
│   └── hooks/use-customers.ts
└── app/api/                  # Route Handlers publicados pelo Next.js
    └── health/route.ts       # Apenas quando necessário
```

Não crie pastas sem responsabilidade concreta. Os módulos de negócio são proprietários dos seus services, tipos, schemas, mappers e hooks. `src/services/` é reservado a serviços transversais independentes do domínio.

| Camada                        | Responsabilidade                                                        |
| ----------------------------- | ----------------------------------------------------------------------- |
| Component/Screen              | Apresentação e interação; sem transporte HTTP direto                    |
| Hook                          | Consulta/mutação, estados, cancelamento, invalidação                    |
| Service                       | Operações de domínio e adaptação dos contratos                          |
| API client                    | Transporte, configuração, timeout, normalização técnica                 |
| SDK adapter                   | Isolamento de dependências externas em `lib/`                           |
| Route Handler / Server Action | Adaptador server-side com validação e autorização                       |
| Backend                       | Fonte de verdade, regras de negócio, persistência e autorização efetiva |

Fluxo típico: Screen → Hook → Service → HTTP client/SDK → Backend. Server Components podem chamar serviços server-side diretamente; não são obrigados a passar por hooks nem a fazer HTTP contra o próprio Next.js.

## 3. Escolha da estratégia de acesso

| Cenário                                                     | Estratégia                                                                    |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Dados necessários na primeira renderização                  | Server Component + service server-only, se compatível                         |
| Consulta interativa, filtros ou atualização dinâmica        | Hook + mecanismo de dados remotos existente                                   |
| Mutação originada da interface                              | Service client-safe ou Server Action adotada pelo projeto                     |
| Credencial exclusiva do servidor ou integração de terceiros | Service server-only; Route Handler quando HTTP público/interno for necessário |
| Webhook/callback                                            | Route Handler ou backend proprietário, com validação do provedor              |
| API externa acessível pelo browser                          | Cliente existente, autenticação/CORS compatíveis e sem secrets                |

Não use Route Handlers como proxy universal. Só introduza BFF quando houver necessidade de fronteira server-side, agregação, proteção de credenciais ou compatibilidade. Não transforme Next.js em uma cópia do backend.

## 4. Cliente HTTP e configuração

- Reutilize Axios se for o transporte existente; caso contrário, preserve a solução adotada (fetch ou SDK).
- Centralize `baseURL`, timeout, headers técnicos e parsing de erros. Use configuração validada em `src/config/`.
- Configure HTTPS em produção e valide destinos externos. URLs internas/privilegiadas devem permanecer server-side.
- Separe clientes por fronteira de confiança: browser, servidor, público e privilegiado, apenas quando necessário.
- Nunca altere defaults globais com tokens, cookies ou tenant de uma requisição SSR. Passe credenciais e contexto por operação ou instância request-scoped.
- Não encaminhe automaticamente todos os headers/cookies do browser a destinos externos. Use allowlist.
- Configure interceptors uma única vez por instância; remova registros temporários. Não inclua toasts, redirects globais indiscriminados ou regras de negócio na infraestrutura.
- Estabeleça timeouts finitos coerentes com a operação; jobs demorados devem usar fluxo assíncrono quando suportado. Não aumente o timeout para mascarar gargalos.
- Propague `AbortSignal` quando disponível. Cancelar no browser não implica rollback de uma mutação no backend.
- Preserve o request ID/correlation ID autorizado pelo contrato. Não registre tokens ou corpos sensíveis.

## 5. Contratos, DTOs e schemas

Diferencie: `Customer` (modelo consumido pela UI), `CustomerDto` (resposta externa), `CreateCustomerInput` (entrada da operação), `CustomerFormValues` (formulário) e `CustomerFilters` (consulta). Não crie tipos duplicados se forem realmente equivalentes.

- Use TypeScript estrito e `unknown` nas fronteiras não confiáveis. Tipos genéricos de Axios/fetch não validam JSON recebido.
- Reutilize Zod ou o mecanismo existente para parsing de entradas e respostas críticas. Derive tipos de schemas quando apropriado.
- Use mappers para diferenças reais: datas, nomes, enum, dinheiro e campos opcionais. Não espalhe adaptações por componentes.
- Distinga `null`, ausência e string vazia conforme contrato. Não converta valores arbitrariamente.
- Para dinheiro, respeite moeda, escala e arredondamento definidos pelo backend; evite cálculos financeiros com floats sem estratégia acordada.
- Datas devem preservar timezone/instante conforme contrato; formate na apresentação. Datas civis não devem mudar de dia por conversão indevida.
- Não envie objetos inteiros de formulário ou entidade para mutações; monte payload explícito de campos permitidos.

Exemplo adaptável ao contrato real (Axios e Zod somente se adotados):

```ts
// modules/customers/services/customer.service.ts
import { api } from "@/api/client";
import { customerListSchema } from "../schemas/customer.schema";
import type { CustomerFilters } from "../types/customer.types";

export async function getCustomers(filters: CustomerFilters, signal?: AbortSignal) {
  // Exemplo de URL e parâmetros: confirmar no backend.
  const response = await api.get<unknown>("/customers", {
    params: filters,
    signal,
  });
  return customerListSchema.parse(response.data);
}
```

O cliente do exemplo pressupõe autenticação e contexto compatíveis com o contrato existente. Não injete um tenant arbitrário no service. A autorização continua sendo server-side.

## 6. Convenções REST e compatibilidade

Para endpoints novos sob responsabilidade da equipe, prefira recursos e métodos HTTP semânticos. Para endpoints existentes, não renomeie nem altere o contrato sem coordenação.

| Método | Intenção                                 |
| ------ | ---------------------------------------- |
| GET    | Leitura, sem efeitos de negócio          |
| POST   | Criação ou operação explícita            |
| PUT    | Substituição conforme semântica acordada |
| PATCH  | Atualização parcial conforme contrato    |
| DELETE | Remoção conforme política de negócio     |

- Não envie corpo em GET como padrão. Serialize filtros usando o formato documentado.
- Não suponha que POST seja seguro para retry; PUT/DELETE também exigem avaliação de efeitos secundários.
- Preserve formatos de resposta, envelope, IDs e status. Trate `204` sem tentar interpretar JSON.
- Mudanças incompatíveis exigem estratégia de migração/versionamento e consumidores identificados.
- Se houver OpenAPI ou geração de tipos, use o fluxo existente; não edite arquivos gerados manualmente.
- Documente autenticação, permissões, escopo de tenant, input/output, erros, limites e idempotência de cada novo endpoint.

## 7. Erros e experiência do usuário

Normalize erros de transporte de forma compatível com o padrão existente. Exemplo de forma interna (não formato obrigatório do backend):

```ts
export type ApiError = {
  kind:
    | "validation"
    | "unauthenticated"
    | "forbidden"
    | "not-found"
    | "conflict"
    | "rate-limit"
    | "server"
    | "network"
    | "timeout"
    | "cancelled"
    | "unexpected";
  status?: number;
  code?: string;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
};
```

| Condição     | Conduta                                                              |
| ------------ | -------------------------------------------------------------------- |
| 400/422      | Validação, mensagens por campo quando disponíveis                    |
| 401          | Fluxo de sessão existente; não criar loop de refresh                 |
| 403          | Acesso negado; não fazer retry para contornar permissão              |
| 404          | Recurso inexistente ou ocultado por política; respeitar backend      |
| 409/412      | Conflito de versão/estado; recuperar dados e orientar usuário        |
| 429          | Respeitar Retry-After quando presente; evitar tempestade de requests |
| 5xx          | Feedback recuperável e rastreabilidade; retry somente se seguro      |
| Timeout/rede | Diferenciar de erro de negócio; oferecer ação apropriada             |
| Cancelamento | Não exibir como falha operacional ao usuário                         |

- Não exiba mensagem bruta do backend, stack trace, SQL, secrets ou HTML não confiável.
- Não converta falha em array vazio ou falso sucesso. Preserve estados de erro e empty state distintos.
- Mapeie códigos estáveis para mensagens localizadas. Deixe UI/hook decidir feedback e recuperação.
- Em falha de mutação com resultado incerto, verifique o estado real antes de reenviar.

## 8. Sessão, refresh, retries e idempotência

- Reutilize o mecanismo real de autenticação. Não implemente refresh paralelo se o SDK já gerencia sessão.
- Se refresh próprio for necessário, use uma renovação concorrente coordenada por sessão (single-flight), no máximo uma repetição autorizada por request e encerramento previsível quando falhar. Não compartilhe esse estado entre usuários no servidor.
- Não reexecute mutações automaticamente sem garantia documentada de idempotência.
- Para leitura transitória, use backoff exponencial limitado com jitter, respeitando deadline, cancelamento, `Retry-After` e política central. Não faça retry de autorização ou validação.
- Para pagamentos, convites, criação e outras operações com efeitos, use chave de idempotência apenas se o backend suportar. A chave deve representar a mesma intenção, estar vinculada ao escopo autorizado e ser reutilizada em retry dessa intenção. O servidor deve garantir deduplicação atômica.
- Desabilitar botão durante submissão é UX, não garantia de unicidade.

## 9. Consultas, paginação, filtros e mutações

- Paginação deve ocorrer na origem para conjuntos grandes. Use cursor ou offset conforme contrato, com ordenação estável e limites.
- Normalize filtros e ordenação; reinicie paginação ao mudar filtros. Mantenha estado compartilhável na URL quando adequado, sem incluir dados sensíveis.
- Evite chamadas por linha de tabela; prefira contratos agregados ou batch existentes.
- Use debounce em busca textual quando apropriado, cancelamento e descarte de respostas fora de ordem.
- Distingua loading inicial, refetch, empty, erro e sucesso. Preserve dados anteriores somente dentro do mesmo escopo de autorização.
- Use o mecanismo de cache existente. Chaves devem representar identidade/tenant autorizado, permissões quando relevantes, recurso e filtros.
- Após mutações, invalide/refaça apenas consultas afetadas, incluindo listas, detalhes e agregados pertinentes. Atualização otimista somente com rollback seguro e isolamento de contexto.
- Não use Zustand como cache remoto paralelo por conveniência.
- Consulte `PERFORMANCE.md` para política de cache e `SECURITY-AND-MULTI-TENANCY.md` para troca de workspace.

## 10. Route Handlers, Server Actions e webhooks

- Valide método, content type, tamanho, schema, sessão, tenant, permissão e recurso antes da operação.
- Retorne DTO mínimo e códigos de erro coerentes. Não propague headers/payloads privilegiados de upstream.
- Não ofereça proxy com destino livre informado pelo cliente; valide hosts e redirects contra destinos permitidos.
- Server Actions são entradas remotas e exigem a mesma verificação de autorização; não confie no layout ou na visibilidade do botão.
- Webhooks: valide assinatura sobre o corpo original quando o provedor exigir, janela temporal e segredo correto. Trate repetição e eventos fora de ordem conforme contrato; derive tenant a partir de vínculo confiável.
- Jobs e integrações externas precisam de timeout, limites, erros sanitizados e credenciais server-side.
- Para upload/download, valide autorização, tamanho, tipo real e escopo de armazenamento. Não faça arquivos privados passarem por `public/`.

## 11. Observabilidade e testes

Registre operação, duração, status, request ID e categoria de falha, com redaction. Não inclua tokens, cookies, PII ou payload completo por padrão. Evite IDs de tenant/usuário como labels de métrica de alta cardinalidade. Use tooling existente.

Testes mínimos conforme escopo:

- schemas/mappers com entradas válidas, nulas e inválidas;
- services com contrato correto, erros, cancelamento e resposta inesperada;
- refresh concorrente, retry limitado e ausência de repetição indevida de mutação;
- paginação, filtros e resposta fora de ordem;
- invalidação pós-mutação e troca de tenant sem dados residuais;
- Route Handlers com validação, autorização positiva e negativa;
- integração com backend real ou ambiente autorizado quando disponível; mocks não substituem verificação contratual.

## 12. Definition of Done

- [ ] Contrato real confirmado e preservado; mudanças incompatíveis explicitadas.
- [ ] Service no domínio correto; UI sem HTTP direto; transporte reutilizado.
- [ ] Entradas e respostas críticas validadas, DTOs mínimos e tipos coerentes.
- [ ] Autenticação, tenant, permissão e propriedade validados na fronteira efetiva.
- [ ] Erros, timeout, cancelamento, concorrência e retry tratados quando aplicáveis.
- [ ] Paginação, cache e invalidação coerentes; nenhum dado cruza escopos.
- [ ] Testes/checks disponíveis executados e resultados registrados, sem inventar verificações.
- [ ] Documentação/contrato atualizados se necessário; pendências informadas ao usuário.

## 13. Referências

- Next.js — Backend for Frontend: https://nextjs.org/docs/app/guides/backend-for-frontend
- Next.js — Data Security: https://nextjs.org/docs/app/guides/data-security
- OWASP API Security: https://owasp.org/projects/api-security-project/
- Documentação e contratos do backend efetivamente utilizados pelo repositório.
