import { test, expect } from "./helpers/fixtures";
import type { Locator, Page } from "@playwright/test";
import { SIDE_PROJECTS } from "../src/data/side-projects";

const total = SIDE_PROJECTS.length;

const playStates = (locator: Locator) =>
  locator.evaluate((el) => el.getAnimations().map((a) => a.playState));
const transformOf = (locator: Locator) =>
  locator.evaluate((el) => getComputedStyle(el).transform);

test("hero mascot is preloaded with the same hashed asset the image uses", async ({
  page,
}) => {
  await page.goto("/");
  const preload = page.locator('link[rel="preload"][as="image"]');
  await expect(preload).toHaveCount(1);
  const mascot = page.getByTestId("hero-mascot");
  await expect(mascot).toBeVisible();
  const current = await mascot.evaluate((img: HTMLImageElement) =>
    new URL(img.currentSrc).pathname,
  );
  expect(await preload.getAttribute("imagesrcset")).toContain(current);
  expect(await preload.getAttribute("imagesizes")).toBe(await mascot.getAttribute("sizes"));
});

test.describe("hero motion", () => {
  test("mascot and ticker animate, pause and resume from one bilingual control", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const mascot = page.getByTestId("hero-mascot");
    const ticker = page.getByTestId("marquee-track");
    await expect.poll(() => playStates(mascot)).toEqual(["running"]);
    await expect.poll(() => playStates(ticker)).toEqual(["running"]);

    await page.getByRole("button", { name: "Pause animation", exact: true }).click();
    await expect.poll(() => playStates(mascot)).toEqual(["paused"]);
    await expect.poll(() => playStates(ticker)).toEqual(["paused"]);
    const frozen = await transformOf(mascot);
    // Two animation frames later the paused mascot has not moved.
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
    expect(await transformOf(mascot)).toBe(frozen);

    await page.getByRole("button", { name: "TH", exact: true }).click();
    const play = page.getByRole("button", { name: "เล่นภาพเคลื่อนไหว", exact: true });
    await expect(play).toBeVisible();
    await play.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "หยุดภาพเคลื่อนไหว", exact: true }),
    ).toBeVisible();
    await expect.poll(() => playStates(mascot)).toEqual(["running"]);
    await expect.poll(() => playStates(ticker)).toEqual(["running"]);
  });

  test("reduced motion stops all continuous motion and hides the pause control", async ({
    page,
  }) => {
    // playwright.config.ts already emulates reduced motion; make it explicit here.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByTestId("hero-mascot")).toBeVisible();
    expect(await playStates(page.getByTestId("hero-mascot"))).toEqual([]);
    expect(await playStates(page.getByTestId("marquee-track"))).toEqual([]);
    await expect(page.getByRole("button", { name: /animation/i })).toHaveCount(0);
    // Duplicate ticker copies used for the seamless loop are removed.
    await expect(page.locator(".marquee-copy").first()).toBeHidden();
    await expect(page.getByRole("list", { name: "Focus areas" })).toBeVisible();
  });
});

test.describe("ticker pause control", () => {
  test.use({ reducedMotion: "no-preference" });

  test("lives in the ticker, not the hero, with a clear target and focus ring in both themes", async ({
    page,
  }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/");
      await expect(page.getByTestId("hero-mascot")).toBeVisible();
      await expect(page.locator("#top").getByRole("button")).toHaveCount(0);

      const strip = page.locator("#top + div");
      await expect(strip.getByTestId("marquee-track")).toBeAttached();
      const pause = strip.getByRole("button", { name: "Pause animation", exact: true });
      await expect(pause).toBeVisible();
      const box = (await pause.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      // The hit area must not make the strip taller than its text and padding.
      expect((await strip.boundingBox())!.height).toBeLessThan(60);

      await page.locator("#top a[download]").focus();
      await page.keyboard.press("Tab");
      await expect(pause).toBeFocused();
      // The strip is cyan in both themes, so ink, mark and ring are the fixed accent ink.
      await expect(strip, theme).toHaveCSS("background-color", "rgb(114, 215, 211)");
      await expect(pause, theme).toHaveCSS("color", "rgb(2, 6, 16)");
      await expect(pause, theme).toHaveCSS("outline-color", "rgb(2, 6, 16)");
      await expect(pause, theme).toHaveCSS("outline-style", "solid");
      await page.keyboard.press("Enter");
      const play = strip.getByRole("button", { name: "Play animation", exact: true });
      await expect(play).toBeFocused();
      await expect
        .poll(() => playStates(page.getByTestId("hero-mascot")))
        .toEqual(["paused"]);
    }
  });
});

test.describe("01 expertise cards", () => {
  test("each card lists exactly its toolkit in both languages", async ({ page }) => {
    const toolkits = [
      [
        "JavaScript / TypeScript",
        "React / Next.js / Nuxt / Taro",
        "React Native / Flutter / Tauri",
        "Node.js / Express / NestJS",
        "Go (Gin / Fiber)",
        "Python",
        "Rust",
      ],
      [
        "Software Architecture",
        "Redis / Message Queues (MQ)",
        "Docker / Kubernetes",
        "Helm / Kustomize",
        "Argo CD",
        "Terraform / Ansible (IaC)",
        "Git / CI/CD",
        "Grafana Stack",
        "AWS / GCP / Huawei Cloud",
      ],
      ["LangChain ecosystem", "AI Agents", "LiteLLM", "Langfuse"],
    ];
    await page.goto("/");
    for (const [locale, heading] of [["EN", "Toolkit"], ["TH", "เครื่องมือ"]]) {
      await page.getByRole("button", { name: locale, exact: true }).click();
      for (const [index, toolkit] of toolkits.entries()) {
        await page.locator("#about").getByRole("tab").nth(index).click();
        const panel = page.getByRole("tabpanel");
        const block = panel
          .locator("div")
          .filter({ has: page.getByRole("heading", { name: heading, exact: true }) })
          .last();
        await expect(block.getByRole("listitem")).toHaveText(toolkit);
        await expect(panel).not.toContainText("Solidity");
      }
    }
  });

  test("selecting a card updates the detail panel, with mouse and keyboard", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: "Areas of expertise" });
    const fullStack = tabs.getByRole("tab", { name: /Full-stack development/ });
    const architecture = tabs.getByRole("tab", { name: /Software architecture/ });
    const ai = tabs.getByRole("tab", { name: /AI & automation/ });
    const panel = page.getByRole("tabpanel");

    await expect(fullStack).toHaveAttribute("aria-selected", "true");
    await expect(panel).toHaveCount(1);
    await expect(panel).toContainText("Full-stack development");
    await expect(panel).toContainText("React Native / Flutter / Tauri");

    await architecture.click();
    await expect(architecture).toHaveAttribute("aria-selected", "true");
    await expect(fullStack).toHaveAttribute("aria-selected", "false");
    await expect(panel).toContainText("domain-driven design");
    await expect(panel).toContainText("Docker / Kubernetes");
    await expect(panel).not.toContainText("React Native / Flutter / Tauri");

    // Cards stack on desktop (vertical tabs) and sit in a row on mobile.
    const nextKey = testInfo.project.name === "mobile" ? "ArrowRight" : "ArrowDown";
    await architecture.focus();
    await page.keyboard.press(nextKey);
    await expect(ai).toBeFocused();
    await expect(ai).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("Langfuse");

    await page.getByRole("button", { name: "TH", exact: true }).click();
    await expect(page.getByRole("tablist", { name: "ด้านความเชี่ยวชาญ" })).toBeVisible();
    await expect(page.getByRole("tabpanel")).toContainText("AI และระบบอัตโนมัติ");
  });

  test.describe("with motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("the selection indicator moves to the new card and the panel fades in", async ({
      page,
    }) => {
      await page.goto("/");
      const tabs = page.getByRole("tablist", { name: "Areas of expertise" });
      const fullStack = tabs.getByRole("tab", { name: /Full-stack development/ });
      const architecture = tabs.getByRole("tab", { name: /Software architecture/ });
      const indicator = page.getByTestId("expertise-indicator");
      await expect(indicator).toHaveCount(1);
      await expect(fullStack.getByTestId("expertise-indicator")).toHaveCount(1);

      await architecture.click();
      await expect(architecture).toHaveAttribute("aria-selected", "true");
      await expect(indicator).toHaveCount(1);
      await expect(architecture.getByTestId("expertise-indicator")).toHaveCount(1);
      const panel = page.getByRole("tabpanel");
      await expect(panel).toContainText("domain-driven design");
      await expect.poll(() => panel.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      await expect
        .poll(() => panel.evaluate((el) => getComputedStyle(el).transform))
        .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    });
  });

  test("reduced motion swaps the panel instantly", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /AI & automation/ }).click();
    const panel = page.getByRole("tabpanel");
    await expect(panel).toContainText("Langfuse");
    expect(await panel.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    // Only the 0.01ms reduced-motion colour transitions may exist, and they end at once.
    await expect
      .poll(() =>
        page.evaluate(
          () => document.getAnimations().filter((a) => a.playState === "running").length,
        ),
      )
      .toBe(0);
  });
});

async function trackScroll(page: Page) {
  return page.locator("#project-track").evaluate((el) => el.scrollLeft);
}

// Scroll offsets the carousel rests on: each slide's start, clamped to the end.
async function carouselStops(page: Page) {
  return page.locator("#project-track").evaluate((el) => {
    const max = el.scrollWidth - el.clientWidth;
    const stops: number[] = [];
    for (const slide of el.children) {
      const left = Math.round(Math.min((slide as HTMLElement).offsetLeft, max));
      if (stops.length === 0 || left - stops[stops.length - 1] > 1) stops.push(left);
    }
    return stops;
  });
}

async function expectTrackAt(page: Page, left: number) {
  await expect
    .poll(async () => Math.abs((await trackScroll(page)) - left))
    .toBeLessThanOrEqual(1);
}

test.describe("03 selected projects", () => {
  test("carousel arrows step one card at a time and wrap at both ends", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    const carousel = page.getByRole("region", { name: "Project slides" });
    await expect(carousel).toHaveAttribute("aria-roledescription", "carousel");
    await expect(carousel.getByRole("group")).toHaveCount(total);
    await expect(carousel.getByRole("group").first()).toHaveAttribute(
      "aria-label",
      `1 of ${total}`,
    );
    const prev = page.getByRole("button", { name: "Previous projects" });
    const next = page.getByRole("button", { name: "Next projects" });
    await expect(prev).toBeEnabled();
    await expect(next).toBeEnabled();

    const stops = await carouselStops(page);
    expect(stops.length).toBeGreaterThan(1);
    expect(stops[0]).toBe(0);
    // Each press moves to the next card's start; past the last it wraps to the first.
    const status = page.getByTestId("carousel-status");
    await expect(status).toHaveText(`Slide 1 of ${total}`);
    for (const target of [...stops.slice(1), 0]) {
      await next.click();
      await expectTrackAt(page, target);
    }
    await expect(next).toBeFocused();
    await expect(status).toHaveText(`Slide 1 of ${total}`);

    await prev.focus();
    await page.keyboard.press("Enter");
    await expectTrackAt(page, stops[stops.length - 1]);
    await expect(prev).toBeFocused();
    // The status names the first card in view: one per phone view, two and a bit on desktop.
    const lastStart = testInfo.project.name === "mobile" ? total : total - 1;
    await expect(status).toHaveText(`Slide ${lastStart} of ${total}`);
    await page.keyboard.press("Enter");
    await expectTrackAt(page, stops[stops.length - 2]);

    await page.getByRole("button", { name: "TH", exact: true }).click();
    await expect(page.getByRole("button", { name: "โปรเจกต์ถัดไป" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "โปรเจกต์ก่อนหน้า" })).toBeEnabled();
    await expect(status).toHaveText(new RegExp(`^สไลด์ \\d จาก ${total}$`));
  });

  test("mobile shows one card per view and swipes between cards", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "desktop",
      "Checks the one-card-per-view phone layout; desktop shows several cards.",
    );
    await page.goto("/");
    const track = page.locator("#project-track");
    const cards = page.locator(".project-card");
    await expect(cards).toHaveCount(total);
    const view = await track.boundingBox();
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(Math.abs(first!.width - view!.width)).toBeLessThanOrEqual(1);
    // The second card sits beside the first, outside the view, not below it.
    expect(Math.abs(second!.y - first!.y)).toBeLessThanOrEqual(1);
    expect(second!.x).toBeGreaterThanOrEqual(view!.x + view!.width);
    // Manual scrolling still works and snaps to a card.
    await track.evaluate((el) => el.scrollBy({ left: el.clientWidth * 0.8 }));
    const stops = await carouselStops(page);
    await expectTrackAt(page, stops[1]);
  });

  test("no autoplay and no slide pause control under reduced motion", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: "Next projects" })).toBeVisible();
    await expect(page.getByRole("button", { name: /project slides/ })).toHaveCount(0);
    await expect(page.getByTestId("carousel-status")).toHaveAttribute("aria-live", "polite");
    await page.clock.runFor(12_000);
    expect(await trackScroll(page)).toBe(0);
  });
});

test.describe("03 carousel dots", () => {
  const dotsOf = (page: Page, name = "Choose a project slide") =>
    page.getByRole("group", { name }).getByRole("button");

  test("one dot per stop; clicking moves the carousel and marks the active dot", async ({
    page,
  }) => {
    await page.goto("/");
    const stops = await carouselStops(page);
    const dots = dotsOf(page);
    await expect(dots).toHaveCount(stops.length);
    await expect(dots.first()).toHaveAttribute("aria-current", "true");

    const last = stops.length - 1;
    await dots.nth(last).click();
    await expectTrackAt(page, stops[last]);
    await expect(dots.nth(last)).toHaveAttribute("aria-current", "true");
    await expect(dots.first()).not.toHaveAttribute("aria-current");
    // Arrows carry on from the stop the dot chose, and the dots follow them.
    await page.getByRole("button", { name: "Next projects" }).click();
    await expectTrackAt(page, 0);
    await expect(dots.first()).toHaveAttribute("aria-current", "true");

    await page.getByRole("button", { name: "TH", exact: true }).click();
    const thai = dotsOf(page, "เลือกสไลด์โปรเจกต์");
    await expect(thai).toHaveCount(stops.length);
    await expect(thai.first()).toHaveAccessibleName(`ไปที่สไลด์ 1 จาก ${total}`);
  });

  test("the first dot lines up with the cards' left edge", async ({ page }) => {
    await page.goto("/");
    const track = (await page.locator("#project-track").boundingBox())!;
    const mark = (await dotsOf(page).first().locator("span").boundingBox())!;
    expect(Math.abs(mark.x - track.x)).toBeLessThanOrEqual(1);
  });

  test("controls sit below the cards, are easy to hit and stand out in both themes", async ({
    page,
  }) => {
    for (const theme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: theme as "light" | "dark" });
      await page.goto("/");
      const track = (await page.locator("#project-track").boundingBox())!;
      for (const dot of await dotsOf(page).all()) {
        const box = (await dot.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(24);
        expect(box.height).toBeGreaterThanOrEqual(24);
        expect(box.y).toBeGreaterThanOrEqual(track.y + track.height);
        // WCAG 1.4.11: at least 3:1 against the section background.
        const ratio = await dot.evaluate((el) => {
          const luminance = (color: string) => {
            const [r, g, b] = color.match(/[\d.]+/g)!.map((n) => {
              const c = Number(n) / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const background = (node: Element) =>
            luminance(getComputedStyle(node).backgroundColor);
          const [a, b] = [background(el.firstElementChild!), background(el.closest("section")!)];
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        });
        expect(ratio, theme).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test("dots are hidden when every card already fits", async ({ page }) => {
    await page.goto("/");
    await expect(dotsOf(page).first()).toBeVisible();
    await page.addStyleTag({
      content:
        "#project-track > * { width: 10% !important; min-width: 0; overflow: hidden; }",
    });
    // The track re-measures when it resizes.
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.width - 10, height: size.height });
    await expect(dotsOf(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Next projects" })).toHaveCount(0);
  });

  test.describe("with motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("keyboard focus on a dot holds autoplay", async ({ page }) => {
      await page.clock.install();
      await page.goto("/");
      await page.locator("#projects").scrollIntoViewIfNeeded();
      const status = page.getByTestId("carousel-status");
      const dots = dotsOf(page);
      await expect(status).toHaveAttribute("aria-live", "off");
      await dots.first().focus();
      await page.keyboard.press("Tab");
      await expect(dots.nth(1)).toBeFocused();
      await expect(status).toHaveAttribute("aria-live", "polite");
      await page.clock.runFor(8_000);
      expect(await trackScroll(page)).toBe(0);
      await dots.nth(1).blur();
      await expect(status).toHaveAttribute("aria-live", "off");
    });
  });
});

test.describe("mobile hero", () => {
  test.skip(
    ({ isMobile }) => !isMobile,
    "Sets phone viewports; the mobile project covers the layout below lg.",
  );

  for (const locale of ["en", "th"] as const) {
    test(`stacks title, mascot, text, CTAs and badge in the first view in ${locale}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript((l) => localStorage.setItem("profile-language", l), locale);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/");
      const hero = page.locator("#top");
      const work = hero.locator('a[href="#projects"]');
      const cv = hero.locator("a[download]");
      for (const item of [work, cv]) await expect(item).toBeInViewport({ ratio: 1 });
      const badge = hero.getByText("Dragon e-tech");
      await expect(badge).toBeInViewport({ ratio: 1 });
      const top = async (locator: Locator) => (await locator.boundingBox())!.y;
      const order = [
        await top(hero.getByRole("heading", { level: 1 })),
        await top(page.getByTestId("hero-mascot")),
        await top(hero.getByText("Teerawut Saesim")),
        await top(work),
        await top(badge),
      ];
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(Math.abs((await top(work)) - (await top(cv)))).toBeLessThanOrEqual(1);
      await expect(hero.getByText(/^(Ideas|แนวคิด) \//)).toBeHidden();
    });

    test(`nothing overflows a 320px phone in ${locale}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript((l) => localStorage.setItem("profile-language", l), locale);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      // Mobile emulation widens the layout viewport to fit overflow, so compare with the
      // requested width rather than innerWidth. Poll past the expertise panel's slide-in.
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(320);
      const outside = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#top h1, #top p, #top a, #top + div button, #contact h2, #contact a, #contact button, #projects button[aria-controls]",
          ),
        ]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.left < 0 || box.right > 320 || el.scrollWidth > el.clientWidth + 1);
          })
          .map((el) => el.textContent),
      );
      expect(outside).toEqual([]);
    });

    test(`dots, pause and arrows share one row at 320px in ${locale}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript((l) => localStorage.setItem("profile-language", l), locale);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const controls = page.locator("#projects button[aria-controls]");
      await expect(controls).toHaveCount(total + 3);
      // Read every box in one frame; the scroll reveal may still be moving the row.
      const rows = await controls.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
      expect(Math.max(...rows) - Math.min(...rows)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe("06 contact", () => {
  test("shows a large email link and a decorative, lazy mascot on desktop only", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact.getByRole("link", { name: "ribbinpo@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:ribbinpo@gmail.com",
    );
    const mascot = page.getByTestId("contact-mascot");
    await expect(mascot).toHaveAttribute("alt", "");
    await expect(mascot).toHaveAttribute("loading", "lazy");
    await expect(mascot).toHaveAttribute("width", "896");
    await expect(mascot).toHaveAttribute("height", "1200");
    await contact.scrollIntoViewIfNeeded();
    if (testInfo.project.name === "desktop") await expect(mascot).toBeVisible();
    else await expect(mascot).toBeHidden();
  });
});

test.describe("03 carousel autoplay", () => {
  test.use({ reducedMotion: "no-preference" });

  test("advances every 4 seconds, wraps, and stops with the pause control", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const track = page.locator("#project-track");
    const status = page.getByTestId("carousel-status");
    const pause = page.getByRole("button", { name: "Pause project slides" });
    await expect(pause).toBeVisible();
    await expect(status).toHaveAttribute("aria-live", "off");
    const stops = await carouselStops(page);

    for (const target of [...stops.slice(1), 0]) {
      await page.clock.runFor(4_100);
      await expectTrackAt(page, target);
    }

    await pause.click();
    const play = page.getByRole("button", { name: "Play project slides" });
    await expect(play).toBeVisible();
    await expect(status).toHaveAttribute("aria-live", "polite");
    await page.clock.runFor(12_000);
    expect(await trackScroll(page)).toBe(0);

    await page.getByRole("button", { name: "TH", exact: true }).click();
    // Longer Thai copy above pushes the carousel down; bring it back into view.
    await track.scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "เล่นสไลด์โปรเจกต์" }).click();
    await expect(page.getByRole("button", { name: "หยุดสไลด์โปรเจกต์" })).toBeVisible();
    await page.clock.runFor(4_100);
    await expectTrackAt(page, stops[1]);
  });

  test("waits while hovered, while focus is inside, and when page motion is paused", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const track = page.locator("#project-track");
    const status = page.getByTestId("carousel-status");
    await expect(page.getByRole("button", { name: "Pause project slides" })).toBeVisible();

    await track.hover();
    await expect(status).toHaveAttribute("aria-live", "polite");
    await page.clock.runFor(8_000);
    expect(await trackScroll(page)).toBe(0);
    await page.mouse.move(0, 0);
    await expect(status).toHaveAttribute("aria-live", "off");

    // Keyboard focus on an arrow holds it (reached with Tab from Previous).
    await page.getByRole("button", { name: "Previous projects" }).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Next projects" })).toBeFocused();
    await expect(status).toHaveAttribute("aria-live", "polite");
    await page.clock.runFor(8_000);
    expect(await trackScroll(page)).toBe(0);
    await page.getByRole("button", { name: "Next projects" }).blur();
    await expect(status).toHaveAttribute("aria-live", "off");

    // The ticker's page-level pause control also stops the carousel.
    await page.getByRole("button", { name: "Pause animation", exact: true }).click();
    await expect(page.getByRole("button", { name: "Play project slides" })).toBeAttached();
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await page.clock.runFor(8_000);
    expect(await trackScroll(page)).toBe(0);
  });
});

test.describe("03 carousel autoplay after manual moves", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a mouse click on an arrow steps once and autoplay carries on", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const status = page.getByTestId("carousel-status");
    const stops = await carouselStops(page);
    const next = page.getByRole("button", { name: "Next projects" });
    // Click once the header has finished revealing. A click on a still-moving target
    // makes Playwright re-scroll the page, which would move the carousel offscreen.
    await expect
      .poll(() =>
        next.evaluate((el) => getComputedStyle(el.closest("[data-reveal]")!).transform),
      )
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    await next.click();
    await expectTrackAt(page, stops[1]);
    // Focus stays on the clicked arrow, but a pointer click does not hold the carousel.
    await expect(page.getByRole("button", { name: "Pause project slides" })).toBeVisible();
    await expect(status).toHaveAttribute("aria-live", "off");
    await page.clock.runFor(4_100);
    await expectTrackAt(page, stops.length > 2 ? stops[2] : 0);
  });
});

test.describe("full-page sections and navigation", () => {
  const ids = ["top", "about", "experience", "projects", "recognition", "education", "contact"];

  test("sections fill the view, Education stays compact, Contact shares it with the footer, and none clips", async ({
    page,
  }) => {
    await page.goto("/");
    const header = await page.locator("header").evaluate((el) => el.offsetHeight);
    const available = page.viewportSize()!.height - header;
    const heights: Record<string, number> = {};
    for (const id of ids) {
      const box = await page.locator(`#${id}`).evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        overflow: el.scrollHeight - el.clientHeight,
      }));
      heights[id] = box.height;
      expect(box.overflow, id).toBeLessThanOrEqual(1);
    }
    // The 1px header border may overlap the section; `available` allows for it.
    for (const id of ids.filter((id) => id !== "education" && id !== "contact"))
      expect(heights[id], id).toBeGreaterThanOrEqual(available);
    // Education is a band sized by its content, not a full screen.
    expect(heights.education).toBeLessThan(available * 0.6);
    // The closing section and the footer fill the view together.
    const footer = await page
      .getByRole("contentinfo")
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(heights.contact + footer).toBeGreaterThanOrEqual(available);
  });

  test("Contact and the footer fit one 1440x900 view; Education is about 300px", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile",
      "Sets a 1440x900 desktop viewport; the desktop project covers it.",
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const locale of ["EN", "TH"]) {
      await page.goto("/");
      await page.getByRole("button", { name: locale, exact: true }).click();
      const height = (selector: string) =>
        page.locator(selector).evaluate((el) => el.getBoundingClientRect().height);
      const header = await height("header");
      const total = (await height("#contact")) + (await height("footer"));
      expect(Math.abs(total - (900 - header)), locale).toBeLessThanOrEqual(2);
      const education = await height("#education");
      expect(education, locale).toBeGreaterThan(240);
      expect(education, locale).toBeLessThan(340);
    }
  });

  test("Contact and the footer fit one 768x1024 tablet view", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile",
      "Sets a 768px tablet viewport; the desktop project covers it.",
    );
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    for (const locale of ["EN", "TH"]) {
      await page.getByRole("button", { name: locale, exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", locale.toLowerCase());
      const [header, contact, footer] = await Promise.all(
        ["header", "#contact", "footer"].map((selector) =>
          page.locator(selector).evaluate((el) => el.getBoundingClientRect().height),
        ),
      );
      expect(Math.abs(contact + footer - (1024 - header)), locale).toBeLessThanOrEqual(2);
    }
  });

  test("section labels count up without gaps in both languages", async ({ page }) => {
    await page.goto("/");
    for (const locale of ["EN", "TH"]) {
      await page.getByRole("button", { name: locale, exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", locale.toLowerCase());
      await expect(page.locator("main .section-label")).toHaveText([
        /^01 \/\/ /,
        /^02 \/\/ /,
        /^03 \/\/ /,
        /^04 \/\/ /,
        /^05 \/\/ /,
        /^06 \/\/ /,
      ]);
    }
  });

  test("reduced motion keeps in-page navigation instant", async ({ page }) => {
    await page.goto("/");
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe("auto");
  });
});

test.describe("smooth navigation", () => {
  test.use({ reducedMotion: "no-preference" });

  const sectionTop = (page: Page, id: string) =>
    page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const headerHeight = (page: Page) =>
    page.locator("header").evaluate((el) => el.getBoundingClientRect().height);

  test("desktop nav links scroll smoothly and land under the header", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile",
      "The inline nav only renders at lg; the mobile project covers the sheet menu.",
    );
    await page.goto("/");
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe("smooth");
    const header = await headerHeight(page);
    const nav = page.getByRole("navigation", { name: "Navigation" });
    await nav.getByRole("link", { name: "Projects", exact: true }).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect.poll(() => sectionTop(page, "projects")).toBeGreaterThanOrEqual(header - 2);
    await expect.poll(() => sectionTop(page, "projects")).toBeLessThanOrEqual(header);
    await expect(nav.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("mobile menu closes, then scrolls smoothly to the section and focuses it", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "desktop",
      "The sheet menu only renders below lg; the desktop project covers inline links.",
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation" }).click();
    const menu = page.getByRole("dialog");
    await menu.getByRole("link", { name: "Recognition", exact: true }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#recognition$/);
    const header = await headerHeight(page);
    await expect.poll(() => sectionTop(page, "recognition")).toBeGreaterThanOrEqual(header - 2);
    await expect.poll(() => sectionTop(page, "recognition")).toBeLessThanOrEqual(header);
    await expect(page.locator("#recognition")).toBeFocused();
  });
});

test.describe("scroll reveals", () => {
  test("reduced motion renders every section without reveal styles", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".experience-row")).toHaveCount(3);
    await expect(page.locator("[data-reveal]")).toHaveCount(0);
    expect(
      await page.locator(".achievement-row").last().evaluate((el) => getComputedStyle(el).opacity),
    ).toBe("1");
  });

  test.describe("with motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("content fades in when reached, including after a direct anchor jump", async ({
      page,
    }) => {
      await page.goto("/#contact");
      // A deep link brings its section into view even though sections render after load.
      await expect(page.locator("#contact")).toBeInViewport({ ratio: 0.5 });
      const heading = page.getByRole("heading", { name: "Good work starts with a conversation" });
      await expect.poll(() => heading.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      const row = page.locator(".experience-row").first();
      expect(await row.getAttribute("data-reveal")).toBe("");
      await row.scrollIntoViewIfNeeded();
      await expect.poll(() => row.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    });

    test("print shows content that was never scrolled into view", async ({ page }) => {
      await page.goto("/");
      await page.emulateMedia({ media: "print" });
      const last = page.locator(".achievement-row").last();
      expect(await last.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      expect(await last.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    });
  });
});

test.describe("03 project dialog", () => {
  test("project dialog opens from a card and closes with both close buttons", async ({
    page,
  }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", {
      name: "Explore project: Memotepad",
    });
    // The card carries a short summary; the full text is in the dialog.
    await expect(page.locator(".project-card").first()).toContainText(
      "A floating Markdown note for macOS",
    );
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Memotepad" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("command palette");
    await dialog.getByRole("button", { name: "Close project details" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.getByRole("button", { name: "TH", exact: true }).click();
    await page
      .getByRole("button", { name: "ดูรายละเอียดผลงาน: Digital Asset Infra" })
      .click();
    const thai = page.getByRole("dialog", { name: "Digital Asset Infra" });
    await expect(thai).toContainText("สมาร์ตคอนแทรกต์");
    await thai.getByRole("button", { name: "ปิด", exact: true }).click();
    await expect(thai).toBeHidden();
  });

  for (const [locale, open, link, newTab] of [
    ["en", "Explore project", "View on GitHub", "(opens in a new tab)"],
    ["th", "ดูรายละเอียดผลงาน", "ดูบน GitHub", "(เปิดในแท็บใหม่)"],
  ]) {
    test(`only the public project links to GitHub in ${locale}`, async ({ page }) => {
      await page.addInitScript((l) => localStorage.setItem("profile-language", l), locale);
      await page.goto("/");
      await page.getByRole("button", { name: `${open}: Memotepad` }).click();
      const memotepad = page.getByRole("dialog", { name: "Memotepad" });
      const github = memotepad.getByRole("link");
      await expect(github).toHaveCount(1);
      await expect(github).toHaveAccessibleName(`${link} ${newTab}`);
      await expect(github).toHaveAttribute("href", "https://github.com/ribbinpo/memotepad");
      await expect(github).toHaveAttribute("target", "_blank");
      await expect(github).toHaveAttribute("rel", "noopener noreferrer");
      await page.keyboard.press("Escape");
      await expect(memotepad).toBeHidden();

      for (const name of ["Sealion POS Ecosystem", "Kan Ngoen"]) {
        await page.getByRole("button", { name: `${open}: ${name}` }).click();
        const dialog = page.getByRole("dialog", { name });
        await expect(dialog.getByRole("listitem").first()).toBeVisible();
        await expect(dialog.getByRole("link")).toHaveCount(0);
        await expect(dialog).not.toContainText(/private|github/i);
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
      }
    });
  }

  test("the longest dialog fits a short phone and scrolls to its Close button", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "desktop",
      "Sets phone viewports; the mobile project covers it.",
    );
    for (const size of [{ width: 390, height: 844 }, { width: 320, height: 640 }]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.getByRole("button", { name: "Explore project: Sealion POS Ecosystem" }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeInViewport({ ratio: 1 });
      const close = dialog.getByRole("button", { name: "Close", exact: true });
      await close.scrollIntoViewIfNeeded();
      await expect(close).toBeInViewport({ ratio: 1 });
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    }
  });
});
