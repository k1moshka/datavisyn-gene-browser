import { tissues, type Gene, type GeneField } from "@package/data";

const API_LINK = "http://localhost:3000";

export type Pagination = {
  total: number;
  limit: number;
  page: number; // 0-based
};
export type LoadGenesResponse = {
  pagination: Pagination;
  data: Array<Gene>;
}
export async function loadGenes(page: number, limit: number, fields: Array<GeneField>): Promise<LoadGenesResponse> {
  const query = new URLSearchParams({
    page: `${page}`,
    limit: `${limit}`,
    fields: fields.join(",")
  });
  const resp = await fetch(`${API_LINK}/genes?${query.toString()}`);
  const json = await resp.json();
  return json;
}

export function getTissues() {
  return Promise.resolve(tissues as [...typeof tissues]);
}
