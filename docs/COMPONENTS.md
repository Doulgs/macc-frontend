# COMPONENTS.md — Arquitetura e construção de componentes React

> **Escopo:** componentes React/TypeScript compartilhados e componentes de domínio no frontend Next.js App Router.
> **Referência concreta:** `dialog.zip`, família `dialog/` com 17 arquivos TypeScript, incluindo a fachada composta, o adaptador `Dialog` e o hook de abertura. Os nomes públicos dos exemplos foram normalizados para o padrão adotado neste documento; o ZIP original não foi alterado.
> **Padrão adotado:** Compound Components + Composition API + Public Facade + Scoped State Management, conforme a complexidade.
> **Público:** agentes de IA, desenvolvedores e revisores.

Este documento complementa `ARCHITECTURE.md` e `DESIGN.md`. A arquitetura define onde o código pertence; este contrato define como construir suas unidades de interface; o Design System determina sua aparência. Consulte também `API.md`, `SECURITY-AND-MULTI-TENANCY.md` e `PERFORMANCE.md` quando pertinentes.

**DEVE** indica requisito; **NÃO DEVE**, restrição; **RECOMENDADO**, preferência contextual. Os padrões observados no modal são a referência, não uma obrigação de reproduzir toda a sua complexidade. As melhorias e exemplos novos abaixo são diretrizes propostas, não uma descrição de código já implementado.

## 1. Instruções para agentes

1. Leia o `AGENTS.md` e os contratos aplicáveis. Consulte as instruções Next.js e as versões efetivamente instaladas.
2. Localize o componente existente e seus consumidores, a API pública, os tokens, os primitives, a infraestrutura de animação e os testes disponíveis.
3. Determine se a tarefa pertence à UI compartilhada ou a um domínio. Identifique o menor nível de complexidade suficiente.
4. Preserve nomes públicos, comportamento, acessibilidade, tema, composição e compatibilidade, salvo mudança explícita de contrato.
5. Reutilize as abstrações existentes; não crie um segundo Button, Dialog, Select ou Card para resolver variações locais.
6. Implemente e valide o comportamento, incluindo estados de erro, fechamento, foco, navegação e isolamento quando aplicáveis.
7. Revise os imports e o diff. Informe mudanças, decisões, validações e riscos restantes.

Não replique bugs da referência. Não instale dependências, altere contratos públicos ou refatore famílias não relacionadas apenas para uniformizar a estrutura.

## 2. Princípios de construção

- Alta coesão por família de componentes; baixo acoplamento entre famílias.
- Composition over Configuration: slots e composição antes de multiplicar booleanos e variantes incompatíveis.
- Um ponto de entrada público; detalhes internos encapsulados.
- Separação de estrutura, comportamento, estilo, contratos e integração quando a complexidade justificar.
- Primitivos acessíveis existentes como fundação; componentes customizados como camada de composição e identidade visual.
- Estado na menor fronteira proprietária possível; APIs controladas e imperativas somente quando fizerem sentido.
- Extensibilidade por props nativas, `children`, `className`, callbacks e slots compatíveis, sem permitir contornar invariantes.
- Compatibilidade com App Router, SSR, temas dark/light, responsividade e tecnologias assistivas.

## 3. Localização e níveis de complexidade

| Categoria                          | Localização                                                    | Estrutura                                                                 |
| ---------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Primitivo simples                  | `src/components/ui/` ou categoria existente                    | Um arquivo ou pasta pequena                                               |
| Família genérica composta          | `src/components/<categoria>/<nome>/`                           | `index.ts`, `core/`, `parts/` conforme necessidade                        |
| Componente de domínio              | `src/modules/<dominio>/components/`                            | Arquivo ou família local                                                  |
| Infraestrutura compartilhada de UI | `src/components/_shared/` ou local equivalente já estabelecido | Tokens auxiliares, configurações e helpers puros                          |
| Provider transversal               | `src/providers/`                                               | Composição dos providers, sem duplicar o provider proprietário da família |

O ZIP não contém o caminho absoluto da família no repositório. Use o caminho existente, sem mover `dialog/` apenas para satisfazer esta tabela.

### Nível 1 — Simples

Exemplo: Badge, EmptyState, separador. Um arquivo com contrato e renderização é suficiente. Não crie contexto, store, provider ou seis subpastas por convenção.

### Nível 2 — Composto

Exemplo: Card com Header, Body e Footer, Accordion, Tabs. Use uma fachada pública e partes independentes. Adicione `core/` apenas se houver fundação, contratos ou comportamento compartilhado. Contexto apenas quando as partes precisarem compartilhar estado.

### Nível 3 — Subsistema de UI

Exemplo: Modal, gerenciador de drawers ou notificações quando houver múltiplas instâncias e API imperativa. Use a estrutura completa abaixo somente quando houver responsabilidades reais para cada pasta.

## 4. Anatomia da família de referência

Estrutura observada no arquivo fornecido:

```text
dialog/
├── index.ts
├── core/
│   ├── modal-root.tsx
│   ├── modal-context.tsx
│   ├── modal-portal.tsx
│   ├── modal-overlay.tsx
│   ├── modal-content.tsx
│   ├── modal-types.ts
│   └── modal-styles.ts
├── parts/
│   ├── modal-header.tsx
│   ├── modal-body.tsx
│   ├── modal-footer.tsx
│   ├── modal-close.tsx
│   └── modal-transition.tsx
├── service/
│   ├── modal-store.ts
│   ├── modal-provider.tsx
│   └── use-modal.ts
└── integrations/
    └── legacy-dialog.tsx
```

| Unidade         | Responsabilidade                                                       | Limite                                                            |
| --------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `index.ts`      | Fachada, composição pública e exports explícitos                       | Não concentra implementação, estado ou regra de negócio           |
| `core/`         | Root, contexto, primitives, portal, overlay, conteúdo, tipos e estilos | Não importa `parts/`, `service/` ou `integrations/`               |
| `parts/`        | Slots e composições visuais reutilizáveis                              | Pode consumir `core/`; não depende de `service/` ou adaptadores   |
| `service/`      | Store, provider, API imperativa e hooks de consumo                     | Coordena instâncias; não duplica comportamento estrutural do core |
| `integrations/` | Adaptadores e compatibilidade com APIs existentes                      | Compõe as unidades internas; não redefine a implementação         |

Arquivos internos usam imports diretos relativos entre unidades da família; não importam o próprio `index.ts`. Imports entre famílias usam a API pública. Use alias `@/` para cruzar fronteiras maiores conforme `ARCHITECTURE.md`. Não crie dependências circulares.

```mermaid
flowchart TD
  I[API pública / index.ts] --> C[core]
  I --> P[parts]
  I --> S[service]
  I --> A[integrations]
  P --> C
  S --> P
  S --> C
  A --> P
  A --> C
  C --> R[Primitivos / utilitários compartilhados]
```

O diagrama representa dependências permitidas no modelo de referência, não uma necessidade de usar todas as camadas.

## 5. Fachada pública e Compound Components

O `dialog/index.ts` utiliza `Object.assign(ModalRoot, {...})` para disponibilizar uma API namespaced, além de exports individuais e aliases de compatibilidade.

```tsx
// Exemplo reduzido com a nomenclatura pública adotada
export const Modal = Object.assign(ModalRoot, {
  Portal: ModalPortal,
  Overlay: ModalOverlay,
  Content: ModalContent,
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
  Transition: ModalTransition,
});
```

DEVE:

- Preferir named exports e nomes públicos explícitos; usar `export type` para contratos TypeScript.
- Nomear componentes em PascalCase pelo seu propósito, sem prefixos ou sufixos decorativos, temporais ou de versão (como `New`, `V2` ou `Custom`). Usar `Modal`, `Card`, `Drawer` e `Panel`, com slots como `Modal.Header` e `Modal.Body`. Aplicar a mesma convenção a providers (`ModalProvider`) e hooks (`useModal`, `useModalService`). Não criar uma segunda fachada apenas para distinguir versões; preservar compatibilidade durante migrações aprovadas.
- Manter a API namespaced como forma de composição principal quando a família oferecer slots correlacionados.
- Expor exports individuais somente quando forem pontos de consumo intencionais (como no modal de referência).
- Exportar providers, hooks e tipos necessários ao consumidor. Não exportar contexto, store interna ou helpers sem uma necessidade comprovada.
- Manter aliases legados enquanto houver consumidores e até que uma migração aprovada os substitua.
- Isolar entradas server-safe de entradas client-side quando necessário. O barrel com `"use client"` de `dialog` é adequado à sua fachada interativa, mas não é padrão obrigatório para outras famílias.

NÃO DEVE usar `export *` indiscriminado, importar a fachada a partir do próprio componente, mutar objetos públicos a cada render ou publicar todos os detalhes internos.

### Exemplo de consumo declarativo (API de referência com nomenclatura adotada)

```tsx
<Modal open={open} onOpenChange={setOpen} hasDescription>
  <Modal.Portal>
    <Modal.Overlay />
    <Modal.Content size="lg">
      <Modal.Header title="Editar cliente" subtitle="Atualize os dados." />
      <Modal.Body>{/* Formulário do módulo de clientes */}</Modal.Body>
      <Modal.Footer>
        <Modal.Close asChild>
          <Button variant="outline">Cancelar</Button>
        </Modal.Close>
        <Button onClick={handleSave}>Salvar</Button>
      </Modal.Footer>
    </Modal.Content>
  </Modal.Portal>
</Modal>
```

O domínio é responsável por `open`, `setOpen`, formulário, persistência e `handleSave`. Quando houver salvamento assíncrono, passe o estado `busy` apropriado e feche somente após o sucesso, conforme o contrato do fluxo.

## 6. Core: Root, Context e primitives

### Root

A referência recebe `open`, `onOpenChange`, `busy`, `hasDescription`, `closeOnBackdrop`, callbacks de fechamento e `layer`. A Root não renderiza o conteúdo de negócio: fornece contexto e coordena o Radix Root.

- Prefira o padrão controlado quando o consumidor precisar coordenar o estado. Se houver modo não controlado, defina precedência e semântica explicitamente; não alterne de modo durante o ciclo de vida.
- Concentre invariantes e políticas de interação em uma autoridade única: por exemplo, `close(reason)`.
- Preserve callbacks externos, informe motivos de eventos por união discriminada quando úteis e garanta que um fechamento bloqueado não altere o estado inadvertidamente.
- O pai controlado pode alterar `open` diretamente; documente a diferença entre solicitação de fechamento e mudança programática externa.
- Não coloque chamadas HTTP, permissões de negócio ou dados de domínio na Root genérica.

### Context

O modal tem `ModalContext`, `useModalContextOptional()` e `useModalContext()`. O hook estrito lança erro legível fora da Root; o opcional suporta hierarquia e cálculo de camada.

- Inicialize contexto com `null` quando não existir valor válido fora do provider.
- Exporte hooks estritos para consumo interno; adicione versão opcional somente quando houver caso real de ausência legítima.
- Mantenha contrato e estado restritos à família e sua árvore. Não transforme o contexto de UI em estado global da aplicação.
- Use memoização ou contextos menores quando medições mostrarem renders excessivos; não adicione memoização automática a toda Root.

### Primitives e comportamento

O modal envolve primitives de `radix-ui`, com `asChild`, `forceMount`, portal e callbacks de foco e interação. Reutilize a versão e o estilo de import já adotados. Não reimplemente focus trap, posicionamento, dismiss ou navegação por teclado quando a primitive oferece suporte adequado.

Portals, stacking, interação fora do componente, animação de saída e restauração de foco são decisões coordenadas. Não altere um isoladamente sem testar a composição completa. Verifique particularmente se `forceMount` mantém traps ou elementos ativos após o fechamento.

## 7. Parts: slots visuais e composição

Os slots `ModalHeader`, `ModalBody`, `ModalFooter`, `ModalClose` e `ModalTransition` possuem responsabilidades distintas. Body e Footer aceitam props nativas; Header compõe título, descrição, ícone e fechamento; Close compõe eventos; Transition anima mudança de etapa.

- Nomeie partes pela responsabilidade, não pela posição arbitrária no arquivo.
- Slots de layout recebem `children`, `className` e props HTML apropriadas quando úteis.
- Não faça fetch, mutações de negócio, controle de permissões ou navegação de domínio em slots genéricos.
- Slots dependentes da Root consomem o hook de contexto interno.
- Use `asChild` somente quando a primitive, o elemento e o contrato de ref/props forem compatíveis.
- Preserve semântica HTML: `header`, `footer`, `button`, títulos e descrições acessíveis quando pertinentes.
- Componentes de domínio devem compor esses slots, em vez de alterar o componente compartilhado para um caso específico.

```tsx
// Padrão observado em parts/modal-footer.tsx
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { modalFooterClass } from "../core/modal-styles";

export function ModalFooter({ className, ...props }: ComponentPropsWithoutRef<"footer">) {
  return <footer className={cn(modalFooterClass, className)} {...props} />;
}
```

Esse é o padrão preferencial para slots simples: tipagem nativa, extensão controlada de estilo e encaminhamento de atributos.

## 8. TypeScript, props, eventos e refs

- Arquivos e pastas em `kebab-case`; componentes e tipos em `PascalCase`; hooks em `camelCase` com prefixo `use`.
- Prefira funções nomeadas para componentes; constantes nomeadas para fachadas, stores e mapas.
- Contratos públicos compartilhados e unions ficam em `<familia>-types.ts` quando o conjunto justificar extração. Tipos locais pequenos podem permanecer junto à função, como na referência.
- Use `import type`, `export type`, `ReactNode`, `ComponentPropsWithoutRef<...>` e generics quando representarem o contrato correto.
- Use `unknown` antes de validação; evite `any`, asserções não justificadas e supressão de erros.
- Props customizadas devem ser removidas do spread para não vazar atributos inválidos ao DOM.
- Preserve os eventos fornecidos pelo consumidor; chame o callback externo e respeite `event.defaultPrevented` antes de executar comportamento padrão, quando essa for a semântica contratada.
- Separe props controladas pelo componente das props extensíveis. O último `{...props}` não deve permitir sobrescrever `disabled`, eventos, atributos ARIA obrigatórios ou invariantes internos.
- Refs devem alcançar o elemento prometido pela API, inclusive em composição `asChild`. Verifique a versão de React e das primitives antes de escolher `forwardRef` ou ref como prop; preserve contratos existentes.
- Um botão de fechamento não deve submeter um formulário por acidente. Para `asChild`, assegure o tipo de elemento e comportamento de teclado; não suponha que `disabled` funcione em elementos não-button.

## 9. Estilos, tokens e variantes

A referência utiliza `cn` de `@/lib/utils`, Tailwind, mapas de tamanhos `as const`, classes semânticas e estilos compartilhados em `core/modal-styles.ts`.

- Use tokens definidos no `DESIGN.md` e estilos do projeto: por exemplo, `bg-card`, `text-foreground`, `border-border`, `bg-overlay`, `bg-modal-body` e `shadow-dialog` quando já existentes.
- Não introduza cor, sombra, raio ou espaçamento arbitrário em desacordo com o Design System. Não presuma que os tokens do ZIP estão configurados em outro repositório.
- Centralize classes extensas, variantes e regras compartilhadas quando sua manutenção justificar. Mantenha classes curtas e específicas junto ao slot; a referência faz ambos.
- Mapas de variantes devem ter chaves tipadas e classes Tailwind completas, estaticamente detectáveis. Não monte nomes de classes por concatenação dinâmica que o compilador não detecta.
- Use `cn(base, variante, className)` para extensão consistente. Preserve os estilos estruturais e de acessibilidade que não podem ser sobrescritos; documente limites de customização.
- Use atributos semânticos e identificadores de estado quando úteis, como `data-modal="true"` e `group/modal`. Não use seletores frágeis ou dependências implícitas entre famílias sem justificativa.
- Teste dark/light, largura mínima, conteúdo longo, zoom e scroll interno. O modal usa `max-h`, `min-h-0`, `max-w-full`, body rolável e header/footer não encolhíveis; aplique conceitos equivalentes somente onde fizerem sentido.

Exemplo de mapa existente:

```ts
export const modalSizeClasses = {
  sm: "w-[360px]",
  md: "w-[480px]",
  lg: "w-[640px]",
  xl: "w-[960px]",
  full: "w-[calc(100vw-24px)]",
} as const;
```

Esses valores representam o modal de referência, não tamanhos universais de todos os componentes.

## 10. Animações e ciclo de vida

A referência usa Framer Motion, `AnimatePresence`, `useReducedMotion` e configurações de `../../_shared/animation-config`. O arquivo compartilhado não foi incluído no ZIP; confirme sua API antes de reutilizá-lo.

- Reutilize as configurações compartilhadas de spring, duração e reduced motion, quando existentes.
- Distinga transição de entrada/saída do componente de transição interna entre etapas. Não crie animações concorrentes sobre o mesmo estado sem necessidade.
- Presença visual e estado aberto são conceitos distintos; um item fechado pode permanecer temporariamente montado para sua animação de saída.
- Remova a instância após a conclusão real da saída ou mecanismo de cleanup confiável, inclusive se animação for desabilitada.
- Garanta que animações não mantenham foco, overlay interativo, scroll lock ou eventos ativos indevidamente. Teste abertura seguida de fechamento rápido e modais empilhados.
- Respeite `prefers-reduced-motion` e, quando usado pelo projeto, `prefers-reduced-transparency`.
- Não bloqueie ações por efeitos decorativos nem introduza uma biblioteca de animação diferente sem justificativa.

## 11. Service: estado escopado e API imperativa

O modal de referência possui uma factory `createModalStore()`, um provider, um hook de serviço e um alias de consumo. Na nomenclatura pública adotada, os três últimos são `ModalProvider`, `useModalService()` e `useModal()`.

A store utiliza closure, snapshots imutáveis, `Set` de listeners, `subscribe`/unsubscribe e `useSyncExternalStore`. O provider cria uma instância via `useState(createModalStore)`; a store não é singleton de módulo. `open<T>()` retorna `{ id, close, onResult }`, e `close()` resolve o resultado antes da remoção visual.

| Método                | Contrato de referência                           |
| --------------------- | ------------------------------------------------ |
| `open<T>(options)`    | Cria instância e retorna handle tipado e Promise |
| `close(id, result?)`  | Marca fechada, resolve o resultado e notifica    |
| `closeAll()`          | Fecha as instâncias abertas                      |
| `remove(id)`          | Remove instância já fechada                      |
| `getSnapshot()`       | Retorna snapshot atual                           |
| `subscribe(listener)` | Registra observador e retorna cleanup            |
| `destroy()`           | Resolve pendências abertas e limpa instâncias    |

### Quando adotar

- Estado de um único componente: `useState`, props controladas ou reducer.
- Coordenação interna de slots: Context local.
- Instâncias múltiplas e abertura por consumidores distantes: provider escopado e store, se necessário.
- Estado global de negócio: mecanismos do projeto; não use a store de UI como substituto.

### Regras obrigatórias de implementação

- O provider possui a store e seu ciclo de vida. Não armazene instâncias, promises, callbacks ou dados de tenants em singleton de módulo compartilhado entre requisições.
- Snapshot deve manter identidade enquanto o estado não mudar; alterações devem ser imutáveis. SSR/hidratação devem ter snapshots coerentes.
- Identificadores estáveis, fechamento idempotente e resultados resolvidos no máximo uma vez.
- Limpe assinaturas, instâncias e promises em teardown, inclusive na troca de workspace, logout ou escopo de autenticação. O provider local não garante sozinho a separação entre workspaces: monte-o ou reinicialize-o na fronteira correta.
- Verifique Strict Mode, reexecução de efeitos, chamadas concorrentes, desmontagem durante animação, fechamento em lote e falhas de callbacks.
- A API imperativa deve aplicar as mesmas políticas relevantes da API declarativa. Se fechamento programático for uma exceção deliberada, documente e restrinja a exceção.
- Não persista conteúdo de modal, funções ou handles em localStorage ou Zustand persistido. Não coloque credenciais ou dados privados desnecessários em estado de UI.
- Use generics no limite público; mantenha conversões de tipos internos justificadas, encapsuladas e cobertas por testes.
- Considere hooks/selectors especializados apenas se existirem problemas de assinatura ampla ou renderizações medidos.

### Consumo imperativo — exemplo com a nomenclatura adotada

```tsx
const { open } = useModal();

async function confirmAction() {
  const { onResult } = open<boolean>({
    title: "Confirmar operação",
    description: "Confirme para continuar.",
    content: ({ close }) => <Button onClick={() => close(true)}>Confirmar</Button>,
  });
  const confirmed = await onResult;
  if (confirmed !== true) return;
  // Delegar ao hook/service do domínio.
}
```

O consumidor precisa estar dentro de `ModalProvider`. Abertura deve ocorrer em evento ou fluxo apropriado, não durante render. `undefined` pode representar cancelamento; se precisar distinguir cancelamento, erro e sucesso, defina contrato explícito. A referência atual não fornece `busy` em `ModalOpenOptions`; não invente essa prop em chamadas sem implementar e aprovar a extensão.

## 12. Integrations: compatibilidade e migração

O `Dialog` legado compõe Root, Portal, Overlay, Content, Header e Body. Aceita `composed` para que o consumidor forneça seus próprios slots; por padrão envolve `children` em Body. O arquivo `index.ts` também exporta aliases `DialogBody`, `DialogFooter` e `DialogClose`.

- Adaptadores traduzem contratos antigos para a composição atual, sem duplicar estilos, acessibilidade ou lógica estrutural.
- Preserve consumidores existentes ao introduzir uma nova fachada. Verifique usos antes de remover aliases, alterar defaults ou mudar semântica.
- Não crie modo legado para um componente que não tenha contrato anterior.
- Não confunda integração com API externa ou regra de negócio. Use `API.md` e serviços de domínio para integração HTTP.
- Documente descontinuação e migração incremental quando aprovadas; não migre consumidores fora da tarefa por conta própria.

## 13. Next.js, RSC e fronteiras de execução

- Server Components por padrão; `"use client"` nas entradas que exigem hooks, contexto interativo, eventos ou APIs do navegador.
- Slots estáticos como ModalBody e ModalFooter não precisam de diretiva própria quando não usam recursos client-side. Isso não significa que sejam Server Components se importados dentro do grafo client-side.
- Não transforme todo o layout, tela ou módulo em client por conveniência. Uma entrada namespaced client deve ser consumida como tal; valide composição e exports com RSC na versão instalada.
- Props que atravessam a fronteira servidor-cliente devem ser serializáveis segundo React/Next.js; funções de render e callbacks do exemplo imperativo pertencem ao lado cliente, salvo mecanismos específicos suportados.
- Acesso a `document`, `window` e storage somente em contexto seguro para execução no navegador. O modal captura `document.activeElement` em callback de foco, não no escopo de módulo.
- Nenhum segredo, SDK privilegiado ou service server-only pode entrar no grafo client-side. A UI não é fronteira de autorização.

## 14. Acessibilidade e comportamento

Todo componente interativo deve funcionar por teclado, mouse e toque quando aplicável. Garanta nome acessível, semântica, foco visível, contraste e mensagens compreensíveis. Botões apenas com ícone precisam de nome acessível; ícones decorativos devem ser ocultados de leitores de tela.

Para overlays e dialogs, verifique:

- Título acessível sempre presente; descrição associada apenas quando existir, sem referências ARIA quebradas.
- Foco inicial apropriado, focus trap quando modal, restauração de foco segura e alternativa quando o elemento anterior desaparecer.
- Escape, clique externo, botão Fechar e fechamento programático consistentes com a política declarada. O modal usa `closeOnBackdrop = false` e protege fechamento solicitado via Root quando `busy`.
- Modal empilhado: somente o superior recebe dismiss/teclado conforme contrato; foco, z-index, overlay e scroll devem permanecer corretos durante saída.
- Estado ocupado/desabilitado compreensível; callbacks e spreads não devem reabilitar inadvertidamente ações bloqueadas.
- `asChild` não deve gerar elementos interativos aninhados nem substituir semântica nativa sem suporte equivalente.
- Movimento reduzido e conteúdo rolável sem cortar ações ou foco.

Não declare conformidade de acessibilidade apenas por usar Radix UI; valide a composição final.

## 15. Performance e fronteiras de domínio

- Componentes genéricos recebem dados e callbacks; serviços de domínio e autorização ficam nas camadas apropriadas.
- Evite re-render global a cada mudança local. Meça antes de adicionar memoização, dividir contextos ou introduzir selectors.
- Não duplique estado derivável ou sincronize props com estado por efeito desnecessário.
- Não monte conteúdo pesado sem necessidade; avalie lazy loading e custo das bibliotecas existentes conforme `PERFORMANCE.md`.
- Limpe efeitos e subscriptions. Não ignore promises pendentes ou retenção de ReactNodes após fechamento.
- Valide workspace, sessão e permissões no backend. Esconder um botão ou desabilitar modal não protege uma operação.

## 16. Pontos de atenção identificados na referência (revisão estática)

Os itens a seguir são riscos ou melhorias de contrato observáveis no ZIP. Não foram executados testes e não há evidência de falha em produção. Não são tarefas automáticas de refatoração: valide o impacto e altere apenas quando estiverem no escopo.

| Arquivo / ponto                          | Observação                                                                                                                                                                         | Diretriz para evolução                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `modal-close.tsx`                        | `disabled={busy}` precede `{...props}`; `disabled` recebido pode sobrescrever a proteção visual. `close()` da Root ainda bloqueia quando busy. `type` também pode ser sobrescrito. | Compor `busy` e `disabled`, garantir eventos/tipo e testar `asChild` e formulários.                             |
| `modal-root.tsx`                         | A união de motivos é repetida, embora `ModalCloseReason` exista em `modal-types.ts`.                                                                                               | Reutilizar o tipo central em vez de duplicar o contrato.                                                        |
| `modal-provider.tsx` / `modal-store.ts`  | A store é criada por provider, mas a fronteira de montagem por workspace não está no ZIP.                                                                                          | Garantir desmontagem/reinicialização no layout apropriado e testar troca de tenant/logout.                      |
| `modal-store.ts` / API imperativa        | `close(id)` e `closeAll()` atuam diretamente na store; `ModalOpenOptions` não inclui `busy`.                                                                                       | Não prometer paridade de proteção busy sem contrato e implementação. Definir política de fechamento e testá-la. |
| `modal-store.ts`                         | `options as ModalOpenOptions` e conversão do resultado para `T` são uma fronteira de type erasure interna; `close(id, result?)` recebe `unknown`.                                  | Preservar o handle tipado, documentar fechamento por ID e testar contratos de resultado.                        |
| `modal-provider.tsx`                     | `layer={index}` depende da posição no array, que pode mudar quando instâncias são removidas.                                                                                       | Testar stacking durante saídas concorrentes; usar identificador de camada estável se necessário.                |
| `modal-portal.tsx` / `modal-content.tsx` | `AnimatePresence`, `forceMount` e restauração de foco interagem no ciclo de saída.                                                                                                 | Testar foco, remoção, Escape, overlay, scroll lock e reduced motion com Radix e Framer Motion instalados.       |
| `modal-provider.tsx`                     | Tanto o provider quanto o hook de serviço assinam a lista completa de instâncias.                                                                                                  | Medir renders em consumidores; otimizar assinaturas somente se necessário.                                      |
| `modal-header.tsx` / `modal-root.tsx`    | `hasDescription` é informado manualmente na composição direta; Header usa `subtitle`.                                                                                              | Manter ambos coerentes; considerar contrato menos suscetível a divergência em evolução aprovada.                |
| `modal-provider.tsx`                     | Cleanup com `store.destroy()` é executado no efeito; Strict Mode e remontagens merecem validação.                                                                                  | Testar promises abertas e teardown sob reexecução de efeitos.                                                   |

O ZIP não inclui `Button`, `cn`, configuração Tailwind, `_shared/animation-config`, dependências, consumidores, testes ou arquivos de configuração do Next.js. Portanto, compatibilidade de versões, comportamento efetivo e fidelidade visual não foram comprovados.

## 17. Procedimento de criação de um novo componente

1. Pesquise componentes equivalentes e APIs públicas existentes.
2. Determine localização (global ou domínio), consumidores e nível de complexidade.
3. Defina contrato mínimo: props, slots, estados, eventos, refs, acessibilidade e comportamento em erro.
4. Implemente a base com primitives existentes e tokens semânticos. Extraia tipos/estilos apenas se houver responsabilidade compartilhada.
5. Adicione `parts/` quando houver composição real. Introduza context/provider/store somente quando a coordenação exigir.
6. Exponha a fachada pública em `index.ts` quando houver família de arquivos. Adicione adaptador legado somente para contratos existentes.
7. Integre em uma tela ou módulo consumidor sem inverter dependências.
8. Valide tipos, lint, testes, build e comportamento real conforme os scripts disponíveis. Registre o que não puder executar.
9. Atualize contratos ou exemplos de consumo se a API pública mudar com aprovação.

### Exemplo de família composta sem estado (proposta, não existente no ZIP)

```text
panel/
├── index.ts
├── core/
│   └── panel-root.tsx
└── parts/
    ├── panel-header.tsx
    ├── panel-body.tsx
    └── panel-footer.tsx
```

```tsx
// panel/index.ts — sem "use client" se todo o grafo for compatível
import { PanelRoot } from "./core/panel-root";
import { PanelHeader } from "./parts/panel-header";
import { PanelBody } from "./parts/panel-body";
import { PanelFooter } from "./parts/panel-footer";

export const Panel = Object.assign(PanelRoot, {
  Header: PanelHeader,
  Body: PanelBody,
  Footer: PanelFooter,
});
```

```tsx
<Panel>
  <Panel.Header>Resumo</Panel.Header>
  <Panel.Body>{children}</Panel.Body>
  <Panel.Footer>{actions}</Panel.Footer>
</Panel>
```

Esse exemplo ilustra apenas composição de API, não a anatomia visual de cards/painéis do `DESIGN.md`. Se não houver benefício real na fachada composta, mantenha um componente simples. Não introduza `Panel` se houver equivalente no projeto.

## 18. Antipatterns

| Evitar                                                      | Preferir                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| Um arquivo gigante com todas as variantes, efeitos e fluxos | Responsabilidades coesas e slots quando úteis                 |
| Uma pasta completa com arquivos vazios para cada Badge      | Complexidade proporcional à necessidade                       |
| API com dezenas de booleanos de aparência                   | Slots, props tipadas e variantes semânticas                   |
| Store singleton para modais de todos os usuários            | Store de propriedade do provider e escopo de sessão/workspace |
| Context para qualquer prop de layout                        | Props e children primeiro                                     |
| Imports de consumidores para `core/` e `parts/` internos    | Fachada pública                                               |
| Import do próprio barrel em arquivos internos               | Imports relativos diretos                                     |
| Cópia de primitives de acessibilidade                       | Reuso e composição da primitive instalada                     |
| Estilos hardcoded específicos do dark mode                  | Tokens semânticos do Design System                            |
| Spread que sobrescreve invariantes                          | Composição explícita de props e eventos                       |
| API pública quebrada por conveniência                       | Adaptador e migração aprovada                                 |
| Fetch e autorização no Button ou Dialog genérico            | Domínio e backend responsáveis                                |
| `"use client"` em todas as unidades                         | Fronteiras interativas deliberadas                            |

## 19. Definition of Done

- [ ] Componente está na camada e no domínio corretos; estrutura proporcional à complexidade.
- [ ] Reutiliza primitives, componentes, tokens e padrões existentes.
- [ ] API pública explícita e tipada, com nomes sem prefixos ou sufixos decorativos ou de versão; imports internos sem ciclos; nenhum detalhe interno exposto sem motivo.
- [ ] Slots possuem responsabilidade clara e não contêm regras de negócio indevidas.
- [ ] Estado possui proprietário definido; não há singleton indevido, estado duplicado ou vazamento de tenant.
- [ ] Eventos, `className`, refs e props nativas preservam invariantes e comportamento documentado.
- [ ] Interações funcionam por teclado, mouse e toque quando aplicável; nomes acessíveis, foco e ARIA corretos.
- [ ] Dark/light, responsividade, conteúdo longo, loading, disabled e erros verificados quando aplicáveis.
- [ ] Animações respeitam movimento reduzido e cleanup; fechamento, saída e empilhamento testados quando aplicáveis.
- [ ] API imperativa resolve resultados e pendências corretamente; provider respeita sessão/workspace e desmontagem.
- [ ] Fronteiras RSC/client e SSR/hidratação preservadas.
- [ ] Compatibilidade com consumidores anteriores validada; alterações de contrato explicitadas.
- [ ] Typecheck, lint, testes e build pertinentes executados ou impedimentos informados. Nenhuma validação inventada.
- [ ] Diff restrito ao escopo; documentação atualizada quando necessário.

## 20. Registro no AGENTS.md

Adicionar à tabela de direcionamento existente, fora dos marcadores gerenciados pelo Next.js:

```markdown
| [`docs/COMPONENTS.md`](docs/COMPONENTS.md) | Criação, alteração e refatoração de componentes React, slots, Compound Components, props, contextos, providers, stores de UI, animações e APIs públicas |
```

Para mudanças em interfaces, consultar `ARCHITECTURE.md`, `COMPONENTS.md` e `DESIGN.md` em conjunto. Para componentes com integração HTTP, dados privados, estado escopado ou otimização, consultar os demais contratos pertinentes. Não duplicar este documento dentro de `AGENTS.md`.
