import "./style.css";

import {
  startTransition,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useOptimistic,
  useReducer,
  useState,
} from "react";
import {
  MantineReactTable,
  useMantineReactTable,
  type MRT_ColumnDef,
  type MRT_RowSelectionState,
} from "mantine-react-table";

import { basic, type Gene, type Tissue } from "@package/data";

import { loadGenes } from "@/api";
import AdditionalColumnsInput from "@/components/AdditionalColumns";
import { Stack } from "@mantine/core";
import GeneVisalization from "./components/GeneVisualization";

const PAGE_SIZE = 25;

type TableColumn = MRT_ColumnDef<Gene> & {
  basic: boolean;
};
type TableState = {
  columns: Array<TableColumn>;
  data: Array<Gene>;
};
type TableStateAction = [
  | {
      type: "set_data";
      payload: Array<Gene>;
    }
  | {
      type: "change_additional_columns";
      payload: {
        column: string;
        data: Array<Gene>;
      };
    }
  | {
      type: "append_data";
      payload: Array<Gene>;
    }
  | {
      type: "update_columns";
      payload: Array<TableColumn>;
    },
];
const initialState: TableState = {
  columns: [],
  data: [],
};

export default function App() {
  const [genes, dispatch] = useReducer<TableState, TableStateAction>(
    (state, action) => {
      if (action.type === "set_data" && action.payload.length > 0) {
        const columns = Object.keys(action.payload[0]).map((field) => ({
          basic: true,
          accessorKey: field,
          header: field,
        }));

        return {
          ...state,
          data: action.payload,
          columns,
        };
      } else if (action.type === "append_data") {
        return {
          ...state,
          data: [...state.data, ...action.payload],
        };
      } else if (action.type === "change_additional_columns") {
        const { column } = action.payload;
        return {
          ...state,
          columns: [
            ...state.columns,
            { basic: false, accessorKey: column, header: column },
          ],
          data: state.data.map((c, idx) => {
            return {
              ...c,
              ...action.payload.data[idx],
            };
          }),
        };
      } else if (action.type === "update_columns") {
        return {
          ...state,
          columns: action.payload,
        };
      }

      return state;
    },
    initialState,
  );
  const [loading, setLoading] = useState(false);

  const [columnsOptimistic, setColumnsOptimistic] = useOptimistic(
    genes.columns,
  );
  const additionalColumns: Array<string> = useMemo(() => {
    return columnsOptimistic.filter((c) => !c.basic).map((c) => c.header);
  }, [columnsOptimistic]);

  useEffect(() => {
    (async () => {
      const genes = await loadGenes(0, PAGE_SIZE, basic as [...typeof basic]);
      dispatch({ type: "set_data", payload: genes.data });
    })();
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (loading) {
      return;
    }

    setLoading(true);

    const { data } = await loadGenes(
      genes.data.length / PAGE_SIZE,
      PAGE_SIZE,
      genes.columns.map((c) => c.header) as any,
    );
    dispatch({
      type: "append_data",
      payload: data,
    });

    setLoading(false);
  }, [loading, genes.data, genes.columns]);

  const handleChangeAdditionalColumns = (
    newAdditionalColumns: Array<string>,
  ) => {
    startTransition(async () => {
      const addedColumns: Array<string> = newAdditionalColumns.filter(
        (c) => !genes.columns.find((gc) => gc.header === c),
      );

      const newCols = [
        ...genes.columns.filter((c) => c.basic),
        ...newAdditionalColumns.map((c) => ({
          basic: false,
          header: c,
          accessorKey: c,
        })),
      ];
      setColumnsOptimistic(newCols);

      if (addedColumns.length > 0) {
        const { data } = await loadGenes(
          0,
          genes.data.length,
          addedColumns as any,
        );

        dispatch({
          type: "change_additional_columns",
          payload: { column: addedColumns[0], data },
        });
      }

      dispatch({
        type: "update_columns",
        payload: newCols,
      });
    });
  };

  const handleScroll = useCallback(
    (e: Event) => {
      const containerRefElement = e.target as HTMLDivElement;
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement;
        if (scrollHeight - scrollTop - clientHeight < 200) {
          handleLoadMore();
        }
      }
    },
    [handleLoadMore],
  );

  const [selected, setSelected] = useState<MRT_RowSelectionState>({});

  const table = useMantineReactTable({
    columns: genes.columns,
    data: genes.data,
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
      setSelected(state);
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

  const selectedId = useMemo(() => {
    const keys = Object.keys(selected);
    if (selected[keys[0]]) {
      return genes.data[parseInt(keys[0], 10)].Ensembl;
    }
    return null;
  }, [genes.data, selected]);

  const fields = useMemo(() => {
    return genes.columns
      .filter((c) => !c.basic)
      .map((c) => c.header) as Array<Tissue>;
  }, [genes.columns]);

  return (
    <div className="container">
      <div className="left">
        <MantineReactTable table={table} />
      </div>
      <Stack className="right" gap="md">
        <Suspense fallback={<div>Loading...</div>}>
          <AdditionalColumnsInput
            columns={additionalColumns}
            loading={false}
            onChange={handleChangeAdditionalColumns}
          />
        </Suspense>
        <GeneVisalization ensemblId={selectedId} fields={fields} />
      </Stack>
    </div>
  );
}
