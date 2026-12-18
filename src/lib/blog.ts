import orbit from "../../seed-assets/project-orbit.png";
import nativa from "../../seed-assets/project-nativa.png";
import forma from "../../seed-assets/project-forma.png";
import gallery from "../../seed-assets/project-van-gogh-gallery.jpg";
import type { StaticImageData } from "next/image";

export type BlogPost = {
  slug: string;
  category: string;
  title: string;
  description: string;
  dateModified: string;
  cover: { src: StaticImageData; alt: string; social: string };
  relatedProject: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const featuredPost: BlogPost = {
  slug: "o-movimento-precisa-de-intencao",
  category: "Motion design",
  title: "O movimento precisa de intenção",
  description:
    "Como duração, pausa e resposta ao scroll mudam a experiência de uma interface.",
  dateModified: "2026-12-18",
  cover: {
    src: orbit,
    alt: "Fones de ouvido Orbit em verde e bronze",
    social: "/social/orbit.jpg",
  },
  relatedProject: "orbit",
  sections: [
    {
      heading: "O movimento começa pela leitura",
      paragraphs: [
        "Uma transição tem um trabalho: mostrar de onde a pessoa saiu e aonde chegou. Quando o movimento responde a essa pergunta, ele ajuda a orientar a leitura.",
        "No portfólio, a rolagem conduz a narrativa. Nos cliques, o nome da seção dá contexto enquanto o próximo trecho entra em cena. Cada gesto pede um ritmo próprio.",
        "Uma entrada curta pode sinalizar uma mudança. Uma pausa dá tempo para reconhecer o destino. Quando as duas estão no ritmo certo, a interface parece acompanhar a pessoa.",
      ],
    },
    {
      heading: "Diferentes gestos pedem diferentes curvas",
      paragraphs: [
        "Uma animação associada ao scroll precisa responder imediatamente quando o sentido muda. Para isso, o ScrollTrigger conecta o progresso da timeline GSAP à posição da página por meio do scrub. Assim, a imagem pode avançar e voltar com a leitura, sem reiniciar uma animação a cada evento.",
        "Já uma transição ativada por clique pode ter um início e um fim claros. Uso uma curva de aceleração e desaceleração na cobertura da tela, enquanto a identificação da seção entra em um intervalo que se sobrepõe ao movimento.",
        "O ajuste mais importante é observar o estado em que a pessoa para. Mesmo no meio de uma transição, a composição precisa manter sua coerência. No estudo Orbit, as capas ganham movimento discreto e o título deixa claro qual projeto está em destaque.",
      ],
    },
    {
      heading: "Meça o custo da animação",
      paragraphs: [
        "Uma boa primeira experiência depende também do que acontece antes da primeira animação. O retrato usa imagens responsivas, enquanto gestos e transições são tratados depois que a interface está preparada. Plugins e animações complexas precisam ter seus ciclos de vida controlados para não continuar executando fora de contexto.",
        "Prefiro transformar posição, escala e opacidade quando a natureza do efeito permite. Animar dimensões de uma janela a cada quadro pode exigir novas etapas de layout; transformar uma camada e preservar a proporção do conteúdo reduz esse tipo de trabalho.",
        "A experiência deve ter uma alternativa estática quando a pessoa escolhe movimento reduzido no sistema. A informação principal continua disponível e os links mantêm o mesmo destino.",
      ],
    },
  ],
};
export const recentPosts: BlogPost[] = [
  {
    slug: "scroll-que-acompanha-a-leitura",
    category: "Desenvolvimento",
    title: "Scroll que acompanha a leitura",
    description: "Como preservar o ritmo de leitura em páginas com animações.",
    dateModified: "2026-12-18",
    cover: {
      src: gallery,
      alt: "Campos de trigo verdes em Auvers, pintura de Vincent van Gogh",
      social: "/social/gallery.jpg",
    },
    relatedProject: "van-gogh-gallery",
    sections: [
      {
        heading: "Deixe a rolagem conduzir",
        paragraphs: [
          "Uma seção fixa ganha sentido quando cada trecho da rolagem apresenta algo novo. Se a cena termina e a pessoa ainda precisa rolar para sair, vale reduzir a distância da transição.",
          "Em telas pequenas, o conteúdo cresce e o espaço muda. Uma composição que rola naturalmente e oferece controles visíveis pode manter o mesmo ritmo editorial.",
        ],
      },
      {
        heading: "Sincronize a posição com o conteúdo",
        paragraphs: [
          "No carrossel deste portfólio, cada projeto é associado a um ponto do percurso de scroll. Em vez de calcular a mudança a partir de várias divisões que deixam longos intervalos estáticos, a posição atual é convertida no projeto mais próximo. Uma linha de progresso informa quanto falta para concluir a seção.",
          "As miniaturas continuam acessíveis pelo teclado e pelo clique. Quando uma pessoa escolhe um projeto no desktop, a posição do scroll é sincronizada com a seleção. No celular, onde a seção não permanece fixa, basta escolher a miniatura.",
          "Combinar CSS sticky com ScrollTrigger é uma forma de separar o posicionamento da cena das animações de conteúdo. O navegador mantém o elemento no lugar dentro de seu contêiner, e o GSAP lê a distância disponível para atualizar a timeline.",
        ],
      },
      {
        heading: "Teste a direção contrária e mudanças de tamanho",
        paragraphs: [
          "Uma sequência de imagens ou painéis precisa ser testada na volta. Na Abordagem, os quadros são escolhidos pelo progresso e podem reaparecer em ordem inversa. As imagens são decodificadas em pequenos grupos e o canvas usa o quadro disponível mais próximo.",
          "Também vale mudar a largura da janela durante o movimento. O espaço reservado, o tamanho real do conteúdo e os limites do scroll podem mudar. Calcular essas medidas quando o layout muda e deixar a posição da animação independente ajuda a evitar saltos.",
          "Lenis suaviza a rolagem, mas a interação tem que preservar o controle de quem navega. Um movimento curto, um caminho de saída claro e suporte à navegação por teclado são parte da mesma decisão.",
        ],
      },
    ],
  },
  {
    slug: "da-direcao-de-arte-ao-codigo",
    category: "Processo",
    title: "Da direção de arte ao código",
    description:
      "Decisões que mantêm a identidade visual entre o design e a implementação.",
    dateModified: "2026-12-18",
    cover: {
      src: nativa,
      alt: "Vaso verde com ramo de oliveira, estudo Nativa",
      social: "/social/nativa.jpg",
    },
    relatedProject: "nativa",
    sections: [
      {
        heading: "Preserve as relações",
        paragraphs: [
          "Ao transportar um layout para a web, começo pela relação entre imagem, texto e espaço. Ela diz mais sobre a direção de arte do que um conjunto exato de coordenadas.",
          "Na implementação, a composição precisa conviver com conteúdo variável. Testar outro título, uma imagem diferente e uma janela baixa mostra quais escolhas sustentam o design.",
        ],
      },
      {
        heading: "Transforme escolhas visuais em regras",
        paragraphs: [
          "No portfólio, a tipografia Perandory define os títulos editoriais enquanto General Sans acompanha textos, legendas e navegação. A paleta reúne marfim, areia e verdes derivados do retrato. Essas decisões aparecem nas propriedades de estilo compartilhadas e ajudam a manter as páginas relacionadas.",
          "A hero trabalha com o primeiro nome, o retrato e o sobrenome em posições diferentes. No desktop, a composição se distribui pela largura. Em uma tela menor, os elementos passam a ocupar uma sequência vertical que preserva a diferença de alinhamento.",
          "O espaço reservado para imagens deve existir antes do carregamento. Em Next.js, uso aspect-ratio nos contêineres e a configuração de sizes de cada imagem de acordo com a largura que ela ocupa. Uma imagem otimizada para sua dimensão real economiza transferência e ajuda a página a manter o desenho.",
        ],
      },
      {
        heading: "Conteúdo e apresentação precisam trabalhar juntos",
        paragraphs: [
          "A escolha do Payload CMS permite editar títulos, capas, textos e dados dos projetos sem colocar essas informações dentro do componente de interface. Uma mudança editorial pode alterar a extensão de uma legenda, o nome de um projeto ou o recorte de uma imagem.",
          "Por isso, os componentes precisam ser capazes de receber dados diferentes. Um estudo de caso tem título, imagem, categoria e áreas de atuação com significado mesmo antes de qualquer animação ser executada. O site pode enriquecer a apresentação mantendo esse conteúdo acessível no HTML.",
          "O objetivo é tornar o design suficientemente consistente para que a edição de conteúdo faça parte do sistema visual.",
        ],
      },
    ],
  },
  {
    slug: "o-que-o-espaco-em-branco-faz",
    category: "Design",
    title: "O que o espaço em branco faz",
    description:
      "Uma nota sobre pausa, hierarquia e contraste no design editorial.",
    dateModified: "2026-12-18",
    cover: {
      src: forma,
      alt: "Composição geométrica com volumes arquitetônicos do estudo Forma",
      social: "/social/forma.jpg",
    },
    relatedProject: "forma",
    sections: [
      {
        heading: "O espaço agrupa ideias",
        paragraphs: [
          "Uma legenda próxima da imagem faz parte da mesma leitura. Uma margem maior antes do próximo bloco anuncia uma nova ideia sem precisar de uma linha ou de um rótulo.",
          "O espaço também dá escala à tipografia. Um título grande entre elementos igualmente densos perde força. Uma área mais silenciosa deixa a mudança de voz perceptível.",
        ],
      },
      {
        heading: "Use a composição como hierarquia",
        paragraphs: [
          "No estudo Forma, a relação entre as superfícies arquitetônicas, a sombra e a luz influencia a própria ideia de presença digital. A imagem já contém ritmo; o layout pode respeitá-lo diminuindo a quantidade de elementos que disputam atenção.",
          "Em uma página editorial, uma região maior pode destacar uma fotografia, enquanto uma coluna estreita de texto convida à leitura. A diferença de escala ajuda quem visita a encontrar tanto a ideia principal quanto os detalhes.",
          "Linhas e bordas são úteis quando anunciam uma mudança ou ligam informações. Em outros momentos, distância e alinhamento já explicam a relação. Esse uso consciente também torna as páginas mais fáceis de adaptar a larguras diferentes.",
        ],
      },
      {
        heading: "Sensibilidade ao tamanho da tela",
        paragraphs: [
          "Em um monitor largo, é possível separar título e retrato por grandes áreas vazias. Em um celular, o mesmo espaço pode empurrar a ação principal para fora da primeira tela. A densidade precisa acompanhar o tamanho disponível.",
          "No portfólio, espaçamentos e tamanhos de texto usam limites responsivos. A tipografia cresce dentro de uma faixa, enquanto margens conservam uma distância confortável dos limites da janela.",
          "O espaço funciona quando organiza a informação e evidencia a intenção de cada elemento. Testar diferentes comprimentos de conteúdo é tão importante quanto escolher a medida que funciona para a primeira composição.",
        ],
      },
    ],
  },
];
export const blogPosts = [featuredPost, ...recentPosts];
export const featuredCover = featuredPost.cover;
