import { notifications } from "@mantine/notifications";
import { tissues, type EnsemblId, type Gene, type GeneField } from "@package/data";

const API_LINK = "http://localhost:3000";

async function callApi(...args: Parameters<typeof fetch>) {
  try {
    const resp = await fetch(...args);
    if (resp.status >= 400) {
      throw Error((await resp.json()).message ?? `Error code: ${resp.status}`);
    }
    return resp;
  } catch (e: any) {
    notifications.show({
      color: "red",
      title: `API Error: ${args[0]}`,
      message: e?.message
    })
    console.log('[API] Error on calling', args[0], e)

    throw e;
  }
}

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
  const resp = await callApi(`${API_LINK}/genes?${query.toString()}`);
  return resp.json();
}

export function getTissues() {
  return Promise.resolve(tissues as [...typeof tissues]);
}

export async function getGeneDetails(id: EnsemblId): Promise<Required<Gene>> {
  const query = new URLSearchParams({
    id
  });
  const resp = await callApi(`${API_LINK}/gene?${query.toString()}`);
  return resp.json();
}
