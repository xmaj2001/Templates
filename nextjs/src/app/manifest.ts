import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Next.js Template",
    short_name: "NextTemplate",
    description:
      "Progressive Web App template built with Next.js, Tailwind CSS, shadcn/ui, TanStack Query, and Zod.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0e0e10",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
