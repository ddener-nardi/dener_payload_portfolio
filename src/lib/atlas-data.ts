import type { Page } from "../payload-types";

type Block = Page["layout"][number];
type AboutBlock = Extract<Block, { blockType: "about" }>;

export function normalizeAtlasLayout(layout: Page["layout"]): Page["layout"] {
  const result = [...layout];
  for (let index = 1; index < result.length - 2; index++) {
    if (
      result[index - 1].blockType === "featuredProjects" &&
      result[index].blockType === "greenTakeover" &&
      result[index + 1].blockType === "about" &&
      result[index + 2].blockType === "approach"
    ) {
      [result[index], result[index + 1]] = [result[index + 1], result[index]];
    }
  }
  return result;
}

export function atlasChapters(
  portrait: number,
  nativa: number,
  forma: number,
): NonNullable<AboutBlock["chapters"]> {
  return [
    {
      name: "Olhar",
      title: "Além do código,\num olhar curioso.",
      summary:
        "Sou Dener Nardi, desenvolvedor. Gosto de conectar código e design para criar experiências digitais com clareza e personalidade.",
      story:
        "O que me move é entender por que uma experiência funciona. Um detalhe de linguagem, uma mudança no ritmo ou a forma como uma tela responde podem mudar o que a pessoa sente ao usá-la.\n\nEsse olhar curioso me aproxima do design e me ajuda a escrever código com atenção a quem está do outro lado.",
      image: portrait,
    },
    {
      name: "Processo",
      title: "Do esboço\nà interface.",
      summary:
        "Gosto de testar ideias no navegador. É ali que desenho, conteúdo e interação se encontram, e que os detalhes começam a fazer sentido.",
      story:
        "Uma ideia ganha forma aos poucos. Passo do esboço à interface, observo como as partes se comportam juntas e volto ao que ainda precisa ficar mais claro.\n\nEssa conversa entre design e código me ajuda a encontrar soluções que funcionam tanto na tela quanto na prática.",
      image: nativa,
    },
    {
      name: "Intenção",
      title: "Tecnologia\ncom intenção.",
      summary:
        "A tecnologia entra para dar forma à experiência. Escolho ferramentas e movimentos de acordo com o que cada projeto precisa comunicar.",
      story:
        "Escolher uma tecnologia começa por entender o que o projeto pede. A ferramenta precisa sustentar o conteúdo, facilitar a manutenção e ajudar a experiência a acontecer.\n\nO mesmo vale para o movimento. Quando uma animação tem propósito, ela orienta a leitura e cria ritmo sem disputar atenção com o conteúdo.",
      image: forma,
    },
  ];
}
