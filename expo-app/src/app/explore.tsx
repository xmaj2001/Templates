import { useColorScheme } from "nativewind";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  type ArchitectureFolder,
  InfoRow,
} from "@/features/template-showcase";
import { AppIcon } from "@/shared/components/app-icon";
import { useNetworkStatus } from "@/shared/hooks/use-is-online";

const ARCHITECTURE: ArchitectureFolder[] = [
  { path: "src/app/", purpose: "Rotas Expo Router e layout raiz" },
  {
    path: "src/features/",
    purpose: "Módulos por domínio expostos via index.ts",
  },
  {
    path: "src/shared/components/",
    purpose: "SplashOverlay, NetworkBanner, MenuBar e BottomBar",
  },
  {
    path: "src/shared/hooks/",
    purpose: "Hooks partilhados como useIsOnline()",
  },
  {
    path: "src/shared/updates/",
    purpose: "UpdatesProvider e useAppUpdates() (OTA)",
  },
];

const BRAND_SWATCHES = [
  { label: "50", cls: "bg-brand-50" },
  { label: "200", cls: "bg-brand-200" },
  { label: "400", cls: "bg-brand-400" },
  { label: "600", cls: "bg-brand-600" },
  { label: "800", cls: "bg-brand-800" },
];

export default function ExploreScreen() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const network = useNetworkStatus();
  const isDark = colorScheme === "dark";

  return (
    <ScrollView
      className="flex-1 bg-surface-light dark:bg-surface-dark"
      contentContainerClassName="px-4 py-5 pb-8"
      showsVerticalScrollIndicator={false}
    >
      <View className="mx-auto w-full max-w-3xl gap-5">
        {/* Diagnóstico da rede em tempo real */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <AppIcon
                name={network.isOnline ? "wifi" : "wifiOff"}
                size={18}
                color={network.isOnline ? "#059669" : "#D97706"}
              />
              <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Diagnóstico de Rede (expo-network)
              </Text>
            </View>
            <Text className="text-xs font-semibold text-brand-600 dark:text-brand-400">
              {network.label}
            </Text>
          </View>

          <Text className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            Experimenta desligar o Wi-Fi ou ativar o modo de avião para ver o
            hook useIsOnline() e o NetworkBanner reagirem sem bloquear o ecrã.
          </Text>

          <InfoRow
            label="useIsOnline()"
            value={network.isOnline ? "true (online)" : "false (offline)"}
            mono
          />
          <InfoRow
            label="isConnected"
            value={String(network.isConnected)}
            mono
          />
          <InfoRow
            label="isInternetReachable"
            value={
              network.isInternetReachable === undefined
                ? "undefined"
                : String(network.isInternetReachable)
            }
            mono
          />
          <InfoRow label="Tipo de rede" value={network.connectionType} mono />
          <InfoRow label="Estado inicial" value={network.isUnknown ? "unknown" : "resolvido"} />
        </View>

        {/* StatusBar, SafeArea e Tema */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <View className="mb-2 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-2.5">
              <AppIcon
                name={isDark ? "moon" : "sun"}
                size={18}
                color={isDark ? "#FBBF24" : "#2E7CF6"}
              />
              <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
                StatusBar, Tema & SafeArea
              </Text>
            </View>

            <Pressable
              onPress={toggleColorScheme}
              className="rounded-xl bg-brand-600 px-3 py-1.5 active:opacity-85"
            >
              <Text className="text-xs font-semibold text-white">
                {isDark ? "Usar Claro" : "Usar Escuro"}
              </Text>
            </Pressable>
          </View>

          <Text className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            A StatusBar usa style=&quot;{isDark ? "light" : "dark"}&quot; de
            forma dinâmica no layout raiz, enquanto a MenuBar e a BottomBar
            aplicam os insets nativos.
          </Text>

          <InfoRow
            label="Tema ativo"
            value={isDark ? "dark (StatusBar light)" : "light (StatusBar dark)"}
          />
          <InfoRow
            label="Inset superior (StatusBar)"
            value={`${Math.round(insets.top)} px`}
            mono
          />
          <InfoRow
            label="Inset inferior (BottomBar)"
            value={`${Math.round(insets.bottom)} px`}
            mono
          />
          <InfoRow label="Plataforma" value={Platform.OS} mono />
        </View>

        {/* Paleta NativeWind */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
            Tokens visuais (tailwind.config.js)
          </Text>
          <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Altera as cores da marca num único ficheiro para reestilizar todo o
            template.
          </Text>

          <View className="mt-3 flex-row gap-2">
            {BRAND_SWATCHES.map((swatch) => (
              <View key={swatch.label} className="flex-1 items-center gap-1.5">
                <View className={`h-10 w-full rounded-xl ${swatch.cls}`} />
                <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {swatch.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Estrutura de pastas */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <Text className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            Estrutura modular em src/
          </Text>
          {ARCHITECTURE.map((folder) => (
            <InfoRow
              key={folder.path}
              label={folder.path}
              value={folder.purpose}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
