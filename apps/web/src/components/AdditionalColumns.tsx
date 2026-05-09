import { use } from "react";
import { MultiSelect } from "@mantine/core";

import { getTissues } from "@/api";
import AsyncComponent, { type AsyncComponentProps } from "@/hoc/AsyncComponent";
import type { Tissue } from "@package/data";

type AdditionalColumnsInputProps = AsyncComponentProps<{
  loading: boolean;
  columns: Array<string>;
  onChange: (columns: Array<string>) => void;
}, Array<Tissue>>;

// eslint-disable-next-line react-refresh/only-export-components
function AdditionalColumnsInput(
  props: AdditionalColumnsInputProps,
) {
  const { columns, loading, onChange } = props;
  const tissues = use(props.promise);

  return (
    <div>
      <MultiSelect
        label="Tissue Expression"
        placeholder="Click and type..."
        data={tissues}
        loading={loading}
        searchable
        value={columns}
        onChange={onChange}
      />
    </div>
  );
}

export default AsyncComponent(AdditionalColumnsInput, {
  promise: getTissues()
});
