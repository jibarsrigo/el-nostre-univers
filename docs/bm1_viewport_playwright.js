#!/usr/bin/env node
'use strict';
/**
 * BM-8 viewport: 15 escenes + 4 finals modalitat, MIDA toolbar visible, INREVÉS cssRot.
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
  '/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/bm-8-playwright';

const BM_COMPLETE_COPY = {
  amaga: 'HAS DESCOBERT TOTS ELS SECRETS!',
  mida: 'HAS CANVIAT TOTES LES MIDES!',
  inreves: 'HAS CAPGIRAT TOT EL MÓN!',
  disbarats: 'HAS FET TOTS ELS DISBARATS!',
};

const VIEWPORTS = [
  { name: '1180x820', width: 1180, height: 820 },
  { name: '1366x768', width: 1366, height: 768 },
];

const AMAGA_FOG = BM_DATA.copy?.amagaFog || 'FREGA LA BOIRA MÀGICA!';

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
  await page.waitForFunction(() => typeof bm !== 'undefined' && bm.phase === 'base', { timeout: 12000 });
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

async function assertAmagaSceneTexts(page, sceneId, fails, opts = {}) {
  const sc = BM_DATA.scenes[sceneId];
  if (!sc?.copy) {
    fails.push(`amaga texts: missing scene ${sceneId}`);
    return;
  }
  const fogText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (fogText.trim() !== AMAGA_FOG) fails.push(`${sceneId} fog: expected "${AMAGA_FOG}" got "${fogText.trim()}"`);
  await bmFogThreshold(page);
  if (await page.locator('.bm-fog-canvas').count()) {
    fails.push(`${sceneId}: fog canvas still present after fade`);
  }
  const baseText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (baseText.trim() !== (sc.copy.base || '')) {
    fails.push(`${sceneId} base: expected "${sc.copy.base}", got "${baseText.trim()}"`);
  }
  if (opts.discover15s) await assertCartelaStable15s(page, fails, 'amaga-discover');
  await bmTapCartelaAdvance(page, 1);
  const inviteText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (inviteText.trim() !== (sc.copy.invite || '')) {
    fails.push(`${sceneId} invite: expected "${sc.copy.invite}", got "${inviteText.trim()}"`);
  }
  if (await page.locator('.f2-story .bm-cartela-arrow').count()) {
    fails.push(`${sceneId} invite: arrow should be hidden`);
  }
  await page.locator('[data-bm-hotspot]').first().click({ force: true });
  await page.waitForSelector('.bm-actions-row--compact', { timeout: 8000 });
  const outroText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (outroText.trim() !== (sc.copy.outro || '')) {
    fails.push(`${sceneId} outro: expected "${sc.copy.outro}", got "${outroText.trim()}"`);
  }
}

async function completeAmagaScene(page, fails, opts = {}) {
  const sceneId = await page.evaluate(() => bm.sceneId);
  if (opts.verifyTexts) {
    await assertAmagaSceneTexts(page, sceneId, fails, { discover15s: opts.cartela15s });
    return;
  }
  await bmFogThreshold(page);
  if (await page.locator('.bm-fog-canvas').count()) fails.push('amaga: fog canvas after threshold');
  const storyTxt = (await page.locator('.f2-story').textContent()) || '';
  if (storyTxt.includes('MIRA! LA BOIRA')) fails.push('amaga: obsolete clearing copy');
  await bmTapCartelaAdvance(page, 1);
  await page.waitForSelector('[data-bm-hotspot]', { timeout: 8000 });
  if (opts.cartela15s) await assertCartelaStable15s(page, fails, 'amaga-discover');
  await page.locator('[data-bm-hotspot]').first().click({ force: true });
  await page.waitForSelector('.bm-actions-row--compact', { timeout: 8000 });
  const expected = await page.evaluate(() => bm.data?.scenes?.[bm.sceneId]?.copy?.outro || '');
  const outroText = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  if (expected && outroText.trim() !== expected) {
    fails.push(`amaga-react: expected outro "${expected}", got "${outroText.trim()}"`);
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

async function assertMidaToolbarVisible(page, fails, label) {
  for (const sel of ['[data-action="bm-mida-petit"]', '[data-action="bm-mida-normal"]', '[data-action="bm-mida-gran"]', '[data-action="bm-mida-seguent"]']) {
    if (!(await fullyVisible(page, sel))) fails.push(`${label}: ${sel} clipped or hidden`);
  }
}

async function assertModeComplete(page, mode, fails, label) {
  const phase = await page.evaluate(() => bm.phase);
  if (phase !== 'complete') fails.push(`${label}: expected phase complete, got ${phase}`);
  const copy = (await page.locator('.f2-story .bm-cartela-text').first().textContent()) || '';
  const expected = BM_COMPLETE_COPY[mode];
  if (copy.trim() !== expected) fails.push(`${label}: complete copy expected "${expected}", got "${copy.trim()}"`);
  if (!(await page.locator('[data-action="bm-exit-hub"]').count())) fails.push(`${label}: missing bm-exit-hub`);
  if (!(await page.locator('[data-action="bm-replay"]').count())) fails.push(`${label}: missing bm-replay`);
  const replayTxt = (await page.locator('[data-action="bm-replay"]').first().textContent()) || '';
  if (!replayTxt.includes('TORNAR A JUGAR')) fails.push(`${label}: replay label`);
}

async function assertInrevesRot180(page, fails, label, expectRot) {
  const has = await page.evaluate(() => {
    const inv = document.querySelector('.bm-inreves-img--invertit');
  return !!inv && inv.classList.contains('bm-inreves-img--rot180');
  });
  if (expectRot && !has) fails.push(`${label}: expected rot180 class on invertit img`);
  if (!expectRot && has) fails.push(`${label}: rot180 should not apply on this scene`);
  if (expectRot) {
    const rot = await page.evaluate(() => {
      const inv = document.querySelector('.bm-inreves-img--invertit.bm-inreves-img--rot180');
      if (!inv) return null;
      return getComputedStyle(inv).transform;
    });
    if (!rot || rot === 'none') fails.push(`${label}: cssRot transform missing on invertit`);
  }
}

async function assertInrevesDom(page, fails, label) {
  const state = await page.evaluate(() => {
    const normal = document.querySelector('.bm-inreves-img--normal');
    const inv = document.querySelector('.bm-inreves-img--invertit');
    if (!normal || !inv) return { err: 'missing inreves imgs' };
    const gn = getComputedStyle(normal);
    const gi = getComputedStyle(inv);
    return {
      flipped: bm.inreves.flipped,
      sceneId: bm.sceneId,
      normalOpacity: gn.opacity,
      invOpacity: gi.opacity,
      normalOff: normal.classList.contains('bm-stage-img--off'),
      invOff: inv.classList.contains('bm-stage-img--off'),
    };
  });
  if (state.err) {
    fails.push(`${label}: ${state.err}`);
    return;
  }
  if (state.flipped) {
    if (state.invOpacity === '0' || state.normalOpacity !== '0') {
      fails.push(`${label}: invertit should be visible when flipped`);
    }
    if (!state.normalOff || state.invOff) {
      fails.push(`${label}: flip class toggles wrong`);
    }
    const rotScenes = ['inreves-interior-habitacio', 'inreves-interior-berenar'];
    await assertInrevesRot180(page, fails, label, rotScenes.includes(state.sceneId));
  } else if (state.normalOpacity === '0' || state.invOpacity !== '0') {
    fails.push(`${label}: normal should be visible when not flipped`);
  }
}

async function completeInrevesScene(page, fails) {
  await assertInrevesDom(page, fails, 'inreves-normal');
  await bmTapAction(page, 'bm-inreves-capgirem');
  await page.waitForFunction(() => bm.inreves.sawInvertit === true, { timeout: 5000 });
  await assertInrevesDom(page, fails, 'inreves-flipped');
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
    const btn = page.locator(`[data-bm-disbarat="${id}"]`);
    await btn.waitFor({ state: 'visible', timeout: 8000 });
    await btn.click({ force: true });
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

  /* prep crop */
  await page.waitForFunction(() => typeof bmEnsureData === 'function');
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        bmEnsureData(() => {
          go('tower');
          hotspot('orb');
          render();
          resolve();
        });
      })
  );
  await page.waitForSelector('.bm-prep-orb-crop', { timeout: 15000 });
  if (await page.locator('.bm-prep-demo').count()) fails.push('prep: bm-prep-demo overlay present');

  /* AMAGA ×4 → final */
  await bmEnterMode(page, 'amaga');
  for (let i = 0; i < EXPECT.amaga; i++) {
    visited.amaga.push(await page.evaluate(() => bm.sceneId));
    if (i === 0) {
      await assertUi('amaga-fog');
      await assertCartelaBelowStage(page, fails, 'amaga-fog');
      await completeAmagaScene(page, fails, { cartela15s: true, verifyTexts: true });
    } else {
      await completeAmagaScene(page, fails, { verifyTexts: true });
    }
    await advanceAmagaNext(page);
  }
  await assertModeComplete(page, 'amaga', fails, 'amaga-final');

  /* MIDA ×4 → final */
  await bmEnterMode(page, 'mida');
  for (let i = 0; i < EXPECT.mida; i++) {
    visited.mida.push(await page.evaluate(() => bm.sceneId));
    if (i === 0) {
      await assertUi('mida-play');
      await assertCartelaBelowStage(page, fails, 'mida-play');
      await assertMidaToolbarVisible(page, fails, 'mida-play');
    }
    await completeMidaScene(page, fails);
  }
  await assertModeComplete(page, 'mida', fails, 'mida-final');

  /* INREVÉS ×4 → final */
  await bmEnterMode(page, 'inreves');
  for (let i = 0; i < EXPECT.inreves; i++) {
    visited.inreves.push(await page.evaluate(() => bm.sceneId));
    await completeInrevesScene(page, fails);
  }
  await assertModeComplete(page, 'inreves', fails, 'inreves-final');
  if (await page.locator('.f2-illustrated:empty').count()) {
    fails.push('inreves: empty illustrated on complete');
  }
  await assertInrevesRot180(page, fails, 'inreves-final-berenar', true);

  /* DISBARATS ×3 → final */
  await bmEnterMode(page, 'disbarats');
  for (let i = 0; i < EXPECT.disbarats; i++) {
    visited.disbarats.push(await page.evaluate(() => bm.sceneId));
    await completeDisbaratsScene(page, fails);
  }
  await assertModeComplete(page, 'disbarats', fails, 'disbarats-final');

  await page.locator('[data-action="bm-exit-hub"]').click({ force: true });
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
    disbaratsCoords: {
      nuvol: BM_DATA.scenes['disbarat-1-nuvol-tassa']?.objects?.find((o) => o.id === 'nuvol'),
      bolet: BM_DATA.scenes['disbarat-2-bolet-sabata']?.objects?.find((o) => o.id === 'bolet'),
      peix: BM_DATA.scenes['disbarat-3-peix-globus']?.objects?.find((o) => o.id === 'peix'),
    },
    results,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (results.some((r) => !r.pass)) process.exit(1);
})();