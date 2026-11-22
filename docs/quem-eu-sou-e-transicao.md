# Quem Eu Sou e a tomada verde para Abordagem

Especificação de implementação · 9 de novembro de 2026

**Ordem da página** — Hero → Projetos → Quem Eu Sou (03) → tomada verde → Abordagem (04) → Contato. Projetos e Quem Eu Sou se encontram sobre o mesmo creme `#F2EFE5`. A tomada começa na saída de Quem Eu Sou e entrega o verde `#334632` à Abordagem.

Esta revisão do FigCraft está implementada na Home local. Os capítulos podem ser editados no Payload, e a tomada verde conecta Quem Eu Sou a Abordagem.

| Referência no FigCraft | Página e camadas |
|---|---|
| Ordem e encaixe das seções | `Hero`, frame `582`. Atlas `515` em y=0, tomada `583` em y=1024 e Abordagem `1927` em y=4098. |
| Atlas desktop e mobile | `Quem Eu Sou / Atlas editorial`, página `2549`. Desktop `2550`, `2607`, `2664`. Mobile `2751`, `2793`, `2835`. |
| Histórias e comportamento | Na mesma página, modais `2721`, `2731`, `2741` e `2877`, `2886`, `2895`. Prancha de handoff `2904`. |
| Roteiro da tomada | `Motion / Tomada verde`, página `593`. Fluxo `Quem Eu Sou → Abordagem`, início `596`, chegada `1814`. |

[Atlas desktop](referencias/quem-eu-sou-atlas-desktop.png) · [Atlas mobile](referencias/quem-eu-sou-atlas-mobile.png) · [Modal](referencias/quem-eu-sou-atlas-modal.png) · [Frente verde](referencias/tomada-verde-sobre-abordagem.png)

## Quem Eu Sou (`#sobre`)

O atlas coloca uma foto principal e seu texto no eixo central, deslocado à direita no desktop. Imagens menores aparecem em alturas diferentes, algumas recortadas pelas bordas. As fotos e textos dos capítulos podem ser substituídos no CMS. O protótipo usa o retrato e os estudos visuais existentes como conteúdo provisório.

| Elemento | Desktop, frame 1440 × 1024 | Mobile, frame 390 × 844 |
|---|---|---|
| Foto principal | 442 × 462, x=606 e y=132 | 286 × 310, x=78 e y=100 |
| Título | x=606, y=627, largura 510. Panchang 800, 36 px | x=24, y=451, largura 344. Panchang 800, 26 px |
| Resumo | x=606, y=729, largura 510. General Sans 20 px | x=24, y=533, largura 344. General Sans 17 px |
| História | Link abaixo do resumo e botão circular de 44 px sobre a foto | Mesmos gatilhos, com margem lateral de 24 px no texto |
| Navegação | Números 01–03 e setas abaixo, alinhados à direita | Números à esquerda e setas à direita, abaixo do texto |

Usar as coordenadas como referência visual. Organizar título, resumo e CTA em fluxo e deixar os fragmentos numa camada posicionada. Recortar a área artística com `overflow: clip` ou equivalente, sem criar rolagem horizontal na página. Reservar a proporção das fotos e usar o enquadramento definido no FigCraft. Em janelas baixas ou com zoom elevado, deixar o conteúdo crescer em vez de cortar texto ou controles.

O creme recebe **três feixes diagonais verde `#334632`**, com opacidade de aproximadamente **14%, 13% e 8%** e bordas difusas. A referência usa blur de 47 px no desktop e 32 px no mobile. Colocar a luz atrás das fotos e do texto, com `aria-hidden` e `pointer-events: none`. Reproduzir a suavidade com gradientes ou elipses em CSS, sem textura de ondas, curvas de nível ou animação contínua. Títulos e controles usam verde profundo `#14251B`.

### Capítulos e rolagem

1. Entrar em **Olhar**. A passagem de Projetos para o atlas é uma sequência normal sobre creme, com os controles da vitrine de Projetos preservados.
2. Revisão de 16 de novembro de 2026. Dentro do atlas, a rolagem vertical desloca a composição inteira **da direita para a esquerda**, avançando Olhar → Processo → Intenção. Fotos principais, fragmentos, legendas e textos ocupam posições permanentes na mesma faixa panorâmica. Ao subir, todos percorrem o caminho inverso. O recorte acontece nos limites da seção.
3. Cada capítulo mantém sua foto, título, resumo e modal na faixa. O indicador acompanha o capítulo mais próximo pelo progresso do scroll. Setas e números deslocam a mesma faixa até o capítulo escolhido. A foto e o CTA abrem a história do próprio capítulo. Os fragmentos são decorativos e ficam fora da ordem de foco.
4. Ao sair do atlas, iniciar a tomada com o capítulo que estiver ativo. Evitar trocar o conteúdo no momento da saída. No caminho inverso, restaurar o mesmo capítulo quando ele voltar a ficar visível.

**Sugestão de programação** — Reusar Lenis e GSAP ScrollTrigger. Medir a faixa e o painel no layout real, com uma largura real da composição de percurso por capítulo. Aplicar um único deslocamento horizontal contínuo à faixa, sincronizado diretamente ao progresso, sem snap. Tratar o índice como uma função da posição do scroll, inclusive ao restaurar âncora e redimensionar. Ao selecionar um capítulo manualmente, sincronizar o deslocamento com o controlador existente de rolagem. Reservar espaço suficiente para a cópia de todos os capítulos sem mover os controles a cada troca. O protótipo do FigCraft demonstra os estados por navegação manual. A web usa a posição da rolagem como fonte do progresso.

### Modal de história

- A foto ativa e **Ler história** abrem o mesmo diálogo com o título, a foto e a história do capítulo selecionado. Congelar o capítulo apresentado até fechar.
- Referência desktop de **1000 × 594 px**, com imagem de 360 px à esquerda. No mobile, imagem acima do texto, largura de `viewport − 40 px` e altura limitada a `90dvh`. Se a história ultrapassar a altura disponível, rolar o conteúdo dentro do diálogo. Manter o botão de fechar visível.
- Usar `<dialog>` modal ou componente equivalente com nome acessível. Abrir com foco no botão de fechar, manter a navegação por Tab dentro do modal e permitir fechar por **X**, **Escape** e clique no fundo. Cliques dentro do conteúdo não fecham o diálogo.
- Suspender Lenis e bloquear a rolagem de fundo enquanto o modal estiver aberto, permitindo a rolagem interna. Ao fechar, retomar a posição e devolver o foco ao gatilho que abriu o diálogo. Limpar o bloqueio também ao desmontar. O painel fechado não participa da ordem de foco.

## Tomada verde entre 03 e 04

Fixar uma única composição de transição que recebe a saída do atlas, a frente orgânica e a entrada de Abordagem. A posição do scroll controla o progresso de **0 a 1**. As durações do protótipo servem para demonstração visual.

| Progresso | Resultado |
|---|---|
| 0–18% | O capítulo ativo, seus controles e os feixes verdes perdem opacidade. O fundo base fica creme. |
| 18–32% | Creme puro `#F2EFE5` em toda a viewport. Nenhuma foto, texto, luz ou controle aparece. |
| 32–50% | A frente verde nasce por baixo, com borda irregular e difusa. |
| 50–82% | A frente acelera, avança pela largura e cobre toda a viewport em `#334632`. |
| 82–90% | Verde completo. A luz de Abordagem pode aparecer de forma difusa. O conteúdo da seção ainda está oculto. |
| 90–100% | Entram retrato, título, texto, tecnologias e CTA de Abordagem sobre o mesmo fundo verde. |

Depois de 100%, liberar a rolagem com a **mesma instância de Abordagem**. Evitar salto de altura ou mudança de tom entre o último quadro fixo e o fluxo normal. Em reverso, desfazer os mesmos estados pelo progresso do scroll. Ao sair por uma âncora, recalcular a posição do destino e manter apenas o conteúdo que estiver visível na ordem de foco. `#abordagem` deve chegar com a seção disponível para leitura, inclusive quando a página abre direto nesse hash.

**Sugestão de programação** — Manter `scrollScreens = 3` como ponto de partida. Uma cena de altura H, com 3H de deslocamento útil, ocupa aproximadamente 4H no fluxo. Medir com a viewport real. Os 3074 px do frame FigCraft são referência de composição, sem adicionar um segundo espaçador. Reusar `src/components/motion/about-front.ts` para desenhar a máscara de creme sobre a base verde e liberar o canvas quando não estiver em uso. Sem WebGL, usar a máscara CSS com os mesmos marcos. Em `prefers-reduced-motion`, disponibilizar o atlas por controles e passar de creme para verde no fluxo normal, com Abordagem legível sem a retenção do scroll.

## Integração com o código e o Payload

| Área | Mudança prevista |
|---|---|
| `SectionRenderer.tsx` | Renderizar Projetos como seção independente. Agrupar `about → greenTakeover → approach` quando os três blocos forem adjacentes. Preservar a renderização independente de Sobre e Abordagem em layouts sem esse trio. |
| `AboutSection.tsx` e `about.css` | Substituir as colunas e o loop vertical pelo atlas, com um controlador de capítulos e modal. Transferir a coordenação da tomada para a composição entre Sobre e Abordagem. |
| `PortfolioMotion.tsx` | Reusar o controle de âncoras e expor a pausa e retomada de rolagem para o modal, com a posição preservada. |
| Bloco `about` | Adicionar `chapters[]` ordenável com `id` estável, nome curto, título, resumo, história e `image` de `Media` com `alt`. Usar recorte ou ponto focal opcional quando necessário. O capítulo ativo alimenta resumo e diálogo. |
| Bloco `greenTakeover` | Manter valores salvos e seus significados na adaptação. `projectOut` passa a marcar a saída do atlas, `creamPause` marca o início da frente, `greenStart` marca a aceleração e `photosStart` passa a marcar a entrada de Abordagem. Documentar a correspondência caso os campos ganhem novos nomes. |
| Dados existentes | Migrar o bloco de tomada do trio antigo `featuredProjects → greenTakeover → about` para depois de `about`, preservando IDs, marcos, textos e mídia. Atualizar seed e tipos. Em conteúdo antigo sem capítulos, usar título, corpo e primeira foto resolvida como um estado de leitura. Esconder controles de troca quando houver apenas um capítulo e oferecer história apenas quando houver conteúdo. |

## Critérios de aceite

- [ ] Projetos e Quem Eu Sou se encontram sobre creme. A tomada verde só começa depois do atlas.
- [ ] A composição usa feixes verdes discretos e não causa overflow horizontal a 390, 768 e 1440 px, inclusive com zoom.
- [ ] Rolar nos dois sentidos, clicar nas setas e selecionar um número atualiza imagem, título, resumo e indicador em conjunto. O atlas sai com o capítulo ativo.
- [ ] Os dois gatilhos abrem a história certa. X, Escape e fundo fecham, o foco volta ao gatilho e a posição de scroll é preservada.
- [ ] A pausa de 18–32% é creme puro, o verde cobre a viewport até 82% e Abordagem só entra a partir de 90%. A volta pelo scroll desfaz esses estados sem saltos.
- [ ] `#sobre` e `#abordagem` abrem conteúdo legível. O layout também funciona com capítulos antigos, movimento reduzido e sem WebGL.
