import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(4500);
  page.on("pageerror", console.error);
  await page.addInitScript(() => {
    const timer = window.setTimeout;
    window.setTimeout = (f, t, ...args) => timer(f, t / 30, ...args);
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const a = animate.apply(this, args);
      a.playbackRate = 40;
      return a;
    };
  });
  if (process.env.OFFLINE) {
    await page.route("**/*", (route) =>
      route.request().isNavigationRequest()
        ? route.fulfill({
            path: "Nightmare-Chess.html",
            contentType: "text/html; charset=utf-8",
          })
        : route.abort(),
    );
  }
  await page.goto("http://127.0.0.1:3000", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#action");
  await page.waitForFunction(() =>
    [...document.images].every((img) => img.naturalWidth > 0),
  );
  await page.screenshot({ path: "mobile.png" });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  const click = (selector) =>
    page.locator(selector).evaluate((el) => el.click());
  const move = async (a, b) => {
    for (const s of [a, b]) await click('[data-square="' + s + '"]');
  };
  const ready = () =>
    page.waitForFunction(() =>
      /Ваш ход|ход конём|Ход короля|Уклонитесь/.test(
        document.querySelector("#turn").textContent,
      ),
    );
  for (const line of [
    "h6f7",
    "e2a6",
    "e1e8",
    "d1d8",
    "f7d8",
    "c7e8",
    "d1d8",
    "c1c8",
    "b1b8",
    "a1a8",
  ]) {
    await click("#action");
    await ready();
    await move(line.slice(0, 2), line.slice(2));
    await page.waitForSelector("#action");
    assert(!/расстраивайся/.test(await page.innerText("#speech")), line);
  }
  await click("#action");
  await move("d4", "c6");
  await page.waitForFunction(() =>
    document.querySelector("#speech").innerText.includes("повторим"),
  );
  await move("d4", "e6");
  await page.waitForSelector(".horror");
  await ready();
  await move("e2", "e4");
  await ready();
  assert.equal(
    await page.locator('#grid button[aria-label$=" wq"]').count(),
    0,
  );
  const seen = new Set();
  for (let i = 0; i < 100; i++) {
    const phase = await page.innerText("#chapter");
    if (
      !seen.has(phase) &&
      process.env.CAPTURE &&
      ["Ответный удар", "Перекрёстный огонь"].includes(phase)
    )
      await page.screenshot({ path: "../" + phase + ".png" });
    seen.add(phase);
    if (
      phase === "Против Леви" &&
      (await page.innerText("#counter")) === "Ход 5"
    )
      assert.equal(
        await page.locator('#grid button[aria-label$=" br"]').count(),
        1,
      );
    if (phase === "Тренировка") break;
    if (phase === "Ответный удар") assert(await page.locator("#cat").count());
    if (phase === "Перекрёстный огонь")
      assert(await page.locator(".corrupt .tendrils").count());
    const choice = await page.evaluate(() => {
      const pieces = [
        ...document.querySelectorAll('#grid button[aria-label*=" w"]'),
      ];
      pieces.sort(
        (a, b) => Number(b.matches(".danger")) - Number(a.matches(".danger")),
      );
      for (const p of pieces) {
        document
          .querySelector('[data-square="' + p.dataset.square + '"]')
          .click();
        const goal = document.querySelector(".seal");
        if (goal) {
          const squares = [...document.querySelectorAll(".square")];
          const queue = [goal],
            seen = new Set(queue);
          const origin = squares.findIndex(
            (s) => s.dataset.square === p.dataset.square,
          );
          for (const square of queue) {
            const i = squares.indexOf(square);
            for (const [j, t] of squares.entries()) {
              if (
                Math.abs(((i % 8) - (j % 8)) * ((i >> 3) - (j >> 3))) !== 2 ||
                seen.has(t)
              )
                continue;
              if (j === origin) {
                if (
                  !square.querySelector(".legal") ||
                  square.matches(".danger")
                )
                  throw Error("No safe route");
                square.click();
                return true;
              }
              seen.add(t);
              queue.push(t);
            }
          }
        }
        const to =
          document.querySelector(".square:not(.danger) .legal") ||
          document.querySelector(".legal");
        if (to) {
          to.parentElement.click();
          return true;
        }
      }
    });
    assert(choice);
    await page.waitForFunction(() =>
      /Ваш ход|Ход короля|Уклонитесь|Знакомство/.test(
        document.querySelector("#turn").textContent,
      ),
    );
  }
  assert.equal(await page.innerText("#chapter"), "Тренировка");
  for (const stage of [
    "Лес",
    "Уклонение",
    "Ответный удар",
    "Перекрёстный огонь",
    "Разрыв печати",
  ])
    assert(seen.has(stage), stage);
  assert.equal(await page.locator("#cat").count(), 0);
  console.log("Story loop passed");
} finally {
  await browser.close();
}
