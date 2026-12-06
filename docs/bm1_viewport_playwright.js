#!/usr/bin/env node
'use strict';
/**
 * BM-1 viewport smoke: 1180×820 and 1366×768.
 * Usage: node docs/bm1_viewport_playwright.js [baseUrl] [outDir]
 * Default baseUrl http://127.0.0.1:8765/ — serve repo root first.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT_DIR =
  process.argv[3] ||
  '/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/bm-1-playwright';

const VIEWPORTS = [
  { name: '1180x820', width: 1180, height: 820 },
  { name: '1366x768', width: 1366, height: 768 },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

function inViewport(rect, vw, vh, margin = 2) {
  return (
    rect.top >= -margin &&
    rect.left >= -margin &&
    rect.bottom <= vh + margin &&
    rect.right <= vw + margin &&
    rect.width > 0 &&
    rect.height > 0
  );
}

function fullyVisible(page, selector) {
  return page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 2;
    return (
      r.top >= -pad &&
      r.left >= -pad &&
      r.bottom <= vh + pad &&
      r.right <= vw + pad &&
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

async function runViewport(browser, vp) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  const shots = [];
  const fails = [];

  const shot = async (label) => {
    const file = `${vp.name}-${label}.png`;
    const full = path.join(OUT_DIR, file);
    await page.screenshot({ path: full, fullPage: false });
    shots.push(full);
    return file;
  };

  const assertUi = async (label) => {
    const tornar = await page.locator('button[data-action="back"]').first();
    if (!(await tornar.isVisible())) fails.push(`${label}: topbar ← TORNAR not visible`);
    const winOk = await fullyVisible(page, '.f2-window');
    if (!winOk) fails.push(`${label}: .f2-window not fully in viewport`);
    const stageOk = await fullyVisible(page, '[data-bm-stage]');
    if (!stageOk) fails.push(`${label}: bm-stage clipped`);
  };

  await page.goto(BASE, { waitUntil: 'networkidle' });

  await bmEnterMode(page, 'amaga');
  await assertUi('amaga-fog');
  await shot('amaga-fog');

  await page.evaluate(() => {
    bm.phase = 'outro';
    render();
  });
  await page.waitForSelector('.f2-actions .ombres-level-btn, .f2-actions .f2-btn');
  const outroActions = await page.locator('.f2-actions').boundingBox();
  if (!outroActions || outroActions.bottom > vp.height + 2) {
    fails.push('amaga-outro: bottom controls not visible');
  }
  await assertUi('amaga-outro');
  await shot('amaga-outro');

  await bmEnterMode(page, 'mida');
  const toolbar = await page.locator('.bm-mida-btns');
  if (!(await toolbar.isVisible())) fails.push('mida-play: toolbar not visible');
  else {
    const tb = await toolbar.boundingBox();
    if (!tb || tb.bottom > vp.height + 2) fails.push('mida-play: toolbar clipped');
  }
  await assertUi('mida-play');
  await shot('mida-toolbar');

  await page.evaluate(() => {
    bm.phase = 'outro';
    render();
  });
  await page.waitForSelector('.f2-actions .ombres-level-btn, .f2-actions .f2-btn');
  const midaOutro = await page.locator('.f2-actions').boundingBox();
  if (!midaOutro || midaOutro.bottom > vp.height + 2) {
    fails.push('mida-outro: bottom controls not visible');
  }
  await shot('mida-outro');

  await page.close();
  return { viewport: vp.name, pass: fails.length === 0, fails, shots };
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

  console.log(JSON.stringify({ outDir: OUT_DIR, results }, null, 2));
  const anyFail = results.some((r) => !r.pass);
  if (anyFail) process.exit(1);
})();