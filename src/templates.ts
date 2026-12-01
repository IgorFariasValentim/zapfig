export type ShapeMode = "rounded" | "circle" | "square";

export interface StickerTemplate {
  id: string;
  label: string;
  topText: string;
  bottomText: string;
  shape: ShapeMode;
  colors: [string, string];
}

export const STICKER_TEMPLATES: StickerTemplate[] = [
  {
    id: "pix",
    label: "Pix Caiu",
    topText: "QUANDO O PIX",
    bottomText: "PINGA NA CONTA",
    shape: "rounded",
    colors: ["#128c7e", "#075e54"],
  },
  {
    id: "bomdia",
    label: "Bom Dia Grupo",
    topText: "BOM DIA",
    bottomText: "SÓ PROS DE VERDADE",
    shape: "circle",
    colors: ["#f59e0b", "#b45309"],
  },
  {
    id: "sextou",
    label: "Sextou",
    topText: "SEXTOU",
    bottomText: "NINGUÉM ME SEGURA",
    shape: "rounded",
    colors: ["#7c3aed", "#4c1d95"],
  },
  {
    id: "normal",
    label: "Não Tankei",
    topText: "EU TENTANDO",
    bottomText: "SER NORMAL HOJE",
    shape: "rounded",
    colors: ["#e11d48", "#881337"],
  },
  {
    id: "cade",
    label: "Cadê o Pix?",
    topText: "CADÊ O PIX",
    bottomText: "QUE TU PROMETEU?",
    shape: "square",
    colors: ["#0284c7", "#0c4a6e"],
  },
  {
    id: "lascou",
    label: "Deu Ruim",
    topText: "OLHA A CARA",
    bottomText: "DE QUEM SE LASCOU",
    shape: "rounded",
    colors: ["#dc2626", "#7f1d1d"],
  },
];
