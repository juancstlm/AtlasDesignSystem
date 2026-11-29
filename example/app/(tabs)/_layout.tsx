import { Tabs, useCanGoBack } from "expo-router";
import { TitleBar, useTheme } from "atlas-design-system";
import Ionicons from "@react-native-vector-icons/ionicons/static";

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarInactiveTintColor: theme.colors.foregroundHighContrast,
      }}
    >
      <Tabs.Screen
        name="(gallery)"
        options={{
          headerShown: false,
          title: "Gallery",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          header: ({ options, navigation }) => (
            <TabHeader
              title={options.title}
              onBackPressed={() => {
                navigation.goBack();
              }}
            />
          ),
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

// Reads canGoBack with the hook: calling navigation.canGoBack() while rendering
// the header returns a stale value on SDK 58 and logs a warning.
function TabHeader({
  title,
  onBackPressed,
}: {
  title?: string;
  onBackPressed: () => void;
}) {
  const canGoBack = useCanGoBack();
  return (
    <TitleBar title={title} canGoBack={canGoBack} onBackPressed={onBackPressed} />
  );
}
