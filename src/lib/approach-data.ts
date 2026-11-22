export const approachTitle = "Tecnologia\ncom intenção.";
export const approachBody =
  "Projeto interfaces pensando em como elas serão usadas, mantidas e editadas. Escolho cada tecnologia conforme o papel que ela precisa cumprir.";

const previousBody =
  "Desenvolvo interfaces com ReactJS e Next.js e organizo o conteúdo com WordPress e Payload CMS.\n\nNo back-end, trabalho com PHP e com bancos de dados MySQL e PostgreSQL. Escolho cada tecnologia conforme o projeto, conectando estrutura, desempenho e experiência.";

const groups = [
  {
    role: "Interface",
    names: ["React", "Next.js"],
    separator: " + ",
    description:
      "Construo componentes reutilizáveis e interfaces responsivas, com atenção ao carregamento.",
  },
  {
    role: "Conteúdo",
    names: ["Payload CMS", "WordPress"],
    separator: " + ",
    description:
      "Estruturo páginas e conteúdos para que a edição seja simples no dia a dia.",
  },
  {
    role: "Back-end e dados",
    names: ["PHP", "MySQL", "PostgreSQL"],
    separator: " · ",
    description:
      "Escolho a base conforme as integrações, a hospedagem e o modelo de dados do projeto.",
  },
];

export const approachTechnologies = groups.flatMap(({ names }) =>
  names.map((name) => ({ name })),
);

export function approachCopy(eyebrow: string, title: string, body: string) {
  return {
    eyebrow: eyebrow.trim() === "04 / ABORDAGEM" ? "Abordagem" : eyebrow,
    title:
      title.replace(/\s+/g, " ").trim() === "Tecnologia com intenção."
        ? approachTitle
        : title,
    paragraphs: (body.replace(/\r/g, "").trim() === previousBody
      ? approachBody
      : body
    )
      .split(/\r?\n\s*\r?\n/)
      .filter((paragraph) => paragraph.trim()),
  };
}

export function approachTechnologyRows(
  technologies: { name: string }[] | null | undefined,
) {
  const selected = new Map<string, string>();
  technologies?.forEach(({ name }) => {
    const label = name.trim();
    const key = label.toLowerCase();
    if (key) selected.set(key === "reactjs" ? "react" : key, label);
  });

  const rows = groups.flatMap(({ role, names, separator, description }) => {
    const used = names.filter((name) => selected.delete(name.toLowerCase()));
    return used.length
      ? [{ role, stack: used.join(separator), description }]
      : [];
  });

  if (selected.size) {
    rows.push({
      role: "Outras ferramentas",
      stack: [...selected.values()].join(" · "),
      description: "",
    });
  }
  return rows;
}
