import { Text, View } from "react-native";

type InfoRowProps = {
  label: string;
  value: string;
  mono?: boolean;
};

/**
 * Linha chave-valor limpa para apresentar diagnósticos técnicos e metadados.
 */
export function InfoRow({ label, value, mono = false }: InfoRowProps) {
  return (
    <View className="flex-row items-center justify-between gap-4 border-b border-slate-100 py-2.5 last:border-b-0 dark:border-slate-800/80">
      <Text className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </Text>
      <Text
        numberOfLines={1}
        className={`max-w-[60%] text-right text-xs font-semibold text-slate-900 dark:text-slate-100 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </Text>
    </View>
  );
}
