import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

import { InfoRow } from "@/features/template-showcase";
import { AppIcon } from "@/shared/components/app-icon";
import { useIsOnline } from "@/shared/hooks/use-is-online";
import { type AppUpdateStatus, useAppUpdates } from "@/shared/updates";

const STATUS_META: Record<
  AppUpdateStatus,
  { title: string; subtitle: string; badge: string; tone: "brand" | "emerald" | "amber" | "slate" }
> = {
  dev: {
    title: "Modo de desenvolvimento ativo",
    subtitle:
      "Em __DEV__ ou Expo Go o módulo expo-updates fica protegido. Testa numa development/preview build com EAS Update.",
    badge: "__DEV__",
    tone: "slate",
  },
  idle: {
    title: "Pronto para verificar",
    subtitle: "Podes verificar manualmente se existe uma nova publicação OTA.",
    badge: "Inativo",
    tone: "slate",
  },
  checking: {
    title: "A verificar atualizações...",
    subtitle: "A consultar o servidor de EAS Update para este runtime.",
    badge: "A verificar",
    tone: "brand",
  },
  available: {
    title: "Atualização disponível",
    subtitle: "Foi encontrada uma nova versão JS/assets pronta a descarregar.",
    badge: "Disponível",
    tone: "brand",
  },
  downloading: {
    title: "A descarregar atualização...",
    subtitle: "O bundle e os novos assets estão a ser transferidos.",
    badge: "Download",
    tone: "brand",
  },
  ready: {
    title: "Atualização pronta a aplicar",
    subtitle: "Reinicia a app para carregar o novo bundle descarregado.",
    badge: "Pronta",
    tone: "emerald",
  },
  "up-to-date": {
    title: "Aplicação atualizada",
    subtitle: "Já estás a correr a versão mais recente para este canal.",
    badge: "Atualizada",
    tone: "emerald",
  },
  error: {
    title: "Erro ao verificar atualização",
    subtitle: "Verifica a ligação ou a configuração do EAS Update.",
    badge: "Erro",
    tone: "amber",
  },
};

function getBadgeClasses(tone: "brand" | "emerald" | "amber" | "slate") {
  switch (tone) {
    case "brand":
      return {
        pill: "bg-brand-100 dark:bg-brand-950",
        text: "text-brand-700 dark:text-brand-300",
      };
    case "emerald":
      return {
        pill: "bg-emerald-100 dark:bg-emerald-950",
        text: "text-emerald-700 dark:text-emerald-300",
      };
    case "amber":
      return {
        pill: "bg-amber-100 dark:bg-amber-950",
        text: "text-amber-700 dark:text-amber-300",
      };
    default:
      return {
        pill: "bg-slate-100 dark:bg-surface-dark-muted",
        text: "text-slate-700 dark:text-slate-300",
      };
  }
}

export default function UpdatesScreen() {
  const isOnline = useIsOnline();
  const {
    status,
    isDevOrDisabled,
    isChecking,
    isDownloading,
    isUpdateAvailable,
    isUpdatePending,
    downloadProgress,
    currentlyRunning,
    updateMessage,
    lastCheckedAt,
    errorMessage,
    checkForUpdates,
    downloadAndApplyUpdate,
  } = useAppUpdates();

  const meta = STATUS_META[status];
  const badgeStyle = getBadgeClasses(meta.tone);
  const progressPercent =
    typeof downloadProgress === "number"
      ? Math.round(downloadProgress * 100)
      : null;

  return (
    <ScrollView
      className="flex-1 bg-surface-light dark:bg-surface-dark"
      contentContainerClassName="px-4 py-5 pb-8"
      showsVerticalScrollIndicator={false}
    >
      <View className="mx-auto w-full max-w-3xl gap-5">
        {/* Cartão de estado principal */}
        <View className="rounded-3xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-surface-dark-card">
          <View className="flex-row items-center justify-between gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950">
              <AppIcon name="updates" size={22} color="#2E7CF6" />
            </View>
            <View className={`rounded-full px-3 py-1 ${badgeStyle.pill}`}>
              <Text className={`text-xs font-bold ${badgeStyle.text}`}>
                {meta.badge}
              </Text>
            </View>
          </View>

          <Text className="mt-4 text-lg font-extrabold text-slate-900 dark:text-slate-50">
            {meta.title}
          </Text>
          <Text className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
            {errorMessage ?? updateMessage ?? meta.subtitle}
          </Text>

          {isDownloading && progressPercent !== null && (
            <View className="mt-4">
              <View className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-surface-dark-muted">
                <View
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-brand-600"
                />
              </View>
              <Text className="mt-1 text-right text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {progressPercent}%
              </Text>
            </View>
          )}

          {/* Ações */}
          <View className="mt-5 flex-row flex-wrap gap-2.5">
            <Pressable
              onPress={() => void checkForUpdates()}
              disabled={isDevOrDisabled || isChecking || isDownloading || !isOnline}
              className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl px-4 py-3 ${
                isDevOrDisabled || !isOnline
                  ? "bg-slate-100 dark:bg-surface-dark-muted"
                  : "bg-brand-600 active:opacity-85"
              }`}
            >
              {isChecking ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <AppIcon
                  name="refresh"
                  size={16}
                  color={isDevOrDisabled || !isOnline ? "#94A3B8" : "#FFFFFF"}
                />
              )}
              <Text
                className={`text-xs font-bold ${
                  isDevOrDisabled || !isOnline
                    ? "text-slate-400 dark:text-slate-500"
                    : "text-white"
                }`}
              >
                {isChecking ? "A verificar..." : "Verificar agora"}
              </Text>
            </Pressable>

            {(isUpdateAvailable || isUpdatePending) && (
              <Pressable
                onPress={() => void downloadAndApplyUpdate()}
                disabled={isDevOrDisabled || isDownloading}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 active:opacity-85"
              >
                {isDownloading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <AppIcon name="check" size={16} color="#FFFFFF" />
                )}
                <Text className="text-xs font-bold text-white">
                  {isUpdatePending
                    ? "Reiniciar app"
                    : "Descarregar e aplicar"}
                </Text>
              </Pressable>
            )}
          </View>

          {!isOnline && (
            <Text className="mt-3 text-[11px] font-medium text-amber-600 dark:text-amber-400">
              Sem ligação à internet: a verificação manual fica disponível
              quando voltares a ficar online.
            </Text>
          )}
        </View>

        {/* Informação do bundle em execução */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <Text className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            Bundle em execução
          </Text>

          <InfoRow
            label="Canal"
            value={currentlyRunning.channel ?? "local / sem canal"}
            mono
          />
          <InfoRow
            label="Runtime Version"
            value={currentlyRunning.runtimeVersion ?? "appVersion"}
            mono
          />
          <InfoRow
            label="Update ID"
            value={currentlyRunning.updateId ?? "embedded"}
            mono
          />
          <InfoRow
            label="Origem"
            value={
              currentlyRunning.isEmbeddedLaunch
                ? "Bundle embutido na build"
                : "Atualização OTA"
            }
          />
          <InfoRow
            label="Última verificação"
            value={
              lastCheckedAt
                ? lastCheckedAt.toLocaleTimeString()
                : "Ainda não verificada"
            }
          />
        </View>

        {/* Nota de utilização do hook */}
        <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
          <View className="flex-row items-center gap-2">
            <AppIcon name="info" size={16} color="#2E7CF6" />
            <Text className="text-xs font-bold text-slate-900 dark:text-slate-50">
              Como usar o hook nos teus ecrãs
            </Text>
          </View>
          <Text className="mt-2 font-mono text-[11px] leading-5 text-slate-600 dark:text-slate-300">
            {`import { useAppUpdates } from "@/shared/updates";\nconst { status, checkForUpdates, downloadAndApplyUpdate } = useAppUpdates();`}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
