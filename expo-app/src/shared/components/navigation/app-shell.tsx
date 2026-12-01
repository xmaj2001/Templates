import { TabSlot, Tabs } from "expo-router/ui";
import { View } from "react-native";

import { BottomBar } from "@/shared/components/navigation/bottom-bar";
import { MenuBar } from "@/shared/components/navigation/menu-bar";
import { NetworkBanner } from "@/shared/components/network-banner";
import { UpdatePrompt } from "@/shared/components/update-prompt";

/**
 * Shell principal da aplicação que coordena:
 * - MenuBar superior (respeitando StatusBar)
 * - Banner não-bloqueante de ligação offline/online
 * - Conteúdo da rota ativa (`TabSlot`)
 * - Prompt de atualização OTA
 * - BottomBar personalizada
 */
export function AppShell() {
  return (
    <Tabs className="flex-1 bg-surface-light dark:bg-surface-dark">
      <MenuBar />
      <NetworkBanner />
      <View className="flex-1">
        <TabSlot style={{ flex: 1 }} />
      </View>
      <UpdatePrompt />
      <BottomBar />
    </Tabs>
  );
}
