import { type AppIconName } from "@/shared/components/app-icon";

export type TemplateCapability = {
  id: string;
  title: string;
  description: string;
  badge: string;
  icon: AppIconName;
};

export type ArchitectureFolder = {
  path: string;
  purpose: string;
};
