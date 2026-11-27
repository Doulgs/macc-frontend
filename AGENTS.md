# AGENTS.md

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Instruções do projeto

Este arquivo é o ponto de entrada para agentes de IA. Consulte os contratos em `docs/` conforme o escopo, antes de implementar. Uma tarefa pode exigir vários documentos.

| Documento                                                                  | Quando consultar                                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                             | Qualquer alteração de código, criação de módulos, organização, rotas e refatoração                                                                                                                                          |
| [`docs/DESIGN.md`](docs/DESIGN.md)                                         | UI/UX, componentes, layouts, responsividade, temas e identidade visual                                                                                                                                                      |
| [`docs/API.md`](docs/API.md)                                               | HTTP, services, SDKs, contratos, endpoints, webhooks, erros e integrações                                                                                                                                                   |
| [`docs/SECURITY-AND-MULTI-TENANCY.md`](docs/SECURITY-AND-MULTI-TENANCY.md) | Autenticação, autorização, sessões, dados privados, workspaces, permissões, cache privado e isolamento de tenants                                                                                                           |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md)                               | Renderização, cache, consultas, paginação, dashboards, bundles, assets e escalabilidade                                                                                                                                     |
| [`docs/COMPONENTS.md`](docs/COMPONENTS.md)                                 | Criação, alteração e refatoração de componentes React, Compound Components, slots, props, contextos, providers, stores de UI, animações e APIs públicas                                                                     |
| [`docs/NAMING-CONVENTIONS.md`](docs/NAMING-CONVENTIONS.md)                 | Obrigatório para qualquer criação, alteração ou refatoração de código. Define o idioma inglês, nomenclatura de arquivos, diretórios, rotas, componentes, funções, variáveis, tipos, APIs e demais identificadores técnicos. |

### Regras globais

1. Leia os documentos aplicáveis e instruções locais antes de alterar código. Verifique versões, contratos e configurações efetivamente instalados; não invente APIs ou dependências.
2. Inspecione o código existente e preserve padrões, alterações locais e funcionalidades fora do escopo. Prefira a menor solução compatível.
3. Segurança, autorização e isolamento de tenants são invariantes; nenhuma otimização ou convenção visual pode enfraquecê-los.
4. Em caso de conflito entre contratos ou documentação do framework, não faça alteração incompatível silenciosamente: explique a divergência e adote solução segura compatível ou sinalize o bloqueio.
5. Não faça commit, push, PR, deploy, alteração destrutiva ou migração em ambiente compartilhado sem autorização explícita.
6. Execute as validações disponíveis pertinentes ao escopo. Não alegue testes ou medições não realizados.
7. Ao concluir, informe alterações, decisões relevantes, verificações, limitações e pendências. Atualize a documentação quando o contrato aprovado mudar.

Mantenha este índice curto. Novas instruções especializadas devem ser adicionadas a `docs/` e referenciadas aqui. Não edite manualmente o bloco gerenciado pelo Next.js.
