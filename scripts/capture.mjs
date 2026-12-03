import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
await mkdir("docs/captures", { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const results = [];
for (const [name, width, height] of [["desktop",1440,900],["mobile",390,844]]) {
  const page = await browser.newPage({ viewport: { width,height }, reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `docs/captures/home-${name}.png` });
  await page.screenshot({ path: `docs/captures/home-${name}-full.png`, fullPage: true });
  results.push({ name, errors, fonts: await page.evaluate(() => Array.from(document.fonts).map(f=>({family:f.family,status:f.status}))), overflow: await page.evaluate(() => ({ width:innerWidth, content:document.documentElement.scrollWidth })) });
  await page.close();
}
await browser.close();
await writeFile("docs/captures/initial-check.json", JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
