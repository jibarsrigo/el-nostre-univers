/* Veus de ca nostra. Àudio privat d'aquest navegador, fora de la còpia del joc. */
(() => {
  'use strict';
  const names = {boira:'Na Boira', bosc:'El bosc de les sabates'};
  const wind = 'boira-08c', MiB = 1024 * 1024;
  const adult = () => typeof racopapaAdultOk === 'function' && racopapaAdultOk();
  const validBook = b => b === 'boira' || b === 'bosc';

  // Les lectures del panell només necessiten el resum, no els enregistraments.
  function transaction(write, run) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('univers-veus-locals-v1', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('llibres');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        try {
          const tx = db.transaction('llibres', write ? 'readwrite' : 'readonly');
          tx.onabort = () => reject(tx.error);
          const finish = run(tx.objectStore('llibres'), tx);
          tx.oncomplete = () => resolve(finish());
        } catch (e) { reject(e); }
        finally { db.close(); }
      };
    });
  }
  async function read(book) {
    if (!validBook(book)) return {};
    try {
      return await transaction(false, store => {
        const data = store.get(book), guest = book === 'boira' && store.get(wind);
        return () => {
          const clips = data.result || {};
          if (clips['boira-08b'] && guest.result) clips[wind] = guest.result;
          return clips;
        };
      });
    } catch { return {}; }
  }
  const summary = () => transaction(false, store => {
    const req = store.get('estat');
    return () => req.result || {};
  });
  // Un únic commit per als clips, el convidat i l'estat. Si ha canviat en una
  // altra pestanya després de confirmar, no es toca la còpia més recent.
  function update(book, clips, expected, active) {
    return transaction(true, (store, tx) => {
      const req = store.get('estat');
      req.onsuccess = () => {
        const info = req.result || {};
        if (!active() || info[book]?.revision !== expected) return tx.abort();
        const count = clips ? Object.keys(clips).length : 0;
        if (book === 'bosc') {
          if (clips?.[wind]) { store.put(clips[wind], wind); delete clips[wind]; }
          else store.delete(wind);
        }
        if (clips) store.put(clips, book);
        else store.delete(book);
        info[book] = {count, revision:(expected || 0) + 1};
        store.put(info, 'estat');
      };
      return () => req.result;
    });
  }

  function check(ok) { if (!ok) throw Error('format'); }
  async function unpack(file) {
    check(/\.veus$/i.test(file.name) && file.size > 0 && file.size <= 32 * MiB);
    const pack = JSON.parse(await file.text());
    const {book, clips} = pack;
    check((pack.version === 1 || pack.version === 2) && validBook(book) && Object.keys(pack).length === 3);
    check(clips && typeof clips === 'object' && !Array.isArray(clips));
    const keys = Object.keys(clips);
    const expected = Array.from({length:12}, (_,i) => book+'-'+String(i+1).padStart(2,'0')+'a');
    if (pack.version === 1) {
      for (const n of book === 'boira' ? ['02','05','08','12'] : ['04','05','10']) expected.push(book+'-'+n+'b');
      if (book === 'bosc' && keys.includes(wind)) expected.push(wind);
    }
    const short = pack.version === 1 && book === 'boira' && keys.length === 2;
    const required = short ? ['boira-10a','boira-11a'] : expected;
    check(keys.length === required.length && required.every(k => keys.includes(k)));

    const decoder = new OfflineAudioContext(1,1,48000);
    const files = {};
    for (const k of required) {
      const src = clips[k];
      const header = typeof src === 'string' && /^data:(audio\/(?:ogg(?:;codecs=opus)?|wav));base64,/i.exec(src);
      check(header && src.length <= header[0].length + 4*Math.ceil(4*MiB/3));
      const raw = atob(src.slice(header[0].length));
      check(raw.length > 0 && raw.length <= 4*MiB);
      const ogg = header[1].toLowerCase().startsWith('audio/ogg');
      check(ogg ? raw.startsWith('OggS') && raw.startsWith('OpusHead',27 + raw.charCodeAt(26))
                : raw.startsWith('RIFF') && raw.startsWith('WAVE',8));
      const bytes = new Uint8Array(raw.length);
      for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i);
      files[k] = new Blob([bytes], {type:ogg ? 'audio/ogg' : 'audio/wav'});
      const decoded = await decoder.decodeAudioData(bytes.buffer);
      check(decoded.duration > 0 && decoded.duration <= 60);
    }
    return {book, files};
  }
  function panel(grid) {
    if (!grid || !adult() || grid.querySelector('#veus-locals')) return;
    const card = document.createElement('section');
    card.id = 'veus-locals';
    card.setAttribute('aria-label','Veus de ca nostra');
    card.innerHTML = '<h3>VEUS DE CA NOSTRA</h3><div></div>'+
      '<input id="veus-fitxer" hidden type="file" accept=".veus">'+
      '<button class="f2-btn" id="veus-tria" type="button" disabled>Tria un fitxer .veus</button>'+
      '<p id="veus-estat" role="status"></p>'+
      '<p>Només en aquest navegador. Conserva els fitxers .veus en privat per tornar-los a carregar si esborres les dades.</p>';
    grid.append(card);
    const list = card.querySelector('div'), file = card.querySelector('input');
    const pick = card.querySelector('button'), msg = card.querySelector('[role=status]');
    const active = () => card.isConnected && adult();
    let busy = false;
    function draw(info) {
      list.replaceChildren();
      for (const book of Object.keys(names)) {
        const count = info[book]?.count;
        const row = document.createElement('p');
        row.textContent = names[book]+' · '+(!count ? 'Sense veus' : count === 2 ?
          'Prova curta' : book === 'bosc' && count === 16 ? 'Amb veu i vent' : 'Amb veu');
        list.append(row);
        if (!count) continue;
        const remove = document.createElement('button');
        remove.id = 'veus-retira-'+book;
        remove.type = 'button';
        remove.className = 'f2-btn';
        remove.textContent = 'Retira';
        remove.setAttribute('aria-label','Retira la veu de '+names[book]);
        remove.onclick = () => change(book);
        row.append(' ',remove);
      }
    }
    async function change(remove, selected) {
      if (!active() || busy) return;
      busy = true;
      for (const b of card.querySelectorAll('button')) b.disabled = true;
      msg.textContent = selected ? 'Comprovant els enregistraments…' : '';
      try {
        const {book,files} = selected ? await unpack(selected) : {book:remove,files:null};
        const info = await summary();
        if (!active()) return;
        const old = info[book];
        if (old?.count) {
          const action = remove ? 'Vols retirar la veu' : 'Vols substituir la veu';
          const note = book === 'bosc' && old.count === 16 ? ' També afecta el vent de Na Boira.' :
            files && Object.keys(files).length === 2 ? ' Només quedaran les pàgines 10 i 11 amb veu.' : '';
          if (!window.confirm(action+' de «'+names[book]+'»?'+note+' El fitxer original es conserva.')) {
            msg.textContent = 'Cap canvi.';
            return;
          }
        } else if (remove) return;
        await update(book,files,old?.revision,active);
        msg.textContent = names[book]+(remove ? ' · Veu retirada.' : ' · Veu desada.');
      } catch {
        msg.textContent = remove ? 'No s’ha pogut retirar la veu.' :
          'No s’ha desat res. Revisa el fitxer .veus i l’espai disponible.';
      } finally {
        try { draw(await summary()); pick.disabled = false; }
        catch { msg.textContent = 'El navegador no permet accedir a les veus.'; }
        busy = false;
      }
    }
    pick.onclick = () => { if (active() && !busy) file.click(); };
    file.onchange = () => {
      const selected = file.files[0]; file.value = '';
      if (selected) change(null, selected);
    };
    summary().then(info => { draw(info); pick.disabled = false; })
      .catch(() => { msg.textContent = 'El navegador no permet accedir a les veus.'; });
  }
  window.VeusLocals = Object.freeze({panel, read});
})();
