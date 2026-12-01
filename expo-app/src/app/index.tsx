import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import {
  FeatureCard,
  type TemplateCapability,
} from "@/features/template-showcase";
import { AppIcon } from "@/shared/components/app-icon";
import { useIsOnline, useNetworkStatus } from "@/shared/hooks/use-is-online";
import { useAppUpdates } from "@/shared/updates";

const CAPABILITIES: TemplateCapability[] = [
  {
    id: "nativewind",
    title: "NativeWind v4 + Tokens",
    description:
      "Estilos utilitários com paleta centralizada no tailwind.config.js e suporte nativo a modo claro e escuro.",
    badge: "UI & Tema",
    icon: "bolt",
  },
  {
    id: "network",
    title: "Deteção de Rede",
    description:
      "Hook useIsOnline() com expo-network e NetworkBanner global não-bloqueante para fluxos offline-first.",
    badge: "Offline-First",
    icon: "wifi",
  },
  {
    id: "updates",
    title: "Updates OTA Modulares",
    description:
      "Hook useAppUpdates(), prompt automático e ecrã dedicado protegido em desenvolvimento (__DEV__).",
    badge: "expo-updates",
    icon: "updates",
  },
  {
    id: "navigation",
    title: "MenuBar & BottomBar",
    description:
      "Shell personalizada com expo-router/ui, respeito pela StatusBar e recortes SafeArea.",
    badge: "Navegação",
    icon: "layers",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const isOnline = useIsOnline();
  const network = useNetworkStatus();
  const { status: updateStatus, isDevOrDisabled } = useAppUpdates();

  return (
    <ScrollView
      className="flex-1 bg-surface-light dark:bg-surface-dark"
      contentContainerClassName="px-4 py-5 pb-8"
      showsVerticalScrollIndicator={false}
    >
      <View className="mx-auto w-full max-w-3xl gap-5">
        {/* Hero de apresentação */}
        <View className="overflow-hidden rounded-3xl bg-brand-600 p-6 shadow-sm dark:bg-brand-700">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2 rounded-full bg-white/15 px-3 py-1">
              <AppIcon name="shield" size={14} color="#FFFFFF" />
              <Text className="text-[11px] font-semibold text-white">
                Expo SDK 58 · Template Base
              </Text>
            </View>

            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <Image
                source={require("@/assets/images/expo-logo.png")}
                contentFit="contain"
                style={{ width: 26, height: 24 }}
              />
            </View>
          </View>

          <Text className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            Base sólida para apps mobile modernos
          </Text>
          <Text className="mt-2 text-sm leading-5 text-brand-100">
            Estrutura por features, NativeWind configurado, deteção de rede em
            tempo real, SplashOverlay modular e atualizações OTA prontas a usar.
          </Text>

          <View className="mt-5 flex-row flex-wrap gap-2.5">
            <Pressable
              onPress={() => router.navigate("/explore")}
              className="flex-row items-center gap-2 rounded-2xl bg-white px-4 py-2.5 active:opacity-85"
            >
              <Text className="text-xs font-bold text-brand-700">
                Explorar recursos
              </Text>
              <AppIcon name="chevronRight" size={14} color="#174AD4" />
            </Pressable>

            <Pressable
              onPress={() => router.navigate("/updates")}
              className="flex-row items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 active:opacity-80"
            >
              <AppIcon name="updates" size={15} color="#FFFFFF" />
              <Text className="text-xs font-semibold text-white">
                Testar Expo Updates
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Exemplo ao vivo de useIsOnline() */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 flex-row items-center gap-3">
              <View
                className={`h-11 w-11 items-center justify-center rounded-2xl ${
                  isOnline
                    ? "bg-emerald-50 dark:bg-emerald-950"
                    : "bg-amber-50 dark:bg-amber-950"
                }`}
              >
                <AppIcon
                  name={isOnline ? "wifi" : "wifiOff"}
                  size={20}
                  color={isOnline ? "#059669" : "#D97706"}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Estado da ligação (useIsOnline)
                </Text>
                <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isOnline
                    ? `Conectado via ${network.label}. Pronto para sincronizar.`
                    : "Modo offline ativo. Os dados locais continuam acessíveis."}
                </Text>
              </View>
            </View>

            <View
              className={`rounded-full px-3 py-1 ${
                isOnline
                  ? "bg-emerald-100 dark:bg-emerald-950"
                  : "bg-amber-100 dark:bg-amber-950"
              }`}
            >
              <Text
                className={`text-[11px] font-bold ${
                  isOnline
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-amber-700 dark:text-amber-300"
                }`}
              >
                {isOnline ? "ONLINE" : "OFFLINE"}
              </Text>
            </View>
          </View>
        </View>

        {/* Estado rápido de OTA Updates */}
        <Pressable
          onPress={() => router.navigate("/updates")}
          className="flex-row items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 active:opacity-80 dark:border-slate-800 dark:bg-surface-dark-card"
        >
          <View className="flex-row items-center gap-3">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
              <AppIcon name="updates" size={18} color="#2E7CF6" />
            </View>
            <View>
              <Text className="text-xs font-bold text-slate-900 dark:text-slate-50">
                Estado OTA (useAppUpdates)
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                {isDevOrDisabled
                  ? "Protegido em modo de desenvolvimento (__DEV__)"
                  : `Estado atual: ${updateStatus}`}
              </Text>
            </View>
          </View>
          <AppIcon name="chevronRight" size={15} color="#64748B" />
        </Pressable>

        {/* Grade de capacidades */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between px-1">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
              O que vem incluído
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              4 módulos base
            </Text>
          </View>

          <View className="gap-3">
            {CAPABILITIES.map((item) => (
              <FeatureCard
                key={item.id}
                title={item.title}
                description={item.description}
                badge={item.badge}
                icon={item.icon}
                onPress={
                  item.id === "updates"
                    ? () => router.navigate("/updates")
                    : () => router.navigate("/explore")
                }
              />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
