import { useCallback } from "react";
import { MantineReactTable, useMantineReactTable, type MRT_RowSelectionState } from "mantine-react-table";

import type { Gene } from "@package/data";

import type { TableColumn } from "@/useGeneBrowser";

type GeneTableProps = {
  columns: Array<TableColumn>;
  data: Array<Gene>;
  loading: boolean;
  selected: MRT_RowSelectionState;
  onChangeSelected: (row: React.SetStateAction<MRT_RowSelectionState>) => void;
  onLoadMore: () => void;
};

const LOADING_MORE_GAP = 200; // 200px before reachin bottom

export default function GeneTable(props: GeneTableProps) {
  const { columns, data, selected, loading, onChangeSelected, onLoadMore } = props;

  const handleScroll = useCallback(
      (e: Event) => {
        const containerRefElement = e.target as HTMLDivElement;
        if (containerRefElement) {
          const { scrollHeight, scrollTop, clientHeight } = containerRefElement;
          if (scrollHeight - scrollTop - clientHeight < LOADING_MORE_GAP) {
            onLoadMore();
          }
        }
      },
      [onLoadMore],
    );

  const table = useMantineReactTable({
    columns: columns,
    data: data,
    enablePagination: false,
    enableRowVirtualization: true,
    enableStickyHeader: true,
    enableDensityToggle: false,
    enableSorting: false,
    enableFilters: false,
    enableColumnResizing: true,
    enableColumnActions: false,
    enableTopToolbar: false,
    enableBottomToolbar: false,
    enableTableFooter: false,
    enableRowSelection: true,
    enableSelectAll: false,
    enableMultiRowSelection: false,
    onRowSelectionChange: (state) => {
      onChangeSelected(state);
    },
    mantineTableBodyRowProps: ({ row }) => ({
      onClick: row.getToggleSelectedHandler(),
      sx: { cursor: "pointer" },
    }),
    state: {
      showProgressBars: loading,
      rowSelection: selected,
    },
    mantineTableContainerProps: {
      onScroll: handleScroll as any,
    },
  });

  return <MantineReactTable table={table} />;
}
