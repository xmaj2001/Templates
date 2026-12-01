"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/get-dictionary";
import { usePwa } from "@/providers/pwa-provider";

interface PwaInstallButtonProps {
  dictionary: Dictionary["pwa"];
}

export function PwaInstallButton({ dictionary }: PwaInstallButtonProps) {
  const { isStandalone, isIOS, canInstall, promptInstall } = usePwa();

  if (isStandalone || (!canInstall && !isIOS)) {
    return null;
  }

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
      return;
    }

    if (isIOS) {
      toast.info(dictionary.iosInstallTitle, {
        description: dictionary.iosInstallDescription,
        duration: 6000,
      });
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleClick}>
      <Download className="size-4" aria-hidden="true" />
      <span>{dictionary.installButton}</span>
    </Button>
  );
}
