export const basic = [
  "Chromosome",
  "Ensembl",
  "Name",
  "Gene symbol",
  "Seq region start",
  "Seq region end",
] as const;

export type BasicField = typeof basic[number];