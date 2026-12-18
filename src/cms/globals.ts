import type { GlobalConfig } from "payload";
import { authenticated, publicRead } from "./access";
import { image, text } from "./fields";
import { invalidateGlobalOnChange } from "./invalidate-content";

const colors = {
  deep: "#14251B",
  cream: "#F2EFE5",
  jacket: "#334632",
  sand: "#D9C7AA",
  copper: "#9D643F",
  forest: "#30422F",
  atmosphere: "#2F4C32",
  muted: "#B8C3B3",
  peach: "#D19669",
};
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Identidade e navegação",
  access: { read: publicRead, update: authenticated },
  hooks: { afterChange: [invalidateGlobalOnChange] },
  admin: { group: "Configurações" },
  fields: [
    text("siteName", "Nome do site"),
    image("logoLight", "Logo creme"),
    image("logoDark", "Logo verde"),
    {
      name: "colors",
      label: "Cores do design system",
      type: "group",
      fields: Object.entries(colors).map(([name, defaultValue]) => ({
        name,
        label: name,
        type: "text",
        required: true,
        defaultValue,
        validate: (v: unknown) =>
          typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v)
            ? true
            : "Use uma cor hexadecimal #RRGGBB.",
      })),
    },
    {
      name: "navigation",
      label: "Cabeçalho",
      type: "array",
      fields: [
        text("label", "Texto"),
        {
          name: "target",
          label: "Âncora de destino",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "loading",
      label: "Tela de loading",
      type: "group",
      fields: [
        {
          name: "enabled",
          label: "Ativar",
          type: "checkbox",
          defaultValue: true,
        },
        text("label", "Texto de carregamento"),
        text("continueLabel", "Botão para continuar"),
        {
          name: "minDuration",
          label: "Tempo mínimo em segundos",
          type: "number",
          min: 0,
          max: 3,
          defaultValue: 0.6,
        },
      ],
    },
    {
      name: "motion",
      label: "Animações GSAP e Three.js",
      type: "group",
      fields: [
        {
          name: "enabled",
          label: "Ativar animações",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "webglEnabled",
          label: "Ativar luz ambiente Three.js",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "entryDuration",
          label: "Duração da entrada em segundos",
          type: "number",
          min: 0.1,
          max: 3,
          defaultValue: 1.2,
        },
        {
          name: "stagger",
          label: "Intervalo da entrada em segundos",
          type: "number",
          min: 0,
          max: 1,
          defaultValue: 0.12,
        },
        {
          name: "navigationDuration",
          label: "Duração da transição de navegação",
          type: "number",
          min: 0.1,
          max: 2,
          defaultValue: 0.5,
        },
        {
          name: "lightIntensity",
          label: "Intensidade da luz ambiente",
          type: "number",
          min: 0,
          max: 1,
          defaultValue: 0.28,
        },
      ],
    },
  ],
};
