import * as Updates from "expo-updates";
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";

export type AppUpdateStatus =
  | "dev"
  | "idle"
  | "checking"
  | "available"
  | "downloading"
  | "ready"
  | "up-to-date"
  | "error";

export type UseAppUpdatesResult = {
  status: AppUpdateStatus;
  isDevOrDisabled: boolean;
  isChecking: boolean;
  isDownloading: boolean;
  isRestarting: boolean;
  isUpdateAvailable: boolean;
  isUpdatePending: boolean;
  downloadProgress: number | undefined;
  currentlyRunning: Updates.CurrentlyRunningInfo;
  availableUpdate: Updates.UpdateInfo | undefined;
  updateMessage: string | null;
  lastCheckedAt: Date | undefined;
  errorMessage: string | null;
  showPrompt: boolean;
  checkForUpdates: () => Promise<void>;
  downloadAndApplyUpdate: () => Promise<void>;
  applyPendingUpdate: () => Promise<void>;
  dismissPrompt: () => void;
};

const UpdatesContext = createContext<UseAppUpdatesResult | null>(null);

function extractUpdateMessage(update?: Updates.UpdateInfo): string | null {
  if (!update || update.type !== Updates.UpdateInfoType.NEW) {
    return null;
  }

  const manifest = update.manifest as unknown as
    | Record<string, unknown>
    | undefined;
  const extra = manifest?.extra as Record<string, unknown> | undefined;
  const expoClient = extra?.expoClient as Record<string, unknown> | undefined;
  const metadata = manifest?.metadata as Record<string, unknown> | undefined;

  return (
    (typeof extra?.message === "string" && extra.message) ||
    (typeof metadata?.message === "string" && metadata.message) ||
    (typeof expoClient?.version === "string" &&
      `Versão ${expoClient.version} disponível`) ||
    null
  );
}

/**
 * Provider único para `expo-updates`, evitando múltiplas verificações
 * duplicadas quando vários componentes consomem `useAppUpdates()`.
 */
export function UpdatesProvider({ children }: PropsWithChildren) {
  const {
    currentlyRunning,
    availableUpdate,
    isUpdateAvailable,
    isUpdatePending,
    isChecking,
    isDownloading,
    isRestarting,
    downloadProgress,
    checkError,
    downloadError,
    lastCheckForUpdateTimeSinceRestart,
  } = Updates.useUpdates();

  const isDevOrDisabled = __DEV__ || !Updates.isEnabled;

  const [manualChecking, setManualChecking] = useState(false);
  const [manualDownloading, setManualDownloading] = useState(false);
  const [checkedUpToDate, setCheckedUpToDate] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);
  const [dismissedUpdateId, setDismissedUpdateId] = useState<string | null>(
    null
  );

  const isBusyRef = useRef(false);
  const appStateRef = useRef<string | null | undefined>(AppState.currentState);

  const checkForUpdates = useCallback(async () => {
    if (isDevOrDisabled || isBusyRef.current) {
      return;
    }

    isBusyRef.current = true;
    setManualChecking(true);
    setManualError(null);
    setCheckedUpToDate(false);

    try {
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setCheckedUpToDate(true);
      }
    } catch (error) {
      setManualError(
        error instanceof Error
          ? error.message
          : "Não foi possível verificar atualizações."
      );
    } finally {
      setManualChecking(false);
      isBusyRef.current = false;
    }
  }, [isDevOrDisabled]);

  const applyPendingUpdate = useCallback(async () => {
    if (isDevOrDisabled) {
      return;
    }
    try {
      await Updates.reloadAsync();
    } catch (error) {
      setManualError(
        error instanceof Error
          ? error.message
          : "Não foi possível reiniciar a aplicação."
      );
    }
  }, [isDevOrDisabled]);

  const downloadAndApplyUpdate = useCallback(async () => {
    if (isDevOrDisabled || isBusyRef.current) {
      return;
    }

    if (isUpdatePending) {
      await applyPendingUpdate();
      return;
    }

    isBusyRef.current = true;
    setManualDownloading(true);
    setManualError(null);

    try {
      const fetchResult = await Updates.fetchUpdateAsync();
      if (fetchResult.isNew || !fetchResult.isRollBackToEmbedded) {
        await Updates.reloadAsync();
      }
    } catch (error) {
      setManualError(
        error instanceof Error
          ? error.message
          : "Falha ao descarregar a atualização."
      );
    } finally {
      setManualDownloading(false);
      isBusyRef.current = false;
    }
  }, [applyPendingUpdate, isDevOrDisabled, isUpdatePending]);

  useEffect(() => {
    if (isDevOrDisabled) {
      return;
    }

    void checkForUpdates();

    const subscription = AppState.addEventListener("change", (nextState) => {
      const cameFromBackground =
        appStateRef.current === "background" ||
        appStateRef.current === "inactive";
      appStateRef.current = nextState;

      if (cameFromBackground && nextState === "active") {
        void checkForUpdates();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [checkForUpdates, isDevOrDisabled]);

  const activeError =
    manualError ?? checkError?.message ?? downloadError?.message ?? null;

  const checking = isChecking || manualChecking;
  const downloading = isDownloading || manualDownloading;

  let status: AppUpdateStatus = "idle";
  if (isDevOrDisabled) {
    status = "dev";
  } else if (checking) {
    status = "checking";
  } else if (downloading) {
    status = "downloading";
  } else if (isUpdatePending) {
    status = "ready";
  } else if (isUpdateAvailable) {
    status = "available";
  } else if (activeError) {
    status = "error";
  } else if (checkedUpToDate || lastCheckForUpdateTimeSinceRestart) {
    status = "up-to-date";
  }

  const currentAvailableId =
    availableUpdate?.type === Updates.UpdateInfoType.NEW
      ? availableUpdate.updateId
      : "available";

  const showPrompt =
    !isDevOrDisabled &&
    (isUpdateAvailable || isUpdatePending) &&
    dismissedUpdateId !== currentAvailableId;

  const dismissPrompt = useCallback(() => {
    setDismissedUpdateId(currentAvailableId);
  }, [currentAvailableId]);

  const value = useMemo<UseAppUpdatesResult>(
    () => ({
      status,
      isDevOrDisabled,
      isChecking: checking,
      isDownloading: downloading,
      isRestarting,
      isUpdateAvailable,
      isUpdatePending,
      downloadProgress,
      currentlyRunning,
      availableUpdate,
      updateMessage: extractUpdateMessage(availableUpdate),
      lastCheckedAt: lastCheckForUpdateTimeSinceRestart,
      errorMessage: activeError,
      showPrompt,
      checkForUpdates,
      downloadAndApplyUpdate,
      applyPendingUpdate,
      dismissPrompt,
    }),
    [
      activeError,
      applyPendingUpdate,
      availableUpdate,
      checkForUpdates,
      checking,
      currentlyRunning,
      dismissPrompt,
      downloadAndApplyUpdate,
      downloadProgress,
      downloading,
      isDevOrDisabled,
      isRestarting,
      isUpdateAvailable,
      isUpdatePending,
      lastCheckForUpdateTimeSinceRestart,
      showPrompt,
      status,
    ]
  );

  return (
    <UpdatesContext.Provider value={value}>{children}</UpdatesContext.Provider>
  );
}

/**
 * Hook central para consultar e disparar atualizações OTA via `expo-updates`.
 */
export function useAppUpdates(): UseAppUpdatesResult {
  const context = useContext(UpdatesContext);
  if (!context) {
    throw new Error(
      "useAppUpdates deve ser utilizado dentro de <UpdatesProvider>."
    );
  }
  return context;
}
