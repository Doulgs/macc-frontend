# Login e cadastro HourTech

**Resultado final:** aprovado para o escopo visual e responsivo.

- Referência: [Login HourTech com Brilho Roxo.png](</Users/doulgs/Downloads/Login HourTech com Brilho Roxo.png>)
- Evidências: [comparativo desktop](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/comparativo-desktop.png), [login mobile](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-mobile.png) e [cadastro mobile](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/cadastro-mobile.png).
- Estado: visitantes sem sessão. Referência e capturas desktop em 1779 × 884 px, viewport CSS equivalente e DPR 1. Comparativo em escala de 50%. Mobile capturado em 390 × 844 CSS px, com captura de página inteira para registrar eventual rolagem vertical.

## Comparação

- A composição desktop usa o laptop ao centro, a marca e o texto à esquerda e o painel à direita. No celular, a marca e o painel ocupam uma coluna.
- A fonte Geist mantém a hierarquia e as três linhas da manchete. O fundo, a ampulheta e o título visual são assets fornecidos, com conversão para WebP. Os ícones vêm da biblioteca usada pelo projeto.
- Na primeira captura, o painel estava alto demais, o texto do CTA aparecia escuro e os halos dos cantos deixavam marcas quadradas. O comparativo final mostra alinhamento revisto, CTA com texto branco e brilho contínuo.
- O formulário mantém o identificador da conta exigido pela API e o fluxo de confirmação de e-mail. O cadastro mantém nome, empresa, e-mail, senha e aceite. Google, Apple e links legais foram omitidos porque o projeto não oferece essas integrações e páginas.

## Verificação funcional

- Navegação entre login e cadastro, visibilidade da senha e validação de formulários vazios verificadas no navegador. Cadastro em 390 px sem rolagem horizontal.
- A revisão de interface não criou contas nem iniciou sessões no banco local.

## Revisão após os comentários no navegador

- A ampulheta e o nome HourTech têm a mesma altura no logotipo. Os itens e o texto institucional usam Equipe e Agenda.
- O painel usa vidro fumê com borda neutra. A névoa roxa segue o mouse com atraso suave e desvanece fora do painel. Dispositivos de toque e usuários que preferem movimento reduzido recebem o vidro estático.
- Verificação em 1280 × 1000 CSS px no [estado em repouso](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-vidro.png) e [com o mouse sobre o formulário](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-vidro-hover.png). Cadastro validado em 390 px sem rolagem horizontal.

## Revisão esmeralda V2

- Composição baseada no [mockup centralizado](</Users/doulgs/Downloads/Login futurista HourTech em roxo neon.png>) e cores baseadas na paleta HourTech V2.
- [Login desktop](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-esmeralda-desktop.png) em 1672 × 941 CSS px. A marca, o fundo e a geometria do card seguem a referência. A borda só acende junto ao ponteiro, como solicitado.
- [Estado com neon localizado](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-esmeralda-neon.png). A primeira captura carregou a arte roxa em cache. O import estático versiona o fundo e a captura final mostra a arte esmeralda.
- [Login mobile](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/login-esmeralda-mobile.png) e [cadastro mobile](/Users/doulgs/.codex/visualizations/2026/12/09/01a25918-0a6f-7e30-85bd-942c68c77e14/cadastro-esmeralda-mobile.png) em 390 × 844 CSS px. Validei a navegação, o botão de mostrar senha e a validação de campos obrigatórios para visitantes sem sessão.

final result: passed
