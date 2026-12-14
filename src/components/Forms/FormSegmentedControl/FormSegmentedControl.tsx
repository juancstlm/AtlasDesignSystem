import { FieldProps, useField } from "informed";

import {
  SegmentedControl,
  SegmentedControlProps,
} from "../../SegmentedControl";

export type FormSegmentedControlProps<Value> = Omit<
  SegmentedControlProps<Value>,
  "value" | "onChange" | "error"
>;

/** `SegmentedControl` as a field of an `informed` form: the form holds the value and the error. */
function FormSegmentedControl<Value>(
  props: FieldProps<FormSegmentedControlProps<Value>>
) {
  const { render, userProps, fieldApi, informed, fieldState } = useField<
    FormSegmentedControlProps<Value>,
    Value
  >({
    ...props,
  });
  return render(
    <SegmentedControl<Value>
      {...userProps}
      value={informed.value as Value}
      error={fieldState.error as string | undefined}
      onChange={(next) => fieldApi.setValue(next)}
    />
  );
}

export default FormSegmentedControl;
