type SplashOverlayProps = {
  ready?: boolean;
};

/**
 * Na web o arranque é imediato, pelo que não é necessário sobrepor um splash nativo.
 */
export function SplashOverlay(_props: SplashOverlayProps) {
  return null;
}
