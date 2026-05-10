import { useEffect, useMemo, useState } from "react";
import PlotLib from "react-plotly.js";

import { tissues, type EnsemblId, type Gene, type Tissue } from "@package/data";
import { getGeneDetails } from "@/api";
import { Box, SimpleGrid, Stack, Text, Title } from "@mantine/core";

// @ts-expect-error somehow ts cannot load this module properly. Just skip it for now
const Plot: any = PlotLib.default;

type Props = {
  ensemblId: EnsemblId | null;
  fields: Array<Tissue>;
};

export default function GeneVisalization(props: Props) {
  const { fields, ensemblId } = props;

  const [gene, setGene] = useState<Required<Gene> | null>(null);
  useEffect(() => {
    (async () => {
      if (!ensemblId) {
        setGene(null);
        return;
      }

      const data = await getGeneDetails(ensemblId);
      setGene(data);
    })();
  }, [ensemblId]);

  const chartValues = useMemo(() => {
    if (!gene) {
      return null;
    }

    return [
      {
        x: [...fields],
        y: fields.map((t) => gene[t]),
        type: "bar",
      },
    ];
  }, [gene, fields]);

  if (!gene) {
    return null;
  }

  return (
    <div>
      {props.ensemblId}
      <div style={{ overflow: "auto" }}>
        <Plot
          data={chartValues}
          layout={{ width: 650, height: 400, title: "Tissue Expressions" }}
        />
        <Stack gap="md">
          <div />
          <Box>
            <Title order={4}>Gene description</Title>
            <Text size="sm">
              {[gene["Gene symbol"], gene.Name, gene.Chromosome].join(" ")}
            </Text>
          </Box>
          <SimpleGrid cols={2} spacing="sm">
            {tissues.map((t) => (
              <Box>
                <Text size="sm" c="dimmed">
                  {t}: {gene[t]}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>
      </div>
    </div>
  );
}
