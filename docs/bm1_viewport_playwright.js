#!/usr/bin/env node
'use strict';
/**
 * BM-6 viewport: 15 playable scenes, cartelas below stage, AMAGA outro texts.
 * Usage: node docs/bm1_viewport_playwright.js [baseUrl] [outDir]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BM_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bola-magica.json'), 'utf8'));

const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT_DIR =
  process.argv[3] ||
  '/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/bm-6-playwright';

const VIEWPORTS = [
  { name: '1180x820', width: 1180, height: 820 },
  { name: '1366x768', width: 1366, height: 768 },
];

function playableIds(mode) {
  return Object.entries(BM_DATA.scenes)
    .filter(([, s]) => s.mode === mode && s.playable === true)
    .sort((a, b) => (a[1].sequence || 99) - (b[1].sequence || 99))
    .map(([id]) => id);
}

const EXPECT = {
  amaga: playableIds('amaga').length,
  mida: playableIds('mida').length,
  inreves: playableIds('inreves').length,
  disbarats: playableIds('disbarats').length,
};

fs.mkdirSync(OUT_DIR, { recursive: true });

async function fullyVisible(page, selector) {
  return page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    const pad = 2;
    return (
      r.top >= -pad &&
      r.left >= -pad &&
      r.bottom <= window.innerHeight + pad &&
      r.right <= window.innerWidth + pad &&
      r.width > 0 &&
      r.height > 0
    );
  });
}

async function bmEnterMode(page, mode) {
  await page.waitForFunction(() => typeof bmEnsureData === 'function');
  await page.evaluate(async (m) => {
    await new Promise((resolve) => {
      bmEnsureData(() => {
        bmStartMode(m);
        render();
        resolve();
      });
    });
  }, mode);
  await page.waitForSelector('[data-bm-stage]');
}

async function bmFogThreshold(page) {
  await page.evaluate(() => {
    const stage = document.querySelector('[data-bm-stage]');
    if (stage && typeof bmFogClearRest === 'function') bmFogClearRest(stage);
  });
  await page.waitForSelector('.bm-cartela--advance', { timeout: 8000 });
}

async function bmTapAction(page, actionId) {
  await page.evaluate((act) => {
    const el = document.querySelector(`[data-action="${act}"]`);
    if (!el) throw new Error(`missing data-action=${act}`);
    el.click();
  }, actionId);
}

async function bmTapCartelaAdvance(page, times = 1) {
  for (let i = 0; i < times; i++) {
    const cart = page.locator('[data-bm-cartela].bm-cartela--advance').first();
    await cart.waitFor({ state: 'visible', timeout: 8000 });
    await cart.click({ force: true });
    await page.waitForTimeout(180);
  }
}

async function assertCartelaStable15s(page, fails, label) {
  const el = page.locator('.f2-story .bm-cartela-text').first();
  if (!(await el.count())) return;
  const before = (await el.textContent()) || '';
  await page.waitForTimeout(15000);
  const after = (await el.textContent()) || '';
  if (before !== after) fails.push(`${label}: cartela text changed within 15s`);
}

async function assertCartelaBelowStage(page, fails, label) {
  const stage = page.locator('[data-bm-stage]').first();
  if (!(await stage.count())) return;
  const cart = page.locator('.f2-story .bm-cartela, .f2-story [data-bm-cartela]').first();
  if (!(await cart.count())) return;
  const s = await stage.boundingBox();
  const c = await cart.boundingBox();
  if (s && c && c.top < s.bottom - 6) fails.push(`${label}: cartela overlaps illustration`);
  const inStage = await page.locator('.bm-stage .bm-cartela, .bm-stage [data-bm-cartela]').count();
  if (inStage > 0) fails.push(`${label}: cartela still inside bm-stage`);
}

async function completeAmagaScene(page, fails, opts = {}) {
  await bmFogThreshold(page);
  await bmTapCartelaAdvance(page, 2);
  await page.waitForSelector('[data-bm-hotspot]', { timeout: 8000 });
  if (opts.cartela15s) await assertCartelaStable15s(page, fails, 'amaga-invite');
  await page.locator('[data-bm-hotspot]').first().click({ force: true });
  await page.waitForSelector('.bm-actions-row--compact', { timeout: 8000 });
  if (await page.locator('[data-action="bm-amaga-outro"]').count()) {
    fails.push('amaga: bm-amaga-outro present');
  }
  const expected = await page.evaluate(() => bm.data?.scenes?.[bm.sceneId]?.copy?.outro || '');
  const outroText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (expected && outroText.trim() !== expected) {
    fails.push(`amaga-react: expected outro "${expected}", got "${outroText.trim()}"`);
  }
  if (await page.locator('.f2-story .bm-cartela-arrow').count()) {
    fails.push('amaga-react: arrow on final cartela');
  }
  await assertCartelaBelowStage(page, fails, 'amaga-react');
}

async function advanceAmagaNext(page) {
  const seg = page.locator('[data-action="bm-another"]').first();
  if (await seg.isVisible()) await seg.click({ force: true });
  await page.waitForTimeout(200);
}

async function completeMidaScene(page, fails) {
  const segLocked = await page.locator('[data-action="bm-mida-seguent"]:disabled').count();
  if (!segLocked) fails.push('mida: SEGÜENT should start locked');
  await page.locator('[data-action="bm-mida-petit"]').click({ force: true });
  await page.waitForTimeout(120);
  await page.locator('[data-action="bm-mida-gran"]').click({ force: true });
  await page.waitForTimeout(120);
  const seg = page.locator('[data-action="bm-mida-seguent"]:not([disabled])');
  if ((await seg.count()) < 1) fails.push('mida: SEGÜENT not unlocked after PETIT+GRAN');
  else await seg.click({ force: true });
  await page.waitForTimeout(200);
}

async function completeInrevesScene(page, fails) {
  await bmTapAction(page, 'bm-inreves-capgirem');
  await page.waitForFunction(() => bm.inreves.sawInvertit === true, { timeout: 5000 });
  const segDisabled = await page.locator('[data-action="bm-inreves-seguent"]').getAttribute('disabled');
  if (segDisabled !== null) fails.push('inreves: SEGÜENT locked after CAPGIREM');
  else await bmTapAction(page, 'bm-inreves-seguent');
  await page.waitForTimeout(200);
}

async function completeDisbaratsScene(page, fails) {
  const pair = await page.evaluate(() => {
    const sc = bm.data?.scenes?.[bm.sceneId];
    return sc?.pair || [];
  });
  if (pair.length !== 2) {
    fails.push('disbarats: missing pair in scene data');
    return;
  }
  for (const id of pair) {
    await page.locator(`[data-bm-disbarat="${id}"]`).click({ force: true });
    await page.waitForTimeout(120);
  }
  await page.waitForSelector('.bm-actions-row--compact [data-action="bm-disbarats-seguent"]', {
    timeout: 8000,
  });
  await bmTapAction(page, 'bm-disbarats-seguent');
  await page.waitForTimeout(200);
}

async function runViewport(browser, vp) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  const fails = [];
  const visited = { amaga: [], mida: [], inreves: [], disbarats: [] };

  const assertUi = async (label) => {
    if (!(await page.locator('button[data-action="back"]').first().isVisible())) {
      fails.push(`${label}: topbar ← TORNAR not visible`);
    }
    if (!(await fullyVisible(page, '.f2-window'))) fails.push(`${label}: f2-window clipped`);
    if (await page.locator('[data-bm-stage]').count()) {
      if (!(await fullyVisible(page, '[data-bm-stage]'))) fails.push(`${label}: stage clipped`);
    }
  };

  await page.goto(BASE, { waitUntil: 'networkidle' });

  /* AMAG A ×4 */
  await bmEnterMode(page, 'amaga');
  for (let i = 0; i < EXPECT.amaga; i++) {
    visited.amaga.push(await page.evaluate(() => bm.sceneId));
    if (i === 0) {
      await assertUi('amaga-fog');
      await assertCartelaBelowStage(page, fails, 'amaga-fog');
    }
    await completeAmagaScene(page, fails, { cartela15s: i === 0 });
    if (i < EXPECT.amaga - 1) await advanceAmagaNext(page);
  }

  /* MIDA ×4 */
  await bmEnterMode(page, 'mida');
  for (let i = 0; i < EXPECT.mida; i++) {
    visited.mida.push(await page.evaluate(() => bm.sceneId));
    if (i === 0) {
      await assertUi('mida-play');
      await assertCartelaBelowStage(page, fails, 'mida-play');
    }
    await completeMidaScene(page, fails);
  }

  /* INREVÉS ×4 + outro global (only inrevés keeps activity outro) */
  await bmEnterMode(page, 'inreves');
  for (let i = 0; i < EXPECT.inreves; i++) {
    visited.inreves.push(await page.evaluate(() => bm.sceneId));
    await completeInrevesScene(page, fails);
  }
  await page.waitForFunction(() => typeof bm !== 'undefined' && bm.phase === 'outro', { timeout: 15000 });
  await page.waitForSelector('.f2-actions [data-action="bm-replay"]', { timeout: 10000 });
  await bmTapAction(page, 'bm-replay');
  await page.waitForFunction(() => bm.phase === 'play');

  /* DISBARATS ×3 → cycle to 1 (no global outro) */
  await bmEnterMode(page, 'disbarats');
  for (let i = 0; i < EXPECT.disbarats; i++) {
    visited.disbarats.push(await page.evaluate(() => bm.sceneId));
    await completeDisbaratsScene(page, fails);
  }
  const disPhase = await page.evaluate(() => bm.phase);
  const disScene = await page.evaluate(() => bm.sceneId);
  const disFirst = playableIds('disbarats')[0];
  if (disPhase !== 'pick') fails.push(`disbarats: expected pick after cycle, got ${disPhase}`);
  if (disScene !== disFirst) fails.push('disbarats: SEGÜENT scene 3 should wrap to scene 1');

  /* UN ALTRE COP? on disbarats result (scene 1 again) */
  const pair1 = await page.evaluate(() => bm.data.scenes[bm.sceneId]?.pair || []);
  for (const id of pair1) {
    await page.locator(`[data-bm-disbarat="${id}"]`).click({ force: true });
    await page.waitForTimeout(100);
  }
  await page.waitForSelector('[data-action="bm-replay"]', { timeout: 8000 });
  await bmTapAction(page, 'bm-replay');
  await page.waitForTimeout(200);
  if ((await page.evaluate(() => bm.phase)) !== 'pick') fails.push('disbarats: replay should reset to pick');

  /* TORNAR → hub */
  await page.locator('button[data-action="back"]').first().click({ force: true });
  await page.waitForFunction(() => typeof state !== 'undefined' && state.place === 'bolaMagicaHub');

  const total =
    visited.amaga.length + visited.mida.length + visited.inreves.length + visited.disbarats.length;
  if (total !== 15) fails.push(`expected 15 scene visits, got ${total}`);

  await page.close();
  return { viewport: vp.name, pass: fails.length === 0, fails, visited, total };
}

(async () => {
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const vp of VIEWPORTS) {
      results.push(await runViewport(browser, vp));
    }
  } finally {
    await browser.close();
  }

  const summary = {
    outDir: OUT_DIR,
    expect: EXPECT,
    results,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (results.some((r) => !r.pass)) process.exit(1);
})();