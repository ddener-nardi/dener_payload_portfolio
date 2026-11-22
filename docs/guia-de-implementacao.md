# Guia de implementação do portfólio de Dener Nardi

Versão 2 · 9 de novembro de 2026

Este documento orienta a programação do portfólio aprovado no FigCraft. Deve ser lido junto com as referências visuais e com o arquivo `Meu Portfolio Dev.figcraft`, na raiz deste projeto. A composição deve preservar a fotografia integrada ao fundo, a tipografia marcante e a continuidade entre as seções.

A fonte visual é o arquivo aberto no **FigCraft**. Os IDs abaixo identificam suas camadas e ajudam a localizar as referências durante a programação. Os IDs de navegação do HTML estão propostos junto de cada seção.

**Definido** significa observado no arquivo atual ou solicitado por Dener. **Proposta de implementação** identifica decisões técnicas e adaptações ainda sem layout específico aprovado. O [atlas e a tomada verde revisada](quem-eu-sou-e-transicao.md) são o próximo trabalho de implementação. O guia distingue o design atual do que já está no site.

## Como usar este guia

1. Conferir as imagens e os componentes atuais antes de programar.
2. Criar as bases de cor, tipografia, espaçamento e conteúdo.
3. Implementar primeiro todas as seções estáticas e responsivas.
4. Integrar a saída do atlas, a tomada verde e a entrada de Abordagem.
5. Adicionar as animações, os estados interativos e as integrações reais.
6. Conferir os critérios de aceite ao final.

As coordenadas são relativas ao frame de cada seção, na referência de **1440 px de largura**. São pontos de comparação visual. No navegador, usar containers, grid, medidas fluidas e fluxo de conteúdo; reservar posicionamento absoluto para a composição artística e as camadas de efeito.

## Mapa do arquivo de design

| Ordem | Seção ou recurso | Página e camada | Dimensão de referência |
|---|---|---|---|
| 1 | Hero | Hero · frame 13 | 1440 × 1024 px |
| 2 | Projetos | Hero · frame 112 | 1440 × 860 px |
| 3 | Quem Eu Sou | Hero · frame 515, dentro de 582 | 1440 × 1024 px |
| — | Transição de Quem Eu Sou para Abordagem | Hero · frame 583, dentro de 582 | 1440 × 3074 px |
| 4 | Abordagem | Hero · frame 1927, dentro de 582 | 1440 × 900 px |
| 5 | Contato e footer | Hero · frame 1950, dentro de 582 | 1440 × 810 px |
| — | Atlas, capítulos e modais | Quem Eu Sou / Atlas editorial · página 2549 | Desktop e mobile |
| — | Fundamentos e estilos | Hero · frame 29 | 1440 × 2820 px |
| — | Sequência animada de referência | Motion / Tomada verde · página 593 | Seis etapas e demonstração |
| — | Marca dn | Branding / dn · página 1984, prancha 1985 | 1600 × 1120 px |

O frame 582 reúne Quem Eu Sou, tomada verde, Abordagem e footer nessa ordem. Seu tamanho total de 1440 × 5808 px é a organização do canvas, não uma exigência de um único elemento com altura fixa na web. Wireframes e bibliotecas espalhados ao lado da página não fazem parte da navegação do site.

## Linguagem visual e fundamentos

A direção é editorial: títulos grandes, fotografia com presença, bastante área livre e poucos elementos de interface. Na hero, o retrato e o fundo precisam formar uma única composição, sem uma caixa aparente envolvendo a imagem. O footer aprovado voltou ao creme e usa DENER como assinatura monumental; ele substitui a primeira proposta escura com a frase em inglês.

### Cores

| Token do design | Hexadecimal | Uso principal |
|---|---|---|
| color/deep | #14251B | Base escura da hero, marca e texto sobre creme |
| color/cream | #F2EFE5 | Projetos, atlas de Quem Eu Sou, pausa da tomada e footer |
| color/jacket | #334632 | Feixes do atlas, frente orgânica e fundo de Abordagem |
| color/sand | #D9C7AA | Luzes e manchas bege com blur |
| color/copper | #9D643F | Etiquetas e pequenos destaques |
| color/forest | #30422F | Verde de apoio |
| color/atmosphere | #2F4C32 | Atmosfera verde |
| color/shadow | #1D2116 | Sombra de apoio |
| color/muted | #B8C3B3 | Texto e elementos secundários |
| color/light-moss | #536845 | Verde claro de apoio |
| color/hair | #6D4D2E | Tom quente de apoio |
| color/peach | #D19669 | Tom iluminado de apoio |

Centralizar as cores em tokens CSS ou no sistema de tema escolhido. Preservar transparências e gradientes dos efeitos; a cor base sozinha não reproduz a iluminação. Cobre e tons quentes são acentos, enquanto creme e verde organizam as grandes áreas.

### Tipografia

**Panchang** é a família dos títulos de destaque. No FigCraft, a família instalada se chama `Panchang Variable`. Usar Extrabold como referência dos títulos atuais. **General Sans**, instalada como `General Sans Variable`, é a família dos textos, menus, etiquetas, links e formulário.

| Elemento | Referência desktop | Peso e observação |
|---|---|---|
| Nome atrás do retrato | 150,8 px | Panchang Extrabold |
| Frase de abertura da hero | 44 px | General Sans, conforme estilo do arquivo |
| Título do projeto | 52 px, entrelinha 116% | Panchang Extrabold, tracking −1,6 px |
| Título do atlas | 36 px no desktop e 26 px no mobile | Panchang Extrabold |
| Título de Abordagem | 40 px, caixa de duas linhas | Panchang Extrabold |
| Resumo do atlas | 20 px no desktop e 17 px no mobile | General Sans Regular |
| Texto de Abordagem | 19 px | General Sans Regular |
| DENER no footer | 258,9 px, entrelinha 100% | Panchang Extrabold, tracking −8 px |
| Assinatura no footer | 34 px, entrelinha 120% | General Sans Light |
| Campo de e-mail | 20 px, entrelinha 130% | General Sans Regular |
| Redes do footer | 18 px, entrelinha 130% | General Sans Regular |
| Etiquetas | 10 a 12 px | General Sans, Regular ou Medium |

Usar os arquivos WOFF2 locais e carregar os pesos reais, sem negrito sintético. Os nomes das famílias declaradas na web podem ser simplificados para Panchang e General Sans, desde que apontem para os arquivos corretos. A alteração do nome da família não muda o desenho da fonte.

Em telas menores, reduzir títulos de forma fluida e ajustar as quebras. A prioridade é manter a hierarquia e a legibilidade; não reduzir o layout inteiro como uma imagem.

### Espaçamento e largura

Escala existente: **4, 8, 12, 16, 24, 32, 48, 64 e 80 px**. A margem lateral predominante nas seções é 64 px na largura de 1440 px; o footer usa 48 px nos elementos menores e 40 px no masthead. Fotografias e títulos podem ultrapassar as colunas quando isso fizer parte da composição.

**Proposta de implementação:** container máximo próximo da referência desktop, com áreas de fundo ocupando toda a largura; margens de 32 px em tablet e 20–24 px em celular. Definir os pontos de quebra conforme a colisão real do conteúdo.

## Marca dn

![Marca e testes de escala](referencias/branding.png)

A marca final desta versão é um monograma vetorial em minúsculas. As letras têm um pequeno intervalo óptico, curvas robustas e cortes diagonais correspondentes. O estudo inicial de haste compartilhada foi refinado para manter a leitura clara de **dn**; usar os SVGs exportados, não redesenhar com caracteres de uma fonte.

Arquivos prontos: [verde profundo](../seed-assets/dn-monogram-forest.svg) e [creme](../seed-assets/dn-monogram-cream.svg). O componente no FigCraft é `Brand / dn`, com variantes `Color=Forest` e `Color=Cream`.

Na hero, a versão creme está aplicada em aproximadamente 52 × 43 px, a 64 px da esquerda e 32 px do topo. A prancha registra testes de 48, 32 e 24 px de altura. Manter proporção, área livre de pelo menos uma espessura de haste e contraste com o fundo. O nome Dener Nardi segue como assinatura tipográfica complementar.

**Proposta de implementação:** logo no cabeçalho como link para `#inicio`, com nome acessível “Dener Nardi — início”. Um favicon pode ser derivado do SVG, com respiro próprio; a prancha não define ainda uma versão específica de ícone quadrado.

## Hero

![Hero atual com monograma](referencias/hero.png)

### Composição definida

- Fundo verde profundo, com iluminação difusa e variação de verde.
- Marca dn no alto à esquerda; navegação Sobre, Projetos e Contato à direita.
- Nome Dener Nardi grande, atrás do recorte do retrato. A imagem fica em primeiro plano e cobre parte do nome intencionalmente.
- Retrato central dominante, integrado ao fundo nas bordas e na parte inferior.
- Texto principal à esquerda: “Transformando ideias em presença digital.”
- Texto à direita: “Desenvolvo experiências digitais com clareza, personalidade e atenção a cada detalhe.”
- CTA circular “VAMOS CONVERSAR”, link “Ver projetos selecionados ↗” e indicação de continuidade na base.

### Construção e interação

Organizar a pilha de camadas como fundo → luzes → nome → retrato → conteúdo interativo. Usar o recorte transparente existente e uma camada de dissolução na base. Não rasterizar os textos junto da foto. A imagem é decorativa em relação ao nome e não deve capturar cliques sobre os links.

Referências em 1440 px: nome em x=40 e y=196, retrato em uma área de 780 × 1040 px a partir de x=340 e y=62, textos laterais a partir de x=64 e x=1072. O retrato ultrapassa a altura do frame e é recortado pela seção.

**Proposta de navegação:** Sobre → `#sobre`; Projetos e “Ver projetos selecionados” → `#projetos`; Contato e “Vamos conversar” → `#contato`. O cabeçalho não tem comportamento fixo aprovado. Usar um único H1 acessível com “Dener Nardi”; as camadas artísticas duplicadas, se necessárias, ficam ocultas para tecnologias assistivas.

## Projetos selecionados

![Projeto em destaque](referencias/projetos.png)

### Composição definida

A versão atual é uma vitrine editorial com **um projeto em destaque por vez**, substituindo a proposta anterior de três cards lado a lado. O fundo é creme. Uma imagem central ocupa 620 × 580 px em x=420 e y=104. O título começa em x=164 e y=250 e atravessa visualmente a área da imagem. Serviços ficam à direita, índices à esquerda e miniaturas à direita. Há contador e link “VER TODOS OS PROJETOS ↗” na parte inferior.

Há três projetos conceituais, com conteúdo provisório autorizado por Dener:

| Projeto | Título | Categoria | Imagem |
|---|---|---|---|
| Nativa | Nativa / Objetos com propósito. | E-commerce | project-nativa.png |
| Orbit | Orbit / Som em movimento. | Produto digital | project-orbit.png |
| Forma | Forma / Presença em cada linha. | Website | project-forma.png |

Nativa e Forma listam direção visual ou de arte, design de interface e desenvolvimento web. Orbit lista experiência do usuário, design de interface e desenvolvimento web. Todos estão identificados como projeto conceitual de 2026; não apresentar métricas ou clientes reais sem conteúdo posterior.

### Troca de projeto

O protótipo troca o estado por clique no índice ou na miniatura, com dissolução de 300 ms. Na web, manter imagem, título, serviços, contador e indicador ativo sincronizados. O título tem uma cor sobre o creme e outra sobre a imagem: se forem usadas duas cópias para reproduzir o recorte, ambas precisam compartilhar exatamente posição, tamanho e quebra. Expor apenas uma leitura acessível.

**Proposta de implementação:** navegação por botões com nome do projeto e estado selecionado, operáveis por teclado. Evitar avanço automático enquanto o visitante lê. Os destinos dos projetos e de “Ver todos os projetos” ainda precisam ser definidos. Não usar links falsos para simular páginas concluídas.

A saída de Projetos mantém o fundo creme até o atlas de Quem Eu Sou. A tomada verde pertence ao trecho entre o atlas e Abordagem.

## Quem Eu Sou

![Atlas de Quem Eu Sou com feixes verdes](referencias/quem-eu-sou-atlas-desktop.png)

O atlas usa uma foto principal, imagens menores em alturas diferentes e texto abaixo da foto ativa. Três feixes verdes desfocados ficam sobre o creme. Ao avançar, a próxima foto entra pela esquerda e título, resumo, legenda e indicador mudam juntos. A foto ativa e **Ler história** abrem o modal do capítulo. [Medidas, mobile, controles e contrato do Payload](quem-eu-sou-e-transicao.md#quem-eu-sou-sobre)

## Transição de Quem Eu Sou para Abordagem

O capítulo ativo sai, o creme fica sozinho por um instante e o verde sobe com borda orgânica. Abordagem só entra depois do verde completo. O scroll controla a sequência nos dois sentidos. [Roteiro de 0–100% e integração no código](quem-eu-sou-e-transicao.md#tomada-verde-entre-03-e-04)

## Abordagem

![Abordagem](referencias/abordagem.png)

Esta seção recebe o verde da tomada que vem depois do atlas de Quem Eu Sou. Há uma foto à esquerda e conteúdo à direita, sem reiniciar o fundo como um painel separado. Um feixe claro, diagonal e desfocado atravessa o ambiente, semelhante à iluminação da hero.

Referência desktop: foto de 536 × 640 px em x=64 e y=104, com dissolução na base; conteúdo em x=752; título em y=166; texto em y=298; tecnologias em y=560; CTA de 192 × 56 px em y=642.

Título: **“Tecnologia com intenção.”**

Texto: “Desenvolvo interfaces com ReactJS e Next.js e organizo o conteúdo com WordPress e Payload CMS.

No back-end, trabalho com PHP e com bancos de dados MySQL e PostgreSQL. Escolho cada tecnologia conforme o projeto, conectando estrutura, desempenho e experiência.”

Tecnologias: **WordPress · Next.js · Payload CMS · ReactJS · PHP · MySQL · PostgreSQL**. Essa lista descreve a atuação de Dener; não obriga o portfólio a utilizar todas elas.

O CTA é **“Saiba Mais”** e aponta para [o LinkedIn de Dener](https://www.linkedin.com/in/dener-nardi-7a2758262/). Reproduzir os estados Default e Hover do componente existente, incluindo seta e contraste. Se abrir nova aba, informar esse comportamento ao visitante. O feixe usa blur de aproximadamente 96 px e nunca deve interceptar interação.

## Contato e footer

![Footer com campo de e-mail](referencias/footer.png)

### Composição definida

Fundo creme sólido, masthead **DENER** em verde profundo e assinatura leve “Nardi / Desenvolvimento web” à direita. O campo de e-mail fica logo abaixo do nome, à esquerda. Abaixo há uma linha fina e uma faixa assimétrica com LinkedIn, GitHub, Email e Resume.

Referência desktop: DENER em x=40 e y=130, largura 1360 px; assinatura em x=592 e y=410, largura 800 px e alinhamento à direita; campo em x=48 e y=408, com 520 × 64 px; divisor em y=560; redes em y=640; copyright em y=752. O texto “Local time: GMT-3” está à direita na faixa das redes.

O masthead precisa caber na largura sem distorção horizontal. Na versão responsiva, dimensionar com a fonte real e conferir o encaixe depois do carregamento. A assinatura e o campo devem se separar em linhas quando faltar espaço.

### Campo de e-mail

O desenho aprovado tem placeholder **“Seu e-mail”**, linha inferior de 1 px e seta horizontal de envio. A seta tem uma área de acionamento de 48 × 48 px. Há variantes Default e Hover no componente de e-mail; no hover, linha e texto ganham contraste e a seta se desloca discretamente. O protótipo atual é visual e não recebe ou envia dados de verdade.

**Proposta para programação:** formulário com campo de tipo e-mail, label acessível e botão “Enviar e-mail”, com suporte a Enter. Prever foco visível, valor preenchido, validação, envio em andamento, erro e confirmação. Uma mensagem de sucesso só aparece depois de uma resposta real do serviço. Erros preservam o valor digitado e permitem nova tentativa.

Ainda falta definir o destino e a intenção funcional desse campo: deixar o e-mail para retorno ou abrir uma conversa por e-mail são fluxos diferentes. Não presumir assinatura de newsletter nem mostrar “mensagem enviada” sem integração. Dener pediu para definir os destinos pendentes durante o desenvolvimento.

### Destinos

| Elemento | Situação |
|---|---|
| LinkedIn e CTA Saiba Mais | https://www.linkedin.com/in/dener-nardi-7a2758262/ |
| Email da faixa social | Endereço pendente |
| GitHub | URL pendente |
| Resume | Arquivo ou URL pendente |
| Envio do formulário | Fluxo, endpoint e destinatário pendentes |
| Ver todos os projetos e detalhes | Rotas e conteúdo pendentes |

Durante o desenvolvimento, manter esses valores centralizados em configuração. Na publicação, ativar links com destinos reais; elementos pendentes devem ser omitidos ou apresentados sem simular um link funcional.

“Local time: GMT-3” é o texto atual. **Proposta opcional:** se for mostrar um relógio real, usar o fuso America/Sao_Paulo e atualizar o horário efetivo, mantendo a renderização inicial consistente. A versão estática não precisa de relógio. O copyright atual é © 2026 Dener Nardi.

## Responsividade proposta

Quem Eu Sou tem frames de referência em 390 px. Para as outras seções, as regras abaixo orientam a validação responsiva.

| Faixa inicial para teste | Regras |
|---|---|
| Desktop, a partir de 1200 px | Preservar sobreposições e composição lateral; títulos fluidos e container centralizado. |
| Tablet, 768–1199 px | Reduzir espaços e título; reorganizar informações dos projetos se houver colisão; Abordagem pode antecipar a coluna única. |
| Celular, abaixo de 768 px | Fluxo em uma coluna, margens de 20–24 px, texto do corpo de pelo menos 16 px e alvos interativos de pelo menos 44 px. |

Na hero, preservar rosto e marca, reposicionando os textos abaixo ou ao redor do retrato sem cobrir a face. O nome pode ficar em duas linhas atrás da imagem; conferir a leitura com a fonte carregada. Transformar a navegação em uma solução que caiba e seja operável por teclado, sem apenas ocultar os destinos.

Nos projetos, manter uma imagem principal, trazer título e serviços para o fluxo e reunir a seleção em uma linha abaixo da imagem. Pode-se reduzir a sobreposição do título para manter a leitura. Em Quem Eu Sou, preservar a foto em destaque e o texto abaixo, com fragmentos menores nas bordas. Em Abordagem, foto acima do conteúdo. No footer, empilhar assinatura e campo, depois organizar redes em duas colunas.

Manter os seis estágios da transição também em telas pequenas, com duração ajustada para não exigir uma rolagem excessiva. Usar a altura útil da viewport de forma consistente e recalcular medidas após mudanças de orientação, sem saltar a posição de leitura.

## Estrutura de programação proposta

O projeto usa Next.js e Payload CMS, com Lenis, GSAP e Three.js. Para esta revisão, organizar os blocos assim:

```text
PortfolioPage
  SiteHeader e BrandMark
  HeroSection
  FeaturedProjects e ProjectSelector
  Sequência de Sobre e Abordagem
    AboutSection (atlas, capítulos e modal)
    GreenTakeover (pausa creme e frente orgânica)
    ApproachSection (entrada e conteúdo no fluxo)
  ContactFooter e EmailContactForm
```

A composição entre Sobre e Abordagem coordena a rolagem. Reusar os componentes e manter uma única instância de Abordagem ao liberar o trecho fixo. [Integração, compatibilidade e migração](quem-eu-sou-e-transicao.md#integração-com-o-código-e-o-payload)

Separar conteúdo e links dos componentes. Para cada projeto, prever identificador, nome, título, categoria, serviços, ano, imagem, texto alternativo e destino opcional. Separar também textos das seções, tecnologias, fotos e contatos. Isso permite substituir os projetos conceituais e os retratos provisórios sem reescrever animações.

## Arquivos disponíveis

Os caminhos abaixo são relativos à raiz do projeto. A pasta `referencias` ao lado deste guia contém capturas atuais das seções; elas são referências de comparação, não imagens para substituir a página inteira.

| Recurso | Caminho |
|---|---|
| Arquivo editável | Meu Portfolio Dev.figcraft |
| Monograma verde | assets/dn-monogram-forest.svg |
| Monograma creme | assets/dn-monogram-cream.svg |
| Retrato completo | assets/dener-portrait.png |
| Recorte da hero | assets/dener-cutout-v2.png |
| Capa Nativa | assets/project-nativa.png |
| Capa Orbit | assets/project-orbit.png |
| Capa Forma | assets/project-forma.png |
| Fonte Panchang variável | assets/panchang/Panchang_Complete/Fonts/WEB/fonts/Panchang-Variable.woff2 |
| Fonte General Sans variável | assets/general-sans/GeneralSans_Complete/Fonts/WEB/fonts/GeneralSans-Variable.woff2 |

Usar SVG na marca, transparência no recorte e variantes otimizadas das fotografias no site. Reservar o espaço das imagens para evitar mudança de layout durante o carregamento. Dar prioridade ao retrato visível da hero; carregar imagens distantes conforme a necessidade. Os recortes atuais de Sobre estão na página Quem Eu Sou / Atlas editorial. O retrato de Abordagem está no frame Portrait / Approach.

## Acessibilidade e desempenho

Manter texto real em HTML, hierarquia de títulos, navegação por teclado, foco visível e nomes acessíveis para ícones e seletores. Blur e camadas de iluminação são decorativos. Fragmentos decorativos do atlas ficam fora da ordem de foco e não repetem a descrição da foto ativa. Conferir contraste no ponto em que o texto cruza as imagens e onde as manchas claras passam pelo fundo.

Respeitar a preferência de movimento reduzido. Deixar os capítulos navegáveis por controles e Abordagem legível no fluxo normal. A leitura de Quem Eu Sou não pode depender de completar uma animação longa.

Usar transformações e opacidade para os deslocamentos sempre que possível. Manter o número de áreas com blur grande limitado, não recalcular máscaras complexas em cada frame sem necessidade e suspender animações fora da área visível. A solução exata da frente orgânica deve ser escolhida por resultado visual e desempenho em celular.

## Critérios de aceite

- [ ] A fonte real está carregada, com os pesos corretos e sem substituições visíveis após o carregamento.
- [ ] A marca é o vetor dn aprovado e mantém leitura em tamanho pequeno.
- [ ] O retrato da hero se integra ao verde, com nome atrás e conteúdo interativo acessível na frente.
- [ ] O destaque dos projetos troca todos os dados juntos e mantém uma única leitura do título.
- [ ] A transição tem uma pausa totalmente bege entre 18% e 32%.
- [ ] A frente verde cresce de baixo para cima e cobre a tela até 82%.
- [ ] A tomada começa depois do atlas. Abordagem fica oculta até 90% e entra no verde já completo.
- [ ] Abordagem continua no fluxo sem duplicar conteúdo nem saltar a posição da página.
- [ ] O atlas e seu modal passam pelos [critérios da revisão de Quem Eu Sou](quem-eu-sou-e-transicao.md#critérios-de-aceite).
- [ ] O CTA Saiba Mais usa o LinkedIn correto.
- [ ] O footer usa creme, DENER monumental, campo minimalista e redes abaixo.
- [ ] Links pendentes e envio de e-mail não simulam funcionamento.
- [ ] O layout funciona com conteúdo real em 375, 768, 1024, 1440 e 1920 px, sem rolagem horizontal acidental.
- [ ] A navegação, o seletor de projetos e o formulário funcionam por teclado.
- [ ] Movimento reduzido deixa todo o conteúdo disponível.
- [ ] As imagens, fontes e animações não causam saltos perceptíveis ou travamentos no celular.

Antes da publicação, substituir ou confirmar projetos e fotografias provisórios, cadastrar os destinos pendentes e validar a função exata do campo de contato. Esses pontos não impedem a construção do layout e dos efeitos definidos neste guia.

