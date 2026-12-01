import { Globe, Layers, Search, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ModeToggle } from "@/components/mode-toggle";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildLocalePath, createPageMetadata, getSiteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    return {};
  }

  const dict = await getDictionary(lang);

  return createPageMetadata({
    lang,
    title: dict.metadata.home.title,
    description: dict.metadata.home.description,
    siteName: dict.metadata.siteName,
  });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    notFound();
  }

  const dict = await getDictionary(lang);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.metadata.siteName,
    description: dict.metadata.home.description,
    url: `${siteUrl}${buildLocalePath(lang)}`,
    inLanguage: lang,
  };

  const pillars = [
    {
      key: "i18n",
      icon: Globe,
      title: dict.home.pillars.i18n.title,
      description: dict.home.pillars.i18n.description,
    },
    {
      key: "providers",
      icon: Layers,
      title: dict.home.pillars.providers.title,
      description: dict.home.pillars.providers.description,
    },
    {
      key: "seo",
      icon: Search,
      title: dict.home.pillars.seo.title,
      description: dict.home.pillars.seo.description,
    },
    {
      key: "validation",
      icon: ShieldCheck,
      title: dict.home.pillars.validation.title,
      description: dict.home.pillars.validation.description,
    },
  ] as const;

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data serialized from trusted dictionary values
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <span className="text-sm font-semibold tracking-tight">
              {dict.metadata.siteName}
            </span>
            <div className="flex items-center gap-2">
              <PwaInstallButton dictionary={dict.pwa} />
              <LanguageSwitcher
                currentLocale={lang}
                dictionary={dict.language}
              />
              <ModeToggle dictionary={dict.theme} />
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-12 px-6 py-16">
          <section className="space-y-4">
            <p className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {dict.home.badge}
            </p>
            <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              {dict.home.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {dict.home.description}
            </p>
          </section>

          <section aria-labelledby="architecture-heading" className="space-y-6">
            <div className="space-y-1">
              <h2
                id="architecture-heading"
                className="text-xl font-semibold tracking-tight"
              >
                {dict.home.architectureTitle}
              </h2>
              <p className="text-sm text-muted-foreground">
                {dict.home.architectureDescription}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.key}
                    className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs"
                  >
                    <div className="mb-3 inline-flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold">{pillar.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
