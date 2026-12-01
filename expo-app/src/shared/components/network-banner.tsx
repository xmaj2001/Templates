import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";

import { AppIcon } from "@/shared/components/app-icon";
import { useIsOnline } from "@/shared/hooks/use-is-online";

/**
 * Banner não-bloqueante que avisa quando o dispositivo fica offline
 * e confirma brevemente quando a ligação regressa.
 */
export function NetworkBanner() {
  const isOnline = useIsOnline();
  const wasOfflineRef = useRef(false);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      setShowReconnected(false);
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      setShowReconnected(true);
      const timer = setTimeout(() => setShowReconnected(false), 2600);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (isOnline && !showReconnected) {
    return null;
  }

  const isOffline = !isOnline;

  return (
    <Animated.View
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(200)}
      className="px-4 pb-2 pt-1"
    >
      <View
        className={`flex-row items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
          isOffline
            ? "border-amber-300 bg-amber-50 dark:border-amber-700/70 dark:bg-amber-950/80"
            : "border-emerald-300 bg-emerald-50 dark:border-emerald-700/70 dark:bg-emerald-950/80"
        }`}
      >
        <View className="flex-1 flex-row items-center gap-2.5">
          <AppIcon
            name={isOffline ? "wifiOff" : "wifi"}
            size={16}
            color={isOffline ? "#D97706" : "#059669"}
          />
          <View className="flex-1">
            <Text
              className={`text-xs font-semibold ${
                isOffline
                  ? "text-amber-900 dark:text-amber-200"
                  : "text-emerald-900 dark:text-emerald-200"
              }`}
            >
              {isOffline
                ? "Sem ligação à internet"
                : "Ligação à internet restabelecida"}
            </Text>
            {isOffline && (
              <Text className="text-[11px] text-amber-700 dark:text-amber-300">
                Podes continuar a usar a app em modo offline.
              </Text>
            )}
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
