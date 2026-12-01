"use client";

import { onlineManager } from "@tanstack/react-query";
import { useOffline } from "next/offline";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import type { Dictionary } from "@/i18n/get-dictionary";

interface NetworkContextValue {
  isOnline: boolean;
}

const NetworkContext = createContext<NetworkContextValue>({
  isOnline: true,
});

interface NetworkProviderProps {
  children: ReactNode;
  dictionary: Dictionary["network"];
}

export function NetworkProvider({
  children,
  dictionary,
}: NetworkProviderProps) {
  const isNextOffline = useOffline();
  const [browserOnline, setBrowserOnline] = useState(true);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    setBrowserOnline(navigator.onLine);

    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const isOnline = browserOnline && !isNextOffline;

  useEffect(() => {
    onlineManager.setOnline(isOnline);

    if (!isOnline) {
      wasOfflineRef.current = true;
      toast.warning(dictionary.offlineTitle, {
        id: "network-status",
        description: dictionary.offlineDescription,
        duration: Number.POSITIVE_INFINITY,
      });
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      toast.success(dictionary.onlineTitle, {
        id: "network-status",
        description: dictionary.onlineDescription,
        duration: 4000,
      });
    }
  }, [isOnline, dictionary]);

  return (
    <NetworkContext.Provider value={{ isOnline }}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetworkStatus() {
  return useContext(NetworkContext);
}
