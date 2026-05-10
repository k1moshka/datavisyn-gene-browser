import { startTransition, useCallback, useEffect, useMemo, useOptimistic, useReducer, useRef, useState } from "react";
import type { MRT_ColumnDef, MRT_RowSelectionState } from "mantine-react-table";

import { basic, type Gene } from "@package/data";
import { loadGenes } from "./api";

export type TableColumn = MRT_ColumnDef<Gene> & {
  basic: boolean;
};

export type GeneBrowserState = {
  columns: Array<TableColumn>;
  data: Array<Gene>;
};
export type GeneBrowserStateAction = [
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

const initialState: GeneBrowserState = {
  columns: [],
  data: [],
};
export const PAGE_SIZE = 25;

export default function useGeneBrowser() {
  const [state, dispatch] = useReducer<GeneBrowserState, GeneBrowserStateAction>(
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
  const [selectedGene, setSelectedGene] = useState<MRT_RowSelectionState>({});

  const [columnsOptimistic, setColumnsOptimistic] = useOptimistic(
    state.columns,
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

  const isLoadingMore = useRef(false);
  const handleLoadMore = useCallback(async () => {
    if (loading || isLoadingMore.current) {
      return;
    }

    isLoadingMore.current = true;
    setLoading(true);

    const { data } = await loadGenes(
      state.data.length / PAGE_SIZE,
      PAGE_SIZE,
      state.columns.map((c) => c.header) as any,
    );
    dispatch({
      type: "append_data",
      payload: data,
    });

    isLoadingMore.current = false;
    setLoading(false);
  }, [loading, state.data, state.columns]);

  const handleChangeAdditionalColumns = (
    newAdditionalColumns: Array<string>,
  ) => {
    startTransition(async () => {
      const addedColumns: Array<string> = newAdditionalColumns.filter(
        (c) => !state.columns.find((gc) => gc.header === c),
      );

      const newCols = [
        ...state.columns.filter((c) => c.basic),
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
          state.data.length,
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

  return {
    state,
    selectedGene,
    setSelectedGene,
    additionalColumns,

    loading,

    handleLoadMore,
    handleChangeAdditionalColumns,
  };
}