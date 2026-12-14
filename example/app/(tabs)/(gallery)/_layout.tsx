import { Stack } from "expo-router";
import { TitleBar } from "atlas-design-system";

export default function GalleryLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options, navigation, back }) => (
          <TitleBar
            title={options.title}
            canGoBack={!!back}
            onBackPressed={() => {
              navigation.goBack();
            }}
          />
        ),
      }}
    >
      <Stack.Screen name="searchGallery" options={{ title: "Search" }} />
      <Stack.Screen
        name="dateTimeInputGallery"
        options={{ title: "Date Time Input" }}
      />
      <Stack.Screen
        name="segmentedControlGallery"
        options={{ title: "Segmented Control" }}
      />
      <Stack.Screen
        name="radioOptionGallery"
        options={{ title: "Radio Option" }}
      />
      <Stack.Screen
        name="settingsPlayground"
        options={{ title: "Settings playground" }}
      />
      <Stack.Screen name="settingsPlaygroundScreen" />
      <Stack.Screen
        name="checkboxOptionGallery"
        options={{ title: "Checkbox Option" }}
      />
      <Stack.Screen
        name="radioOptionInputGallery"
        options={{ title: "Radio Option Input" }}
      />
      <Stack.Screen
        name="checkboxOptionInputGallery"
        options={{ title: "Checkbox Option Input" }}
      />
      <Stack.Screen name="textInputGallery" options={{ title: "Text Input" }} />
      <Stack.Screen
        name="switchToggleInputGallery"
        options={{ title: "Switch Toggle" }}
      />
      <Stack.Screen name="textGallery" options={{ title: "Text" }} />
      <Stack.Screen name="buttonGallery" options={{ title: "Button" }} />
      <Stack.Screen name="sheetGallery" options={{ title: "Sheet" }} />
      <Stack.Screen
        name="optionCardGallery"
        options={{ title: "Option Card" }}
      />
      <Stack.Screen
        name="selectInputGallery"
        options={{ title: "Select Input" }}
      />
      <Stack.Screen
        name="navigationListRowGallery"
        options={{ title: "Navigation Row" }}
      />
      <Stack.Screen
        name="formTextInputGallery"
        options={{ title: "Form Text Input" }}
      />
      <Stack.Screen
        name="formSwitchToggleGallery"
        options={{ title: "Form Switch Toggle" }}
      />
      <Stack.Screen
        name="formDateTimeInputGallery"
        options={{ title: "Form Date Time Input" }}
      />
      <Stack.Screen
        name="formSelectInputGallery"
        options={{ title: "Form Select Input" }}
      />
      <Stack.Screen
        name="formSegmentedControlGallery"
        options={{ title: "Form Segmented Control" }}
      />
      <Stack.Screen
        name="colorsGallery"
        options={{ title: "Colors" }}
      />
    </Stack>
  );
}
