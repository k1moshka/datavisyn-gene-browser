import "./style.css";

import {
  Suspense, useMemo
} from "react";
import { Stack } from "@mantine/core";

import { type Tissue } from "@package/data";

import AdditionalColumnsInput from "@/components/AdditionalColumns";
import GeneVisalization from "@/components/GeneVisualization";
import GeneTable from "@/components/GeneTable";
import useGeneBrowser from "./useGeneBrowser";

export default function App() {
  const geneBrowser = useGeneBrowser();

  const selectedId = useMemo(() => {
    const keys = Object.keys(geneBrowser.selectedGene);
    if (geneBrowser.selectedGene[keys[0]]) {
      return geneBrowser.state.data[parseInt(keys[0], 10)].Ensembl;
    }
    return null;
  }, [geneBrowser.state.data, geneBrowser.selectedGene]);

  const fields = useMemo(() => {
    return geneBrowser.state.columns
      .filter((c) => !c.basic)
      .map((c) => c.header) as Array<Tissue>;
  }, [geneBrowser.state.columns]);

  return (
    <div className="container">
      <div className="left">
        <GeneTable
          columns={geneBrowser.state.columns}
          data={geneBrowser.state.data}
          loading={geneBrowser.loading}
          selected={geneBrowser.selectedGene}
          onChangeSelected={geneBrowser.setSelectedGene}
          onLoadMore={geneBrowser.handleLoadMore}
        />
      </div>
      <Stack className="right" gap="md">
        <Suspense fallback={<div>Loading...</div>}>
          <AdditionalColumnsInput
            columns={geneBrowser.additionalColumns}
            loading={false}
            onChange={geneBrowser.handleChangeAdditionalColumns}
          />
        </Suspense>
        <GeneVisalization ensemblId={selectedId} fields={fields} />
      </Stack>
    </div>
  );
}
