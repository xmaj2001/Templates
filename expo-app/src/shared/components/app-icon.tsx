import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { type StyleProp, type ViewStyle } from "react-native";

export type AppIconName =
  | "home"
  | "explore"
  | "updates"
  | "wifi"
  | "wifiOff"
  | "sun"
  | "moon"
  | "menu"
  | "refresh"
  | "check"
  | "layers"
  | "bolt"
  | "shield"
  | "chevronRight"
  | "close"
  | "info";

type IconMapping = SymbolViewProps["name"];

const ICON_MAP: Record<AppIconName, IconMapping> = {
  home: { ios: "house.fill", android: "home", web: "home" },
  explore: { ios: "safari.fill", android: "explore", web: "explore" },
  updates: {
    ios: "arrow.down.circle.fill",
    android: "system_update",
    web: "system_update",
  },
  wifi: { ios: "wifi", android: "wifi", web: "wifi" },
  wifiOff: { ios: "wifi.slash", android: "wifi_off", web: "wifi_off" },
  sun: { ios: "sun.max.fill", android: "light_mode", web: "light_mode" },
  moon: { ios: "moon.fill", android: "dark_mode", web: "dark_mode" },
  menu: {
    ios: "line.3.horizontal",
    android: "menu",
    web: "menu",
  },
  refresh: {
    ios: "arrow.clockwise",
    android: "refresh",
    web: "refresh",
  },
  check: {
    ios: "checkmark.circle.fill",
    android: "check_circle",
    web: "check_circle",
  },
  layers: {
    ios: "square.stack.3d.up.fill",
    android: "layers",
    web: "layers",
  },
  bolt: { ios: "bolt.fill", android: "bolt", web: "bolt" },
  shield: { ios: "checkmark.shield.fill", android: "shield", web: "shield" },
  chevronRight: {
    ios: "chevron.right",
    android: "chevron_right",
    web: "chevron_right",
  },
  close: { ios: "xmark", android: "close", web: "close" },
  info: { ios: "info.circle.fill", android: "info", web: "info" },
};

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function AppIcon({
  name,
  size = 20,
  color = "#2E7CF6",
  style,
}: AppIconProps) {
  return (
    <SymbolView
      name={ICON_MAP[name]}
      size={size}
      tintColor={color}
      style={style}
    />
  );
}
