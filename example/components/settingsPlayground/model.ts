/**
 * Settings playground: the settings screens of a workout app (rebuilt from
 * OneRM's Exercise, Plate Loading, Timer, Workout and Appearance screens) as
 * data. Each setting says what kind of value it holds; `SettingControl`
 * decides how that kind is drawn. Swapping the drawing for a kind is how the
 * playground compares a segmented control, a picker, radio options and a
 * field for the same setting.
 */

export type Values = Record<string, string | boolean | number | string[]>;

export type ChoiceOption = {
  value: string;
  label: string;
  /** Explains this option once it is picked. */
  explanation?: string;
};

/** How OneRM draws a choice today. */
export type TodayChoice = "picker" | "segmented" | "radio" | "link";

type Base = {
  id: string;
  /** `{unit}` in any text is replaced by the weight unit (kg or lb). */
  label: string;
  /** What the setting does, shown with it. */
  explanation?: string;
  /** Shown only while this returns true. */
  when?: (values: Values) => boolean;
};

export type ToggleSetting = Base & { kind: "toggle"; initial: boolean };

export type ChoiceSetting = Base & {
  kind: "choice";
  options: ChoiceOption[];
  initial: string;
  today: TodayChoice;
};

export type MultiSetting = Base & {
  kind: "multi";
  options: ChoiceOption[];
  initial: string[];
};

export type NumberSetting = Base & {
  kind: "number";
  initial: number;
  /** `field`: typed in place. `link`: a row with the value that opens an editor. */
  today: "field" | "link";
  /** Shown before the value on a `link` row, e.g. "Default". */
  note?: string;
};

export type DurationSetting = Base & {
  kind: "duration";
  initialSeconds: number;
  note?: string;
};

export type LinkSetting = Base & {
  kind: "link";
  /** The value or a preview, drawn under the row today. */
  preview?: string;
  /** The playground screen it opens, if any. */
  opens?: string;
};

export type Setting =
  | ToggleSetting
  | ChoiceSetting
  | MultiSetting
  | NumberSetting
  | DurationSetting
  | LinkSetting;

export type SettingGroup = { title?: string; settings: Setting[] };

export type SettingsScreen = {
  id: string;
  title: string;
  /** The row's caption on the playground's first page. */
  summary: string;
  groups: SettingGroup[];
};

const PREDICTION_MODES: ChoiceOption[] = [
  {
    value: "mirror",
    label: "Mirror",
    explanation: "Repeats each set from your last session.",
  },
  {
    value: "linearWeight",
    label: "Linear Weight",
    explanation: "Adds the weight delta to each set from your last session.",
  },
];

export const SCREENS: SettingsScreen[] = [
  {
    id: "exercise",
    title: "Bench Press",
    summary: "An exercise's own settings, on its Info tab.",
    groups: [
      {
        title: "Settings",
        settings: [
          {
            id: "exercise.timed",
            kind: "toggle",
            label: "Timed",
            explanation:
              "Track this exercise by time held instead of reps, e.g. Plank. Sets already logged keep how they were recorded.",
            initial: false,
          },
          {
            id: "exercise.weightStep",
            kind: "number",
            label: "Weight Step ({unit})",
            initial: 5,
            today: "link",
            note: "Default",
          },
          {
            id: "exercise.rest",
            kind: "duration",
            label: "Rest Timer",
            initialSeconds: 120,
          },
          {
            id: "exercise.prediction",
            kind: "choice",
            label: "Predict Next Set",
            today: "link",
            initial: "default",
            options: [
              {
                value: "default",
                label: "Default",
                explanation: "Follows Settings › Workout › Set Prediction.",
              },
              {
                value: "off",
                label: "Off",
                explanation: "Sets start empty for this exercise.",
              },
              ...PREDICTION_MODES,
            ],
          },
          {
            id: "exercise.weightDelta",
            kind: "number",
            label: "Weight Delta ({unit})",
            initial: 5,
            today: "field",
            when: (v) => v["exercise.prediction"] === "linearWeight",
          },
          {
            id: "exercise.plateLoading",
            kind: "link",
            label: "Plate Loading",
            preview: "Barbell · 45 {unit} bar",
            opens: "plateLoading",
          },
          {
            id: "exercise.hidden",
            kind: "toggle",
            label: "Hidden",
            explanation:
              "Hide this exercise from the main list. Hidden exercises can still be found in the hidden exercises section.",
            initial: false,
          },
        ],
      },
      {
        title: "Notes",
        settings: [
          {
            id: "exercise.notes",
            kind: "link",
            label: "Notes",
            preview: "Pause on the chest. Elbows at 45°.",
          },
        ],
      },
    ],
  },
  {
    id: "plateLoading",
    title: "Plate Loading",
    summary: "How an exercise is loaded, for the plate calculator.",
    groups: [
      {
        settings: [
          {
            id: "plates.type",
            kind: "choice",
            label: "Loading",
            today: "radio",
            initial: "barbell",
            options: [
              {
                value: "barbell",
                label: "Barbell",
                explanation: "Plates on both ends of a bar.",
              },
              {
                value: "machine",
                label: "Machine",
                explanation: "Plates on one or two pins.",
              },
              {
                value: "arms",
                label: "Independent arms",
                explanation: "Each arm loads on its own.",
              },
              {
                value: "none",
                label: "None",
                explanation: "No plate calculator for this exercise.",
              },
            ],
          },
          {
            id: "plates.pins",
            kind: "choice",
            label: "Pins",
            today: "segmented",
            initial: "2",
            options: [
              { value: "1", label: "1" },
              { value: "2", label: "2" },
            ],
            when: (v) => v["plates.type"] === "machine",
          },
          {
            id: "plates.even",
            kind: "toggle",
            label: "Keep sides even",
            explanation:
              "Plates match on both sides. Off uses the fewest plates.",
            initial: true,
            when: (v) =>
              v["plates.type"] === "machine" && v["plates.pins"] === "2",
          },
          {
            id: "plates.base",
            kind: "number",
            label: "Bar Weight ({unit})",
            explanation:
              "Set the starting weight for this exercise. Useful for machine exercises with fixed initial weight.",
            initial: 45,
            today: "field",
            when: (v) => v["plates.type"] !== "none",
          },
          {
            id: "plates.logBoth",
            kind: "choice",
            label: "Weight You Log",
            today: "segmented",
            initial: "both",
            options: [
              { value: "one", label: "One arm" },
              { value: "both", label: "Both arms" },
            ],
            when: (v) => v["plates.type"] === "arms",
          },
          {
            id: "plates.unavailable",
            kind: "multi",
            label: "Unavailable Plates",
            explanation:
              "Plates this exercise can't use. The calculator leaves them out.",
            initial: [],
            options: ["45", "35", "25", "10", "5", "2.5"].map((p) => ({
              value: p,
              label: `${p} {unit}`,
            })),
            when: (v) => v["plates.type"] !== "none",
          },
        ],
      },
    ],
  },
  {
    id: "timer",
    title: "Timer & Notifications",
    summary: "Customize timer durations, vibrations, and notifications.",
    groups: [
      {
        settings: [
          {
            id: "timer.enabled",
            kind: "toggle",
            label: "Rest Timer",
            explanation: "Enables the rest countdown timer for all exercises.",
            initial: true,
          },
          {
            id: "timer.autoStart",
            kind: "toggle",
            label: "Auto Start Rest Timer",
            explanation:
              "Will start the timer with the default duration after logging a set.",
            initial: true,
            when: (v) => v["timer.enabled"] === true,
          },
          {
            id: "timer.timeOver",
            kind: "toggle",
            label: "Show Time Over Rest",
            explanation:
              "After a rest ends, the workout screen counts how long you have gone over.",
            initial: false,
            when: (v) => v["timer.enabled"] === true,
          },
          {
            id: "timer.length",
            kind: "duration",
            label: "Timer Length",
            explanation: "Duration of the rest timer.",
            initialSeconds: 90,
            when: (v) => v["timer.enabled"] === true,
          },
          {
            id: "timer.notify",
            kind: "toggle",
            label: "Send Notification",
            explanation:
              "Will send a notification if the timer completes while the device is locked or the app is in the background.",
            initial: true,
            when: (v) => v["timer.enabled"] === true,
          },
        ],
      },
    ],
  },
  {
    id: "workout",
    title: "Workout",
    summary:
      "How a workout behaves, set prediction and the improvised workout.",
    groups: [
      {
        settings: [
          {
            id: "workout.startTab",
            kind: "choice",
            label: "Preferred Workout Start Tab",
            explanation:
              "Select which tab to show when starting a new workout.",
            today: "picker",
            initial: "workouts",
            options: [
              { value: "workouts", label: "Workouts" },
              { value: "improvised", label: "Improvised Workout" },
            ],
          },
          {
            id: "workout.comparison",
            kind: "choice",
            label: "Statistics Comparison",
            explanation:
              "Choose what the workout statistics compare your current sets against.",
            today: "picker",
            initial: "lastTime",
            options: [
              { value: "lastTime", label: "Last Workout" },
              { value: "allTimeBest", label: "All Time Best" },
            ],
          },
          {
            id: "workout.weightStep",
            kind: "number",
            label: "Weight Step ({unit})",
            explanation:
              "The amount of weight to increase or decrease by when using the quick add or subtract buttons.",
            initial: 5,
            today: "field",
          },
          {
            id: "workout.plates",
            kind: "link",
            label: "Plates",
            preview: "45, 35, 25, 10, 5, 2.5 {unit}",
          },
          {
            id: "workout.endOnLastLog",
            kind: "toggle",
            label: "End Workout On Last Log",
            explanation:
              "Set workout end time to when the last set was logged instead of when the workout was manually ended.",
            initial: false,
          },
        ],
      },
      {
        title: "Target Review",
        settings: [
          {
            id: "review.timing",
            kind: "choice",
            label: "Review target changes",
            explanation:
              "When to review the targets your last session would change. Only the sets you check are updated.",
            today: "picker",
            initial: "start",
            options: [
              { value: "start", label: "When I start a workout" },
              { value: "end", label: "When I end a workout" },
            ],
          },
          {
            id: "review.compareWith",
            kind: "choice",
            label: "Compare With",
            today: "picker",
            initial: "workout",
            options: [
              {
                value: "workout",
                label: "This Workout",
                explanation:
                  "Targets are compared with the last time you completed this workout.",
              },
              {
                value: "anyWorkout",
                label: "Any Workout",
                explanation:
                  "Targets are compared with each exercise's latest session in any workout.",
              },
            ],
            when: (v) => v["review.timing"] !== "end",
          },
          {
            id: "review.skipEmpty",
            kind: "toggle",
            label: "Skip Reviews With Nothing Checked",
            explanation:
              "When no set starts checked, the workout starts or ends without the review.",
            initial: true,
          },
        ],
      },
      {
        title: "Set Prediction",
        settings: [
          {
            id: "prediction.enabled",
            kind: "toggle",
            label: "Predict Next Set",
            explanation:
              "Automatically fill in the reps and weight for the next set.",
            initial: true,
          },
          {
            id: "prediction.mode",
            kind: "choice",
            label: "Set Prediction Mode",
            today: "picker",
            initial: "linearWeight",
            options: PREDICTION_MODES,
            when: (v) => v["prediction.enabled"] === true,
          },
          {
            id: "prediction.delta",
            kind: "number",
            label: "Weight Delta ({unit})",
            explanation:
              "Added to each loaded set by Linear Weight, in predictions and when updating targets.",
            initial: 5,
            today: "field",
            when: (v) =>
              v["prediction.enabled"] === true &&
              v["prediction.mode"] === "linearWeight",
          },
        ],
      },
    ],
  },
  {
    id: "appearance",
    title: "Appearance & Units",
    summary: "Theme, weight unit label and graph.",
    groups: [
      {
        settings: [
          {
            id: "appearance.theme",
            kind: "choice",
            label: "Theme",
            explanation:
              "Choose the visual appearance and color scheme for the app.",
            today: "picker",
            initial: "night",
            options: ["Light", "Night", "Cyber", "Blossom", "Sunset"].map(
              (t) => ({ value: t.toLowerCase(), label: t })
            ),
          },
          {
            id: "appearance.unit",
            kind: "choice",
            label: "Weight Unit Label",
            explanation:
              "Choose between metric (kg) and imperial (lb) units for display throughout the app. This only affects the labels displayed in the app, not the actual values stored in the database.",
            today: "segmented",
            initial: "lb",
            options: [
              { value: "kg", label: "kg" },
              { value: "lb", label: "lb" },
            ],
          },
        ],
      },
      {
        title: "Graph",
        settings: [
          {
            id: "graph.entries",
            kind: "choice",
            label: "Graph Entries",
            explanation: "The number of days to display on the graph.",
            today: "picker",
            initial: "30",
            options: ["7", "14", "30", "60", "90"].map((n) => ({
              value: n,
              label: n,
            })),
          },
          {
            id: "graph.skipEmpty",
            kind: "toggle",
            label: "Skip Empty Dates",
            explanation: "Hide empty dates from the graph view.",
            initial: false,
          },
        ],
      },
    ],
  },
];

export const screenById = (id: string) => SCREENS.find((s) => s.id === id);

/** Every setting's starting value. */
export const initialValues = (): Values => {
  const values: Values = {};
  for (const screen of SCREENS)
    for (const group of screen.groups)
      for (const s of group.settings) {
        if (s.kind === "duration") values[s.id] = s.initialSeconds;
        else if (s.kind !== "link") values[s.id] = s.initial;
      }
  return values;
};
