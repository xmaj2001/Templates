"use client";

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import type { Dictionary } from "@/i18n/get-dictionary";
import { NetworkProvider } from "./network-provider";
import { PwaProvider } from "./pwa-provider";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";

interface AppProvidersProps {
  children: ReactNode;
  networkDictionary: Dictionary["network"];
}

export function AppProviders({
  children,
  networkDictionary,
}: AppProvidersProps) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <NetworkProvider dictionary={networkDictionary}>
          <PwaProvider>
            {children}
            <Toaster richColors closeButton position="bottom-right" />
          </PwaProvider>
        </NetworkProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
