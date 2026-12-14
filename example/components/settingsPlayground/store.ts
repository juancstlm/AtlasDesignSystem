/**
 * The playground's state, shared by its pages for the app's lifetime: the
 * setting values and how choices are drawn. Nothing is saved to disk.
 */
import { useSyncExternalStore } from "react";

import { initialValues, Values } from "./model";

/**
 * How a choice is drawn. `today`: as OneRM draws that setting now. The others
 * draw every choice the same way, to compare.
 */
export type ChoiceStyle = "today" | "picker" | "segmented" | "radio";

type State = { values: Values; choiceStyle: ChoiceStyle };

let state: State = { values: initialValues(), choiceStyle: "today" };
const listeners = new Set<() => void>();

const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePlayground = () => {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  return {
    values: snapshot.values,
    choiceStyle: snapshot.choiceStyle,
    setValue: (id: string, value: Values[string]) =>
      set({ ...state, values: { ...state.values, [id]: value } }),
    setChoiceStyle: (choiceStyle: ChoiceStyle) =>
      set({ ...state, choiceStyle }),
    reset: () => set({ ...state, values: initialValues() }),
  };
};
