/** UI-PONT-01A — mòdul interfície compartit (TORNAR, títol, PISTA, fullscreen, cartela, REPETIR) */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let onContinue = null;

  function linesOf(input) {
    if (input == null) return '';
    if (typeof input === 'string') return input;
    if (input.lines && input.lines.length) return input.lines.join('\n');
    return input.text || '';
  }

  /** Treu pictograma duplicat quan la cartela ja mostra la llumeta (CSS). */
  function stripCollectibleLead(text) {
    return String(text).replace(/^[\s\u2726\u2605\u2606\u2B50\u272F*·•]+\s*/u, '');
  }

  function normalizeTitleMain() {
    const block = document.querySelector('#frame h1 .title-text');
    if (!block || block.querySelector('.title-main')) return;
    const chunks = [];
    const drop = [];
    block.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
        chunks.push(n.textContent.trim());
        drop.push(n);
      }
    });
    drop.forEach((n) => n.remove());
    if (!chunks.length) return;
    block.append(
      Object.assign(document.createElement('span'), { className: 'title-main', textContent: chunks.join(' ') }),
    );
  }

  function setNarrative(input) {
    const text = linesOf(input);
    const showContinue = typeof input === 'object' && input && !!input.showContinue;
    onContinue = typeof input === 'object' && input ? input.onContinue || null : null;
    const textEl = $('mission-text');
    const mission = $('mission');
    if (textEl) textEl.textContent = text;
    else if (mission) mission.textContent = text;
    const btn = $('mission-continue');
    if (btn) {
      btn.hidden = !showContinue;
      btn.setAttribute('aria-hidden', String(!showContinue));
    }
    if (mission) mission.classList.toggle('has-continue', showContinue);
  }

  function ensureSecondaryShell(sec) {
    if (!sec || sec.querySelector('.secondary-text')) return;
    sec.textContent = '';
    sec.append(
      Object.assign(document.createElement('span'), { className: 'secondary-text' }),
      Object.assign(document.createElement('span'), { className: 'secondary-art', 'aria-hidden': 'true' }),
    );
  }

  function setSecondary(input) {
    const sec = $('secondary');
    if (!sec) return;
    const text = linesOf(input);
    if (!text) {
      sec.hidden = true;
      sec.classList.remove('mission-lila', 'collectible-tip');
      sec.removeAttribute('data-secondary-art');
      sec.textContent = '';
      return;
    }
    ensureSecondaryShell(sec);
    sec.hidden = false;
    sec.classList.add('mission-lila', 'secondary-mission');
    const collectible = /LLUMETA/i.test(text);
    sec.classList.toggle('collectible-tip', collectible);
    const displayText = collectible ? stripCollectibleLead(text) : text;
    /* Contracte UI-PONT-01B: data-secondary-art=webp + .secondary-art amb background-image. */
    sec.setAttribute('data-secondary-art', 'css');
    const art = sec.querySelector('.secondary-art');
    if (art && typeof input === 'object' && input && input.artUrl) {
      art.style.backgroundImage = `url(${input.artUrl})`;
      sec.setAttribute('data-secondary-art', 'webp');
    } else if (art) {
      art.style.backgroundImage = '';
    }
    const textEl = sec.querySelector('.secondary-text');
    if (textEl) textEl.textContent = displayText;
    else sec.textContent = displayText;
  }

  function setStatus(text, ok) {
    const st = $('status');
    if (!st) return;
    st.textContent = text || '';
    st.classList.toggle('ok', !!ok);
  }

  async function toggleFullscreen(targetId) {
    const el = $(targetId || 'app');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (el) await el.requestFullscreen();
    } catch (_) { /* ignore */ }
  }

  function runContinue() {
    if (onContinue) onContinue();
  }

  // El mateix ordre que a aventures.html. Només s'ofereix després de
  // l'abraçada, també al Jardí, que gestiona el retrobament pel seu compte.
  function mountNextLevel() {
    const scene = $('reunion');
    if (!scene || !$('abracada') || $('next-level')) return;
    const games = ['jardi', 'arrels', 'mecanic', 'canvia', 'simbols', 'lluernes'];
    const folder = location.pathname.split('/').at(-2);
    const n = folder === 'viatge'
      ? Number(new URLSearchParams(location.search).get('n') || 7)
      : games.indexOf(folder) + 1;
    if (!Number.isInteger(n) || n < 1 || n > 18) return;
    const url = n < games.length ? '../' + games[n] + '/play.html?v=fix02-musica01-nav01r2-lot04r2'
      : n < 18 ? '../viatge/play.html?n=' + (n + 1) : '../aventures.html?lot=4#jocs';
    const button = document.createElement('button');
    button.id = 'next-level';
    button.type = 'button';
    button.textContent = n === 18 ? 'NIVELLS' : 'SEGÜENT';
    button.setAttribute('aria-label', n === 18 ? 'Nivells' : 'Següent nivell, ' + (n + 1));
    button.addEventListener('click', () => {
      if (!scene.hidden && !$('abracada').hidden) location.replace(url);
    });
    scene.append(button);
  }

  function mount(opts) {
    opts = opts || {};
    normalizeTitleMain();
    mountNextLevel();
    const mission = $('mission');
    if (mission && !mission._uipontMission) {
      mission._uipontMission = true;
      mission.addEventListener('click', (ev) => {
        if (!mission.classList.contains('has-continue')) return;
        if (ev.target.closest('#mission-continue')) return;
        runContinue();
      });
    }
    const cont = $('mission-continue');
    if (cont && !cont._uipont) {
      cont._uipont = true;
      cont.addEventListener('click', (ev) => {
        ev.stopPropagation();
        runContinue();
      });
    }
    const full = $('full');
    if (full && opts.wireFullscreen !== false && !full._uipont) {
      full._uipont = true;
      full.addEventListener('click', () => toggleFullscreen(opts.fullscreenTarget || 'app'));
    }
    return api;
  }

  const api = {
    mount,
    setNarrative,
    setSecondary,
    setStatus,
    toggleFullscreen,
    message: setNarrative,
  };
  root.UIPont = api;
})(typeof window !== 'undefined' ? window : globalThis);