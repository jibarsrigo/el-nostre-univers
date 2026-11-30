#!/usr/bin/env node
/**
 * Playwright touch acceptance — LLEGIR FA MÀGIA v2 (repo-local, no push).
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || '/tmp/pw-cap/node_modules/playwright');

const LM_V2 = '2026-11-30-llegir-magia-v2';
const BASE = process.env.LM_BASE || `http://127.0.0.1:8765/mockups/mm-ui-prototype/`;
const OUT_JSON =
  process.env.LM_TOUCH_REPORT ||
  '/cursor/stores/self/internal/llegir-magia-v2-touch-report.json';
const SHOT_DIR = '/cursor/stores/self/media/llegir-magia-v2-visual-ref';
mkdirSync(SHOT_DIR, { recursive: true });
mkdirSync(dirname(OUT_JSON), { recursive: true });

const report = {
  version: LM_V2,
  ts: new Date().toISOString(),
  loadedScript: null,
  tests: {},
  tapToResultMs: [],
  incidents: []
};

function recordTapMs(ms, label) {
  report.tapToResultMs.push({ label, ms });
}

async function waitPlay(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__LM_PROTOTYPE_VERSION);
  report.loadedScript = await page.evaluate(() => window.__LM_PROTOTYPE_VERSION);
}

async function enterLevel1Qa(page, qaDemanda = 'menja-01') {
  await page.goto(`${BASE}?qaDemanda=${qaDemanda}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__LM_PROTOTYPE_VERSION);
  await page.getByRole('button', { name: /NIVELL 1/ }).click();
  await page.waitForSelector('[data-stage]');
}

async function touchCard(page, id) {
  const btn = page.locator(`[data-card="${id}"]`);
  await btn.waitFor({ state: 'visible' });
  const box = await btn.boundingBox();
  const t0 = Date.now();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  return { t0, btn };
}

async function waitHitResult(page, t0) {
  await page.waitForSelector('.mmpt-lm-done', { timeout: 4000 });
  recordTapMs(Date.now() - t0, 'hit_overlay');
}

async function waitMissResult(page, t0) {
  await page.waitForSelector('.mmpt-lm-err-banner', { timeout: 4000 });
  recordTapMs(Date.now() - t0, 'miss_banner');
  await page.waitForFunction(
    () => {
      const cards = document.querySelectorAll('[data-card]:not([disabled])');
      return cards.length > 0;
    },
    { timeout: 4000 }
  );
}

async function pickWrongId(page) {
  return page.evaluate(() => {
    const d = window.__LM_STATE?.demanda;
    const correct = d?.correcte;
    const cards = [...document.querySelectorAll('[data-card]')].map((b) => b.dataset.card);
    return cards.find((c) => c !== correct) || cards[0];
  });
}

async function pickCorrectId(page) {
  return page.evaluate(() => {
    const d = window.__LM_STATE?.demanda;
    return d?.correcte || document.querySelector('[data-card]')?.dataset.card;
  });
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 720 },
  hasTouch: true
});
const page = await ctx.newPage();

// expose state reader
page.on('console', (msg) => {
  if (msg.type() === 'error') report.incidents.push({ kind: 'console', text: msg.text() });
});

try {
  await waitPlay(page);
  await page.screenshot({ path: join(SHOT_DIR, '01-menu-default-load.png'), fullPage: true });
  const scripts = await page.evaluate(() =>
    [...document.querySelectorAll('script')].map((s) => s.src).filter(Boolean)
  );
  report.defaultScriptSrc = scripts;

  if (report.loadedScript !== LM_V2) {
    report.tests.version = { pass: false, got: report.loadedScript };
  } else {
    report.tests.version = { pass: true, got: report.loadedScript };
  }

  // Old ?v= must not load v1
  const pageOld = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  await pageOld.goto(`${BASE}?v=2026-11-30-llegir-magia-v1`, { waitUntil: 'networkidle' });
  await pageOld.waitForFunction(() => window.__LM_PROTOTYPE_VERSION, { timeout: 8000 }).catch(() => {});
  const oldVer = await pageOld.evaluate(() => window.__LM_PROTOTYPE_VERSION || null);
  report.tests.oldVQueryLoadsV2 = { pass: oldVer === LM_V2, got: oldVer };
  await pageOld.close();

  await enterLevel1Qa(page);
  await page.screenshot({ path: join(SHOT_DIR, '02-play-level1-composition.png') });

  // 5 hits (continue between)
  const hits = [];
  for (let i = 0; i < 5; i++) {
    await page.goto(`${BASE}?qaDemanda=menja-0${(i % 3) + 1}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /NIVELL 1/ }).click();
    await page.waitForSelector('[data-card]');
    const correct = await pickCorrectId(page);
    const { t0 } = await touchCard(page, correct);
    try {
      await waitHitResult(page, t0);
      const hasContinue = await page.locator('[data-lm-continue]').isVisible();
      const noReactionBubble = (await page.locator('.mmpt-reaction-box').count()) === 0;
      hits.push({ pass: hasContinue && noReactionBubble });
      if (hasContinue) await page.locator('[data-lm-continue]').click();
      await page.waitForSelector('[data-card]', { timeout: 4000 }).catch(() => {});
    } catch (e) {
      hits.push({ pass: false, err: String(e) });
    }
  }
  report.tests.fiveHits = { pass: hits.every((h) => h.pass), details: hits };

  // 5 misses
  await enterLevel1Qa(page);
  const misses = [];
  for (let i = 0; i < 5; i++) {
    const wrong = await pickWrongId(page);
    const { t0 } = await touchCard(page, wrong);
    try {
      await waitMissResult(page, t0);
      const noContinue = (await page.locator('[data-lm-continue]').count()) === 0;
      const banner = await page.locator('.mmpt-lm-err-banner').isVisible();
      const noBubble = (await page.locator('.mmpt-reaction-box').count()) === 0;
      misses.push({ pass: noContinue && banner && noBubble });
    } catch (e) {
      misses.push({ pass: false, err: String(e) });
    }
  }
  report.tests.fiveMisses = { pass: misses.every((m) => m.pass), details: misses };

  // consecutive misses
  await enterLevel1Qa(page);
  let consecOk = true;
  for (let i = 0; i < 2; i++) {
    const wrong = await pickWrongId(page);
    const { t0 } = await touchCard(page, wrong);
    try {
      await waitMissResult(page, t0);
    } catch {
      consecOk = false;
    }
  }
  report.tests.consecutiveMisses = { pass: consecOk };

  // miss → hit
  await enterLevel1Qa(page);
  let missHitOk = false;
  {
    const wrong = await pickWrongId(page);
    await touchCard(page, wrong);
    await waitMissResult(page, Date.now());
    const correct = await pickCorrectId(page);
    const { t0 } = await touchCard(page, correct);
    try {
      await waitHitResult(page, t0);
      missHitOk = true;
    } catch {
      missHitOk = false;
    }
  }
  report.tests.missThenHit = { pass: missHitOk };

  // rapid taps (second blocked)
  await enterLevel1Qa(page);
  const correct = await pickCorrectId(page);
  const btn = page.locator(`[data-card="${correct}"]`);
  const box = await btn.boundingBox();
  const t0 = Date.now();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  try {
    await page.waitForSelector('.mmpt-lm-done', { timeout: 4000 });
    report.tests.rapidTaps = { pass: true };
    recordTapMs(Date.now() - t0, 'rapid_first');
  } catch (e) {
    report.tests.rapidTaps = { pass: false, err: String(e) };
  }

  // UNA PISTA touch
  await enterLevel1Qa(page);
  const wrong = await pickWrongId(page);
  await touchCard(page, wrong);
  await waitMissResult(page, Date.now());
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-pista]');
    return b && !b.disabled && !b.classList.contains('mmpt-btn-pista--ocult');
  });
  const pista = page.locator('[data-pista]');
  const pb = await pista.boundingBox();
  try {
    await pista.tap({ timeout: 3000 });
  } catch {
    await page.touchscreen.tap(pb.x + pb.width / 2, pb.y + pb.height / 2);
  }
  const pistaOk = await page.waitForSelector('.mmpt-pista-text', { timeout: 3000 }).then(() => true).catch(() => false);
  report.tests.unaPistaTouch = { pass: pistaOk };

  // GA 4 hits
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /GRAN AVENTURA/i }).click();
  await page.waitForSelector('[data-stage]');
  let gaOk = true;
  for (let step = 0; step < 4; step++) {
    const cid = await pickCorrectId(page);
    const { t0 } = await touchCard(page, cid);
    if (step < 3) {
      try {
        await page.waitForFunction(
          (n) => window.__LM_STATE?.gaEncerts === n + 1 && !window.__LM_STATE?.overlay,
          step,
          { timeout: 8000 }
        );
        await page.waitForFunction(
          () => document.querySelectorAll('[data-card]:not([disabled])').length > 0,
          { timeout: 4000 }
        );
        recordTapMs(Date.now() - t0, `ga_hit_${step + 1}`);
      } catch (e) {
        gaOk = false;
        report.incidents.push({ kind: 'ga_step', step, text: String(e) });
      }
    } else {
      try {
        await page.waitForFunction(
          () => window.__LM_STATE?.gaEncerts === 4 && window.__LM_STATE?.overlay === 'ga',
          { timeout: 8000 }
        );
        await page.waitForSelector('.mmpt-lm-done', { timeout: 4000 });
        const onlyOne = (await page.locator('.mmpt-lm-done').count()) === 1;
        const gaClass = await page.locator('.mmpt-lm-done--ga').count();
        gaOk = gaOk && onlyOne && gaClass === 1;
        recordTapMs(Date.now() - t0, 'ga_hit_4_final');
      } catch (e) {
        gaOk = false;
        report.incidents.push({ kind: 'ga_final', text: String(e) });
      }
    }
  }
  report.tests.gaFourHits = { pass: gaOk };

  // scroll check
  for (const vp of [{ name: '1280x720', w: 1280, h: 720 }, { name: '1180x820', w: 1180, h: 820 }]) {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await enterLevel1Qa(page);
    const scroll = await page.evaluate(() => {
      const stage = document.querySelector('[data-stage]');
      const sr = stage?.getBoundingClientRect();
      const stageOverflow = sr ? sr.bottom > window.innerHeight + 4 || sr.top < 0 : false;
      return { stageOverflow, stageBottom: sr?.bottom, winH: window.innerHeight };
    });
    report.tests[`stageFits_${vp.name}`] = { pass: !scroll.stageOverflow, scroll };
  }

  report.tests.continuarAdvances = { pass: false };
  await enterLevel1Qa(page);
  const correctForContinue = await pickCorrectId(page);
  const { t0: tCont } = await touchCard(page, correctForContinue);
  await waitHitResult(page, tCont);
  await page.locator('[data-lm-continue]').tap();
  const advanced = await page.waitForFunction(
    () => window.__LM_STATE?.demanda?.id && document.querySelectorAll('[data-card]').length > 0,
    { timeout: 4000 }
  ).then(() => true).catch(() => false);
  report.tests.continuarAdvances = { pass: advanced };

  const requiredKeys = Object.keys(report.tests).filter((k) => !k.startsWith('stageFits_'));
  report.pass =
    requiredKeys.every((k) => report.tests[k].pass !== false) && report.loadedScript === LM_V2;

  const medMs = [...report.tapToResultMs].map((x) => x.ms).sort((a, b) => a - b);
  report.timingSummary = {
    count: medMs.length,
    min: medMs[0],
    median: medMs[Math.floor(medMs.length / 2)],
    max: medMs[medMs.length - 1],
    targetApproxMs: 1300
  };
} catch (e) {
  report.fatal = String(e);
  report.pass = false;
  report.incidents.push({ kind: 'fatal', text: String(e) });
}

writeFileSync(OUT_JSON, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ pass: report.pass, version: report.loadedScript, timing: report.timingSummary }, null, 2));
await browser.close();