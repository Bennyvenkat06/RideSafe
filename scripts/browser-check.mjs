import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3100";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  context.setDefaultTimeout(20000);
  const page = await context.newPage();
  await page.goto(base);
  await page.getByRole("link", { name: /Tyre puncture/ }).click();
  await page.getByRole("button", { name: "Use my location" }).click();
  await page
    .getByText("Location access is unavailable. Select an area below.")
    .waitFor();
  await page.getByLabel("Pilot area", { exact: true }).selectOption("KGRCET");
  await page.getByRole("button", { name: "Find mechanics" }).click();
  await page.getByRole("heading", { name: "Demo Pit Stop" }).waitFor();
  assert.ok(
    await page
      .getByRole("button", { name: "Unavailable", exact: true })
      .isDisabled(),
  );
  await page
    .getByRole("button", { name: "Request assistance" })
    .first()
    .click();
  await page.waitForURL("**/track");
  await page.getByText("Requested", { exact: true }).first().waitFor();
  await page.getByText(/Request · /).first().waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Request assistance" }).count(),
    0,
  );
  await page.reload();
  await page.getByText("Requested", { exact: true }).first().waitFor();
  const mech = await context.newPage();
  await mech.goto(base + "/mechanic");
  await mech.getByLabel("Estimated charge (₹)").fill("275");
  await mech.getByLabel("Arrival (minutes)").fill("18");
  await mech.getByRole("button", { name: "Submit quotation" }).click();
  await mech.getByText("₹275").waitFor();
  const refresh = async (p) => {
    await p.getByRole("button", { name: "Refresh", exact: true }).click();
  };
  await refresh(page);
  await page.getByRole("button", { name: "Approve quote" }).click();
  await page.getByText("Approved", { exact: true }).first().waitFor();
  await refresh(mech);
  for (const label of ["Mark en route", "Mark arrived", "Complete assistance"])
    await mech.getByRole("button", { name: label }).click();
  await mech.getByText("Completed", { exact: true }).first().waitFor();
  await refresh(page);
  await page.getByText("Completed", { exact: true }).first().waitFor();
  console.log(
    "Two-tab rider and mechanic workflow completed and verified after refresh.",
  );

  // Regression: inline cancel confirmation (keep + confirm), mechanic switcher hint, and two-tab demo reset
  await page.goto(base);
  await page.getByRole("link", { name: /Out of fuel/ }).click();
  await page.getByLabel("Pilot area", { exact: true }).selectOption("KGRCET");
  await page.getByRole("button", { name: "Find mechanics" }).click();
  await page.getByRole("button", { name: "Request assistance" }).first().click();
  await page.waitForURL("**/track");
  await page.getByText("Out of fuel").first().waitFor();
  await refresh(mech);
  await mech.getByRole("button", { name: /KGRCET · Demo Road Crew \(1\)/ }).click();
  await mech.getByText("Out of fuel").first().waitFor();
  await page.getByRole("button", { name: "Cancel request" }).click();
  await page.getByRole("button", { name: "Keep" }).click();
  await page.getByRole("button", { name: "Cancel request" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByText("Cancelled", { exact: true }).first().waitFor();

  await page.getByRole("button", { name: "Start a new demo" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByText("New demo session started.").waitFor();
  await page.getByText("No requests yet").waitFor();
  await mech.waitForFunction(
    () => document.querySelectorAll(".requestCard").length === 0,
  );
  await mech.getByText("No requests in this section.").first().waitFor();
  assert.equal(await mech.locator(".requestCard").count(), 0);
  await mech.close();
  console.log("Inline cancel, mechanic switcher hint and cross-tab demo reset passed.");

  // Regression: late GPS response must not overwrite manual area selection
  const gpsCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  await gpsCtx.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition(success) {
          setTimeout(
            () =>
              success({
                coords: { latitude: 17.33556, longitude: 78.2893 },
              }),
            400,
          );
        },
      },
    });
  });
  const gpsPage = await gpsCtx.newPage();
  await gpsPage.goto(base + "/assistance?category=puncture");
  await gpsPage.getByRole("button", { name: "Use my location" }).click();
  await gpsPage.getByLabel("Pilot area", { exact: true }).selectOption("Moinabad");
  await gpsPage.waitForTimeout(650);
  assert.equal(
    await gpsPage.getByLabel("Pilot area", { exact: true }).inputValue(),
    "Moinabad",
  );
  await gpsCtx.close();
  console.log("Late geolocation does not overwrite manual selection passed.");
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/assistance?category=fuel",
      "/track",
      "/mechanic",
      "/safety",
      "/nonexistent-route",
      ...(process.env.CHECK_PWA ? ["/about"] : []),
    ]) {
      await page.goto(base + path);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow at " + width,
      );
    }
  }
  console.log("Responsive routes passed at 360, 390, 768 and 1440 px.");
  await page.route("**/api/requests", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "unavailable" }),
    }),
  );
  await page.goto(base + "/track");
  await page
    .getByRole("alert")
    .filter({ hasText: "The service could not be reached" })
    .waitFor();
  await page.unroute("**/api/requests");
  await refresh(page);
  await page.getByText("No requests yet").waitFor();
  console.log("Service error and refresh recovery passed.");
  if (process.env.CHECK_PWA) {
    await page.goto(base);
    await page.getByRole("button", { name: "తెలుగు", exact: true }).click();
    await page.getByRole("link", { name: /టైరు పంక్చర్/ }).waitFor();
    await page.setViewportSize({width:360,height:850});
    for (const path of ["/","/assistance?category=puncture","/track","/mechanic","/safety"]) {
      await page.goto(base+path);
      await page.waitForFunction(()=>document.documentElement.lang==="te");
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Telugu overflow on "+path);
    }
    await page.goto(base);
    await page.reload();
    await page.getByRole("link", { name: /టైరు పంక్చర్/ }).waitFor();
    await page.goto(base + "/safety");
    await page.getByRole("link", { name: /112కు కాల్/ }).waitFor();
    await page.waitForFunction(
      async () => {
        await navigator.serviceWorker.ready;
        return Boolean(navigator.serviceWorker.controller);
      },
      { timeout: 10000 },
    );
    const cached = await page.evaluate(async () => {
      const cache = await caches.open("ridesafe-safety-v1");
      return (await cache.keys()).map((r) => new URL(r.url).pathname);
    });
    assert.deepEqual(cached, ["/offline.html"]);
    await context.setOffline(true);
    await page.goto(base + "/track");
    await page.getByRole("heading", { name: "You’re offline" }).waitFor();
    await context.setOffline(false);
    console.log(
      "Telugu selection, persistence, safety and offline navigation passed.",
    );
  }
} finally {
  await browser.close();
}
