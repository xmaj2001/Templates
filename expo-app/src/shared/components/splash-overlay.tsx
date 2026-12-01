import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

type SplashOverlayProps = {
  /** Controla quando a app está pronta para fechar o splash (ex.: fontes e BD local). */
  ready?: boolean;
};

const EXIT_DURATION_MS = 380;

/**
 * Splash overlay simples e modular (fade + escala leve).
 * Substitui a animação padrão do template sem atrasar o arranque.
 */
export function SplashOverlay({ ready = true }: SplashOverlayProps) {
  const [visible, setVisible] = useState(true);
  const [nativeHidden, setNativeHidden] = useState(false);
  const hasAnimatedOut = useRef(false);

  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    if (!nativeHidden || !ready || hasAnimatedOut.current) {
      return;
    }

    hasAnimatedOut.current = true;
    const easing = Easing.out(Easing.cubic);

    scale.value = withTiming(1.08, { duration: EXIT_DURATION_MS, easing });
    opacity.value = withTiming(
      0,
      { duration: EXIT_DURATION_MS, easing },
      (finished) => {
        "worklet";
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      }
    );
  }, [nativeHidden, opacity, ready, scale]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={animatedStyle}
      onLayout={() => {
        if (nativeHidden) return;
        SplashScreen.hideAsync()
          .catch(() => undefined)
          .finally(() => setNativeHidden(true));
      }}
      className="absolute inset-0 z-50 items-center justify-center bg-brand-600"
    >
      <View className="h-24 w-24 items-center justify-center rounded-3xl bg-white/15">
        <Image
          source={require("@/assets/images/expo-logo.png")}
          contentFit="contain"
          style={{ width: 64, height: 60 }}
        />
      </View>
    </Animated.View>
  );
}
