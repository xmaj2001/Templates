import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

import { AppIcon } from "@/shared/components/app-icon";
import { useAppUpdates } from "@/shared/updates";

/**
 * Prompt modal/flutuante apresentado automaticamente quando existe
 * uma atualização OTA disponível ou pronta a aplicar.
 */
export function UpdatePrompt() {
  const {
    showPrompt,
    isDownloading,
    isUpdatePending,
    updateMessage,
    downloadAndApplyUpdate,
    dismissPrompt,
  } = useAppUpdates();

  if (!showPrompt) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      className="px-4 pb-2"
    >
      <View className="rounded-2xl border border-brand-200 bg-white p-4 shadow-md dark:border-brand-800 dark:bg-surface-dark-card">
        <View className="flex-row items-start gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
            <AppIcon name="updates" size={18} color="#2E7CF6" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              {isUpdatePending
                ? "Atualização pronta a aplicar"
                : "Nova atualização disponível"}
            </Text>
            <Text className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {updateMessage ??
                "Uma melhoria foi publicada via OTA. Atualiza para aplicar as novidades."}
            </Text>
          </View>
        </View>

        <View className="mt-3 flex-row items-center justify-end gap-2">
          <Pressable
            onPress={dismissPrompt}
            disabled={isDownloading}
            className="rounded-xl px-3.5 py-2 active:opacity-70"
          >
            <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Mais tarde
            </Text>
          </Pressable>

          <Pressable
            onPress={() => void downloadAndApplyUpdate()}
            disabled={isDownloading}
            className="flex-row items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 active:opacity-85"
          >
            {isDownloading && <ActivityIndicator size="small" color="#FFFFFF" />}
            <Text className="text-xs font-semibold text-white">
              {isDownloading
                ? "A descarregar..."
                : isUpdatePending
                  ? "Reiniciar agora"
                  : "Atualizar agora"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
