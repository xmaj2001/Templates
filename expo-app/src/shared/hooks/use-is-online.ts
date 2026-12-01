import { NetworkStateType, useNetworkState } from "expo-network";

export type NetworkStatus = {
  /** Verdadeiro quando há ligação ativa e a internet não está marcada como inacessível. */
  isOnline: boolean;
  /** Verdadeiro enquanto o estado inicial da rede ainda não foi resolvido. */
  isUnknown: boolean;
  /** Ligação física/interface ativa (Wi-Fi, Celular, Ethernet, etc.). */
  isConnected: boolean;
  /** Se o sistema confirmou acesso real à internet (`undefined` enquanto desconhecido). */
  isInternetReachable: boolean | undefined;
  /** Tipo de rede reportado pelo sistema. */
  connectionType: NetworkStateType;
  /** Etiqueta legível para exibir na UI. */
  label: string;
};

const CONNECTION_LABELS: Record<NetworkStateType, string> = {
  [NetworkStateType.NONE]: "Sem ligação",
  [NetworkStateType.UNKNOWN]: "Ligação ativa",
  [NetworkStateType.CELLULAR]: "Dados móveis",
  [NetworkStateType.WIFI]: "Wi-Fi",
  [NetworkStateType.BLUETOOTH]: "Bluetooth",
  [NetworkStateType.ETHERNET]: "Ethernet",
  [NetworkStateType.WIMAX]: "WiMAX",
  [NetworkStateType.VPN]: "VPN",
  [NetworkStateType.OTHER]: "Outra rede",
};

/**
 * Fonte única de verdade para o estado completo da ligação de rede.
 * Nenhum componente deve importar `expo-network` diretamente.
 */
export function useNetworkStatus(): NetworkStatus {
  const state = useNetworkState();

  const isUnknown =
    state.isConnected === undefined && state.type === undefined;
  const connectionType = state.type ?? NetworkStateType.UNKNOWN;
  const isConnected = state.isConnected === true;

  // No arranque (estado desconhecido), tratamos como online para evitar falsos avisos.
  const isOnline = isUnknown
    ? true
    : isConnected && state.isInternetReachable !== false;

  const label = !isOnline
    ? "Offline"
    : isUnknown
      ? "A verificar..."
      : CONNECTION_LABELS[connectionType] ?? "Online";

  return {
    isOnline,
    isUnknown,
    isConnected,
    isInternetReachable: state.isInternetReachable,
    connectionType,
    label,
  };
}

/**
 * Devolve `true` apenas quando há ligação ativa e acesso à internet.
 */
export function useIsOnline(): boolean {
  return useNetworkStatus().isOnline;
}
