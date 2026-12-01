import { usePathname, useRouter } from "expo-router";
import { useColorScheme } from "nativewind";
import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon, type AppIconName } from "@/shared/components/app-icon";
import { useNetworkStatus } from "@/shared/hooks/use-is-online";
import { useAppUpdates } from "@/shared/updates";

type RouteMeta = {
  title: string;
  subtitle: string;
};

const ROUTE_META: Record<string, RouteMeta> = {
  "/": { title: "Template Base", subtitle: "Expo · NativeWind · Offline-First" },
  "/explore": { title: "Explorar", subtitle: "Componentes, Rede & UI" },
  "/updates": { title: "Atualizações OTA", subtitle: "expo-updates · EAS Update" },
};

type MenuActionItem = {
  id: string;
  label: string;
  description: string;
  icon: AppIconName;
  onPress: () => void;
};

/**
 * MenuBar superior personalizada com respeito pela StatusBar (`insets.top`),
 * indicador de ligação em tempo real, alternador de tema e menu contextual.
 */
export function MenuBar() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const network = useNetworkStatus();
  const { checkForUpdates, isChecking, isUpdateAvailable, isUpdatePending } =
    useAppUpdates();

  const [menuOpen, setMenuOpen] = useState(false);

  const isDark = colorScheme === "dark";
  const meta = ROUTE_META[pathname] ?? ROUTE_META["/"];
  const hasUpdateBadge = isUpdateAvailable || isUpdatePending;

  const menuActions: MenuActionItem[] = [
    {
      id: "home",
      label: "Início",
      description: "Apresentação e visão geral",
      icon: "home",
      onPress: () => {
        setMenuOpen(false);
        router.navigate("/");
      },
    },
    {
      id: "explore",
      label: "Explorar UI & Rede",
      description: "Testar NativeWind, StatusBar e rede",
      icon: "explore",
      onPress: () => {
        setMenuOpen(false);
        router.navigate("/explore");
      },
    },
    {
      id: "updates",
      label: "Atualizações OTA",
      description: isChecking
        ? "A verificar atualizações..."
        : "Abrir ecrã de expo-updates",
      icon: "updates",
      onPress: () => {
        setMenuOpen(false);
        void checkForUpdates();
        router.navigate("/updates");
      },
    },
    {
      id: "theme",
      label: isDark ? "Mudar para modo claro" : "Mudar para modo escuro",
      description: "Atualiza NativeWind e StatusBar",
      icon: isDark ? "sun" : "moon",
      onPress: () => {
        toggleColorScheme();
        setMenuOpen(false);
      },
    },
  ];

  return (
    <View
      style={{ paddingTop: Math.max(insets.top, Platform.OS === "web" ? 12 : 8) }}
      className="border-b border-slate-200/80 bg-surface-light-card/95 px-4 pb-3 dark:border-slate-800/90 dark:bg-surface-dark-card/95"
    >
      <View className="mx-auto w-full max-w-3xl flex-row items-center justify-between gap-3">
        {/* Identidade e título da rota */}
        <View className="flex-1 flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 shadow-sm">
            <AppIcon name="layers" size={19} color="#FFFFFF" />
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              {meta.title}
            </Text>
            <Text
              numberOfLines={1}
              className="text-xs text-slate-500 dark:text-slate-400"
            >
              {meta.subtitle}
            </Text>
          </View>
        </View>

        {/* Ações rápidas */}
        <View className="flex-row items-center gap-2">
          {/* Pill de estado da rede */}
          <Pressable
            onPress={() => router.navigate("/explore")}
            accessibilityLabel="Estado da rede"
            className={`flex-row items-center gap-1.5 rounded-full border px-2.5 py-1.5 active:opacity-75 ${
              network.isOnline
                ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800/70 dark:bg-emerald-950/60"
                : "border-amber-300 bg-amber-50 dark:border-amber-800/70 dark:bg-amber-950/60"
            }`}
          >
            <View
              className={`h-2 w-2 rounded-full ${
                network.isOnline ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <Text
              className={`text-[11px] font-semibold ${
                network.isOnline
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-amber-700 dark:text-amber-300"
              }`}
            >
              {network.isOnline ? "Online" : "Offline"}
            </Text>
          </Pressable>

          {/* Alternador rápido de tema + StatusBar */}
          <Pressable
            onPress={toggleColorScheme}
            accessibilityLabel="Alternar tema"
            className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-surface-light-muted active:opacity-75 dark:border-slate-700 dark:bg-surface-dark-muted"
          >
            <AppIcon
              name={isDark ? "sun" : "moon"}
              size={17}
              color={isDark ? "#FBBF24" : "#334155"}
            />
          </Pressable>

          {/* Botão do menu contextual */}
          <Pressable
            onPress={() => setMenuOpen(true)}
            accessibilityLabel="Abrir menu"
            className="relative h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-surface-light-muted active:opacity-75 dark:border-slate-700 dark:bg-surface-dark-muted"
          >
            <AppIcon
              name="menu"
              size={18}
              color={isDark ? "#E2E8F0" : "#1E293B"}
            />
            {hasUpdateBadge && (
              <View className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500" />
            )}
          </Pressable>
        </View>
      </View>

      {/* Dropdown / Menu flutuante */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          onPress={() => setMenuOpen(false)}
          className="flex-1 bg-slate-950/35 px-4"
          style={{ paddingTop: Math.max(insets.top, 12) + 54 }}
        >
          <Animated.View
            entering={FadeIn.duration(150)}
            exiting={FadeOut.duration(120)}
            className="mx-auto w-full max-w-md self-end rounded-3xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-surface-dark-card"
          >
            <View className="mb-2 flex-row items-center justify-between px-2 pt-1">
              <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Menu Rápido
              </Text>
              <Pressable
                onPress={() => setMenuOpen(false)}
                className="rounded-lg p-1 active:opacity-60"
              >
                <AppIcon
                  name="close"
                  size={16}
                  color={isDark ? "#94A3B8" : "#64748B"}
                />
              </Pressable>
            </View>

            <View className="gap-1">
              {menuActions.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={item.onPress}
                  className="flex-row items-center gap-3 rounded-2xl px-3 py-2.5 active:bg-slate-100 dark:active:bg-slate-800"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
                    <AppIcon name={item.icon} size={17} color="#2E7CF6" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {item.label}
                    </Text>
                    <Text className="text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </Text>
                  </View>
                  <AppIcon
                    name="chevronRight"
                    size={14}
                    color={isDark ? "#64748B" : "#94A3B8"}
                  />
                </Pressable>
              ))}
            </View>

            <View className="mt-2 flex-row items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 dark:bg-surface-dark-muted">
              <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Ligação: {network.label}
              </Text>
              <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                OS: {Platform.OS}
              </Text>
            </View>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}
