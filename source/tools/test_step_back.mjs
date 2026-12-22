/* Steps through every build forward, then back, then forward again in a live browser and
   reports any element whose position or size differs from its first appearance.
   Run: node source/tools/test_step_back.mjs [chrome]   (needs the Presentation Architect engine) */
import { createRequire } from 'module';
import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const require = createRequire(path.join(os.homedir(), 'presentation-architect/package.json'));
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const browser = await chromium.launch(process.argv[2] ? { channel: process.argv[2] } : {});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto(pathToFileURL(path.join(root, 'presentation.html')).href);
await page.waitForFunction(() => window.PA && document.fonts.status === 'loaded');
const res = await page.evaluate(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const settle = () => { if (window.gsap) gsap.globalTimeline.getChildren(true, true, true).forEach((t) => { try { t.progress(1); } catch (e) {} }); };
  const snap = (s) => [...s.querySelectorAll('*')].filter((e) => !e.closest('aside,.demo-stage,.playground')).map((e) => {
    const r = e.getBoundingClientRect(); return [e.tagName + '.' + (e.getAttribute('class') || ''), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; });
  const bad = []; let steps = 0;
  for (let i = 0; i < PA.total; i++) {
    const s = PA.slides[i], max = PA.maxStep(i), first = [];
    const at = async (n) => { PA.go(i, { step: n }); await wait(60); settle(); await wait(30); return snap(s); };
    for (let n = 0; n <= max; n++) { first.push(await at(n)); steps++; }
    for (let n = max - 1; n >= 0; n--) await at(n);
    for (let n = 0; n <= max; n++) {
      const b = await at(n); const d = b.map((x, k) => [first[n][k], x]).filter(([p, q]) => !p || p.slice(1).some((v, j) => Math.abs(v - q[j + 1]) > 1));
      if (d.length) bad.push({ slide: i + 1, step: n, changed: d.length, example: d[0] });
    }
  }
  return { steps, bad };
});
await browser.close();
console.log(`${res.steps} slide states compared, ${res.bad.length} differ after stepping back, ${errors.length} page errors`);
res.bad.forEach((b) => console.log(JSON.stringify(b)));
process.exit(res.bad.length || errors.length ? 1 : 0);
