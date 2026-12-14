/** The "choices drawn as" switch, on the playground's pages. */
import { SegmentedControl } from "atlas-design-system";

import { ChoiceStyle, usePlayground } from "./store";

const STYLES: { value: ChoiceStyle; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "picker", label: "Picker" },
  { value: "segmented", label: "Segments" },
  { value: "radio", label: "Radio" },
];

export default function ChoiceStyleSwitch({
  withCaption = false,
}: {
  withCaption?: boolean;
}) {
  const { choiceStyle, setChoiceStyle } = usePlayground();
  return (
    <SegmentedControl
      size="small"
      label={withCaption ? "Choices drawn as" : undefined}
      caption={
        withCaption
          ? "Today draws each choice as OneRM does now. The others draw every choice the same way, so they can be compared."
          : undefined
      }
      options={STYLES}
      value={choiceStyle}
      onChange={setChoiceStyle}
    />
  );
}
