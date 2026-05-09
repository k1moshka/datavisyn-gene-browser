import type { Tissue } from "./tissues";
import type { BasicField } from "./basic";

export type GeneField = Tissue | BasicField;

export type EnsemblId = string;
export type Gene = { Ensembl: EnsemblId } & {
  [K in BasicField]?: string;
} & {
  [K in Tissue]?: number;
};
