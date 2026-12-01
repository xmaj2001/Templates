import { Pressable, Text, View } from "react-native";

import { AppIcon, type AppIconName } from "@/shared/components/app-icon";

type FeatureCardProps = {
  title: string;
  description: string;
  badge?: string;
  icon: AppIconName;
  onPress?: () => void;
};

/**
 * Cartão modular reutilizável para apresentar módulos e capacidades do template.
 */
export function FeatureCard({
  title,
  description,
  badge,
  icon,
  onPress,
}: FeatureCardProps) {
  const content = (
    <View className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-dark-card">
      <View className="flex-row items-start justify-between gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
          <AppIcon name={icon} size={20} color="#2E7CF6" />
        </View>
        {badge && (
          <View className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-surface-dark-muted">
            <Text className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {badge}
            </Text>
          </View>
        )}
      </View>

      <Text className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
        {title}
      </Text>
      <Text className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {description}
      </Text>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable onPress={onPress} className="active:opacity-80">
      {content}
    </Pressable>
  );
}
