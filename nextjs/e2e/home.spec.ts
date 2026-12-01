import { expect, test } from "@playwright/test";

test.describe("Localized home and SEO routes", () => {
  test("redirects root path to a supported locale", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/(pt|en)$/);
    await expect(page.locator("h1")).toBeVisible();
  });

  test("renders Portuguese and English localized pages", async ({ page }) => {
    await page.goto("/pt");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.locator("h1")).toContainText("Arquitetura");

    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toContainText("Feature-based");
  });

  test("exposes robots.txt and sitemap.xml", async ({ request }) => {
    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.ok()).toBeTruthy();
    expect(await robotsResponse.text()).toContain("Sitemap:");

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.ok()).toBeTruthy();
    const sitemapXml = await sitemapResponse.text();
    expect(sitemapXml).toContain("/pt");
    expect(sitemapXml).toContain("/en");
  });

  test("serves PWA manifest, service worker, and offline fallback", async ({
    request,
  }) => {
    const manifestResponse = await request.get("/manifest.webmanifest");
    expect(manifestResponse.ok()).toBeTruthy();
    const manifest = await manifestResponse.json();
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.length).toBeGreaterThan(0);

    const swResponse = await request.get("/sw.js");
    expect(swResponse.ok()).toBeTruthy();
    expect(swResponse.headers()["cache-control"]).toContain("no-store");

    const offlineResponse = await request.get("/offline.html");
    expect(offlineResponse.ok()).toBeTruthy();
  });
});
