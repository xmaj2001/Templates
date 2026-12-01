import {
  TabList,
  TabTrigger,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import { useColorScheme } from "nativewind";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon, type AppIconName } from "@/shared/components/app-icon";
import { useAppUpdates } from "@/shared/updates";

type TabButtonProps = TabTriggerSlotProps & {
  icon: AppIconName;
  label: string;
  showBadge?: boolean;
};

function BottomTabButton({
  icon,
  label,
  isFocused,
  showBadge = false,
  ref: _ref,
  ...pressableProps
}: TabButtonProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const activeColor = isDark ? "#60A5FA" : "#1D5FE8";
  const inactiveColor = isDark ? "#94A3B8" : "#64748B";

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      className={`relative flex-1 flex-row items-center justify-center gap-2 rounded-2xl px-3 py-2.5 active:opacity-80 ${
        isFocused
          ? "bg-brand-50 dark:bg-brand-950/90"
          : "bg-transparent"
      }`}
    >
      <View className="relative">
        <AppIcon
          name={icon}
          size={19}
          color={isFocused ? activeColor : inactiveColor}
        />
        {showBadge && (
          <View className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600 dark:border-surface-dark-card" />
        )}
      </View>

      <Text
        numberOfLines={1}
        className={`text-xs font-semibold ${
          isFocused
            ? "text-brand-700 dark:text-brand-300"
            : "text-slate-500 dark:text-slate-400"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * BottomBar personalizada com `expo-router/ui` e NativeWind.
 * Respeita automaticamente o recorte inferior (SafeArea) e exibe badge de updates.
 */
export function BottomBar() {
  const insets = useSafeAreaInsets();
  const { isUpdateAvailable, isUpdatePending } = useAppUpdates();
  const hasUpdateBadge = isUpdateAvailable || isUpdatePending;

  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === "web" ? 14 : 10
  );

  return (
    <View
      style={{ paddingBottom: bottomPadding }}
      className="bg-surface-light px-4 pt-2 dark:bg-surface-dark"
    >
      <TabList asChild>
        <View className="mx-auto w-full max-w-xl flex-row items-center gap-1.5 rounded-3xl border border-slate-200/90 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-surface-dark-card">
          <TabTrigger name="index" href="/" asChild>
            <BottomTabButton icon="home" label="Início" />
          </TabTrigger>

          <TabTrigger name="explore" href="/explore" asChild>
            <BottomTabButton icon="explore" label="Explorar" />
          </TabTrigger>

          <TabTrigger name="updates" href="/updates" asChild>
            <BottomTabButton
              icon="updates"
              label="Updates"
              showBadge={hasUpdateBadge}
            />
          </TabTrigger>
        </View>
      </TabList>
    </View>
  );
}
