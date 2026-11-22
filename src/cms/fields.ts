import type { Field, TextField } from "payload";
export const text = (
  name: string,
  label: string,
  required = true,
): TextField => ({ name, label, type: "text", required });
export const paragraph = (name: string, label: string): Field => ({
  name,
  label,
  type: "textarea",
  required: true,
});
export const image = (name: string, label: string, required = true): Field => ({
  name,
  label,
  type: "upload",
  relationTo: "media",
  required,
});
export const link = (name: string, label: string): Field => ({
  name,
  label,
  type: "group",
  fields: [
    text("label", "Texto"),
    {
      name: "href",
      label: "Destino",
      type: "text",
      required: true,
      validate: (v: unknown) =>
        typeof v === "string" && /^(#[\w-]+|https?:\/\/|mailto:)/.test(v)
          ? true
          : "Use uma âncora #secao, URL http(s) ou mailto.",
    },
  ],
});
export const anchor: Field = {
  name: "anchor",
  label: "Âncora da seção",
  type: "text",
  required: true,
  validate: (v: unknown) =>
    typeof v === "string" && /^[a-z][a-z0-9-]*$/.test(v)
      ? true
      : "Use letras minúsculas, números e hífen, começando por uma letra.",
};
