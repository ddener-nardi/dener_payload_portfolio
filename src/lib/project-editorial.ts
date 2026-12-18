import type { Project } from "@/payload-types";
import type { Media } from "@/lib/types";

type CaseStudy = {
  summary: string;
  sections: { title: string; paragraphs: string[] }[];
  articleSlug: string;
};

const studies: Record<string, CaseStudy> = {
  nativa: {
    summary:
      "Estudo de e-commerce que explora a relação entre objetos cotidianos, fotografia de produto e uma interface de compra com personalidade.",
    sections: [
      {
        title: "Contexto",
        paragraphs: [
          "Nativa parte de objetos com formas orgânicas e materiais naturais. O desafio visual é comunicar a qualidade de um objeto e o cuidado com o detalhe, dando espaço para a pessoa observar o produto antes de decidir.",
          "A fotografia de um vaso com ramo de oliveira define a direção do estudo e aproxima o universo da loja da linguagem editorial.",
        ],
      },
      {
        title: "Decisões de interface",
        paragraphs: [
          "Tons terrosos e verdes profundos dão continuidade às cores da fotografia. Uma hierarquia clara entre imagem, nome, categoria e informações do produto ajuda a organizar a leitura.",
          "Em uma interface de comércio eletrônico, essa direção precisa conviver com informações práticas, como preço, características e disponibilidade. O espaço em branco ajuda a separar as decisões de compra das informações complementares.",
        ],
      },
      {
        title: "O estudo no portfólio",
        paragraphs: [
          "A capa foi integrada ao carrossel de projetos com Next.js Image, mantendo o recorte responsivo. A transição acompanha o scroll no desktop e oferece miniaturas para navegar também em telas menores.",
        ],
      },
    ],
    articleSlug: "da-direcao-de-arte-ao-codigo",
  },
  orbit: {
    summary:
      "Estudo de interface para um produto de áudio, explorando contraste, recortes de fotografia e movimento na apresentação digital.",
    sections: [
      {
        title: "Contexto",
        paragraphs: [
          "Orbit investiga como apresentar um objeto tecnológico com a atenção que seus materiais e sua forma merecem. A imagem dos fones de ouvido tem um papel central nessa proposta.",
          "O objetivo visual é deixar que o volume, as superfícies e os reflexos da fotografia construam a percepção do produto.",
        ],
      },
      {
        title: "Direção visual",
        paragraphs: [
          "Preto, verde e bronze criam contraste e fazem o contorno dos fones emergir do fundo. A tipografia editorial estabelece um segundo ritmo de leitura, em diálogo com a imagem.",
          "O movimento pode reforçar a apresentação de um objeto quando evidencia sua forma. Transições discretas e pausas permitem observar a fotografia entre uma mudança e outra.",
        ],
      },
      {
        title: "O estudo no portfólio",
        paragraphs: [
          "Orbit ocupa uma das etapas do carrossel. A escala da capa varia suavemente durante a rolagem e o texto de apresentação acompanha a troca de projeto. A mesma navegação está disponível por miniaturas e teclado.",
        ],
      },
    ],
    articleSlug: "o-movimento-precisa-de-intencao",
  },
  forma: {
    summary:
      "Estudo de presença digital inspirado em geometria, arquitetura, proporção e luz aplicada à composição de uma interface.",
    sections: [
      {
        title: "Contexto",
        paragraphs: [
          "Forma toma a relação entre superfícies, sombras e volumes como ponto de partida para uma presença digital. O estudo explora o potencial de uma imagem arquitetônica para orientar a identidade de uma página.",
          "A questão central é estabelecer ritmo e proporção com poucos elementos e construir uma composição que preserve a presença da fotografia.",
        ],
      },
      {
        title: "Decisões de composição",
        paragraphs: [
          "Linhas geométricas, áreas vazias e uma paleta de tons neutros estruturam a direção visual. O contraste entre superfícies cria profundidade mesmo em uma composição estática.",
          "A hierarquia tipográfica pode aproveitar a mesma ideia de proporção. Grandes títulos orientam a leitura; textos menores e bem espaçados dão contexto sem competir com a imagem.",
        ],
      },
      {
        title: "O estudo no portfólio",
        paragraphs: [
          "A fotografia de Forma aparece no carrossel e também no atlas pessoal. Essa repetição conecta o estudo de direção visual à seção que apresenta o processo e a escolha de tecnologia.",
        ],
      },
    ],
    articleSlug: "o-que-o-espaco-em-branco-faz",
  },
  "van-gogh-gallery": {
    summary:
      "Estudo de galeria digital que aproxima a linguagem de exposições de arte de uma experiência editorial para a web.",
    sections: [
      {
        title: "Contexto",
        paragraphs: [
          "Van Gogh Gallery propõe uma experiência de descoberta em que as obras conduzem a leitura. A pintura de campos de trigo em Auvers, de Vincent van Gogh, é a imagem de referência da apresentação.",
          "O desafio é oferecer contexto — título, artista e narrativa — preservando a oportunidade de observar a obra.",
        ],
      },
      {
        title: "Direção editorial",
        paragraphs: [
          "A composição utiliza a cor e a textura da pintura como elementos expressivos. A tipografia e os espaços livres criam a pausa que separa a informação da imagem.",
          "Em uma galeria digital, descrições, autoria e crédito de acervo fazem parte da experiência. Uma leitura acessível e uma navegação previsível ajudam o público a explorar as obras.",
        ],
      },
      {
        title: "O estudo no portfólio",
        paragraphs: [
          "A capa também funciona como referência visual no atlas pessoal. No carrossel, aparece como uma etapa dedicada à linguagem de galeria, em contraste com os estudos de produto e comércio eletrônico.",
        ],
      },
    ],
    articleSlug: "scroll-que-acompanha-a-leitura",
  },
};

export function caseStudy(project: Project): CaseStudy | undefined {
  return studies[project.slug];
}
export function projectDescription(project: Project) {
  return (
    caseStudy(project)?.summary ||
    project.headline.replace(/\s+/g, " ").trim() ||
    project.title
  );
}
export function projectHref(slug: string) {
  return "/projetos/" + encodeURIComponent(slug);
}
export function publicProjectURL(value?: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return;
  }
}

// The original project cover remains editable in Payload. Use the compact
// social crop only when the project still has its original portfolio artwork.
export function projectSocialImage(
  project: Project,
  media: Media | undefined,
  src: string | undefined,
) {
  if (!media || !src) return undefined;
  const known: Record<string, { filename: string; file: string }> = {
    nativa: { filename: "project-nativa.png", file: "nativa.jpg" },
    orbit: { filename: "project-orbit.png", file: "orbit.jpg" },
    forma: { filename: "project-forma.png", file: "forma.jpg" },
    "van-gogh-gallery": {
      filename: "project-van-gogh-gallery.jpg",
      file: "gallery.jpg",
    },
  };
  const match = known[project.slug];
  if (match && media.filename === match.filename)
    return {
      url: "/social/" + match.file,
      alt: media.alt,
      width: 1200,
      height: 630,
    };
  return {
    url: src,
    alt: media.alt,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
  };
}
