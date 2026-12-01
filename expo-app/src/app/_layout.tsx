import "@/global.css";

import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppShell } from "@/shared/components/navigation/app-shell";
import { SplashOverlay } from "@/shared/components/splash-overlay";
import { UpdatesProvider } from "@/shared/updates";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <SafeAreaProvider>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <UpdatesProvider>
          {/* StatusBar acompanha o tema ativo da aplicação (claro/escuro) */}
          <StatusBar style={isDark ? "light" : "dark"} animated />
          <SplashOverlay />
          <AppShell />
        </UpdatesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
