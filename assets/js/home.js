/* Startseite: Hero, Marquee, System-Demo, Labels, Reinheit, Sorten, Formate, Studien. */
(function () {
  'use strict';
  const { TIERS, TYPES, PURITY, SORTS, REGISTRY, CONTACT, round, square, pill, label, star, holoLayer, esc } = RR;
  const $ = (s, r) => (r || document).querySelector(s);
  const T = (k) => TIERS.find((t) => t.key === k);

  /* ---------- Hero ---------- */
  $('[data-art="hero"]').innerHTML = round({ tier: T('pink'), n: 6, type: 'ICE WATER', look: 'full', live: true });
  RRlive($('[data-art="hero"]'));
  $('[data-art="pill"]').innerHTML = pill({ tier: T('purple'), n: 5, type: 'DRY SIFT', look: 'black' });
  $('[data-art="square"]').innerHTML = square({ tier: T('blue'), n: 4, type: 'TRADITIONAL', look: 'full' });
  $('[data-art="mini"]').innerHTML = round({ tier: T('green'), n: 3, type: 'DRY SIFT', look: 'black' });

  const stage = $('#stage'), tilt = $('#tilt');
  if (RRmotion.fine && !RRmotion.reduce) {
    const floats = [...stage.querySelectorAll('.float')];
    let raf = 0, px = 0, py = 0;
    addEventListener('pointermove', (e) => {
      px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        tilt.style.setProperty('--ry', (px * 18).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', (-py * 18).toFixed(2) + 'deg');
        tilt.style.setProperty('--gx', (50 + px * 70).toFixed(1) + '%');
        tilt.style.setProperty('--gy', (40 + py * 70).toFixed(1) + '%');
        tilt.querySelectorAll('.rr-light').forEach((l) => { l.setAttribute('azimuth', (225 + px * 140).toFixed(1)); l.setAttribute('elevation', (46 - py * 30).toFixed(1)); });
        floats.forEach((f) => { const d = +f.dataset.depth; f.style.setProperty('--fx', (-px * d).toFixed(1) + 'px'); f.style.setProperty('--fy', (-py * d).toFixed(1) + 'px'); });
      });
    }, { passive: true });
  }

  /* ---------- Marquee ---------- */
  const mqA = [[T('pink'), 6], [T('purple'), 5], [T('blue'), 4], [T('green'), 3], [T('yellow'), 2]];
  const mqB = [[T('yellow'), 1], [T('green'), 4], [T('blue'), 5], [T('purple'), 6], [T('pink'), 5]];
  const mqItems = (list) => list.map(([t, n]) => `<span class="mq w">${star({ tier: t, n, cls: 'mini-star' })}<span style="color:${t.tx}">${t.name} Label</span>&nbsp;${n} Star</span>`).join('');
  document.querySelectorAll('[data-marquee]').forEach((el) => {
    const html = mqItems(el.dataset.marquee === 'a' ? mqA : mqB);
    el.innerHTML = html + html;
  });

  /* ---------- System-Demo ---------- */
  const sys = { tier: 'pink', n: 6 };
  const sysSeal = $('#sysSeal'), sysTiers = $('#sysTiers'), sysStars = $('#sysStars');
  sysTiers.innerHTML = TIERS.map((t) => `<button class="chip" type="button" data-t="${t.key}" style="background:${t.c};color:${t.ink}" aria-pressed="false">${t.name} <span style="opacity:.75">${t.range}</span></button>`).join('');
  sysStars.innerHTML = [1, 2, 3, 4, 5, 6].map((n) => `<button class="num-btn" type="button" data-n="${n}" aria-pressed="false" aria-label="${n} Sterne">${n}</button>`).join('');
  const drawSys = (pop) => {
    const t = T(sys.tier);
    sysSeal.innerHTML = round({ tier: t, n: sys.n, type: 'RESIN RATED', look: 'full', live: true });
    RRlive(sysSeal);
    $('#sysName').innerHTML = `<span style="color:${t.tx}">${t.name} Label</span> ${sys.n} Star`;
    $('#sysSub').textContent = `Qualität ${t.range} von 10 · Reinheit ${sys.n} von 6`;
    sysTiers.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === sys.tier)));
    sysStars.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === sys.n)));
    if (pop) { sysSeal.classList.add('pop'); setTimeout(() => sysSeal.classList.remove('pop'), 180); }
  };
  sysTiers.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sys.tier = b.dataset.t; drawSys(true); } });
  sysStars.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sys.n = +b.dataset.n; drawSys(true); } });
  drawSys(false);

  /* ---------- Gestapelte Label-Karten ---------- */
  const ex = { pink: [6, 'ICE WATER'], purple: [5, 'DRY SIFT'], blue: [4, 'TRADITIONAL'], green: [3, 'DRY SIFT'], yellow: [2, 'TRADITIONAL'] };
  $('#stack').innerHTML = TIERS.map((t, i) => `
    <article class="tcard" style="--i:${i};--c:${t.c};--k:${t.ink}" aria-label="${t.name} Label, ${t.range} Punkte">
      ${holoLayer(t, 0.42)}
      <div>
        <div class="t-top"><span>Label ${String(i + 1).padStart(2, '0')} / 05</span><span>${t.range} Punkte</span></div>
        <h3 class="w t-name">${t.name}</h3>
        <div class="w t-sub">Label · ${esc(t.word)}</div>
        <dl>
          <div><dt>Geruch</dt><dd>${esc(t.smell)}</dd></div>
          <div><dt>Geschmack</dt><dd>${esc(t.taste)}</dd></div>
          <div><dt>Frische</dt><dd>${esc(t.fresh)}</dd></div>
          <div><dt>Konsistenz</dt><dd>${esc(t.cons)}</dd></div>
        </dl>
      </div>
      <div class="t-art">${round({ tier: t, n: ex[t.key][0], type: ex[t.key][1], look: 'black', live: true })}</div>
    </article>`).join('');

  /* ---------- Reinheit ---------- */
  const pur = $('#pur');
  const drawPur = (k) => {
    pur.innerHTML = PURITY[k].map((r) => `<div class="pur-row">${star({ n: r.n, cls: 'mini-star' })}<div><b>${esc(r.melt)}</b></div><span>${esc(r.look)}</span></div>`).join('');
    document.querySelectorAll('[data-pur]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pur === k)));
  };
  document.querySelectorAll('[data-pur]').forEach((b) => b.addEventListener('click', () => drawPur(b.dataset.pur)));
  drawPur('sift');

  /* ---------- Sorten-Matrix ---------- */
  const mx = $('#mx'), mxTabs = $('#mxTabs');
  const groups = Object.entries(SORTS);
  mxTabs.innerHTML = groups.map(([k, g], i) => `<button type="button" data-g="${k}" aria-pressed="${i === 0}">${esc(g.title)} · ${esc(g.sub)}</button>`).join('');
  const drawMx = (k) => {
    const g = SORTS[k], trad = k === 'trad';
    const head = `<div class="mx-row"><span class="lbl eyebrow" style="letter-spacing:.14em">Sorte</span><div class="cells">${[1, 2, 3, 4, 5, 6].map((n) => `<b>${n}</b>`).join('')}</div></div>`;
    const rows = g.rows.map(([a, b, tp, s]) => {
      s = s || [];
      const cells = [1, 2, 3, 4, 5, 6].map((n) => `<i class="${tp.includes(n) ? 't' : s.includes(n) ? 's' : trad && n === 6 ? 'x' : ''}"></i>`).join('');
      const aria = `${a}: typisch ${tp.join(', ')}${s.length ? ', selten ' + s.join(', ') : ''}`;
      return `<div class="mx-row"><div><span class="nm">${esc(a)}</span><span class="ds">${esc(b)}</span></div><div class="cells" role="img" aria-label="${esc(aria)}">${cells}</div></div>`;
    }).join('');
    mx.classList.add('anim');
    mx.innerHTML = head + rows;
    requestAnimationFrame(() => requestAnimationFrame(() => mx.classList.remove('anim')));
    mxTabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === k)));
  };
  mxTabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) drawMx(b.dataset.g); });
  drawMx('dry');

  /* ---------- Formate ---------- */
  const fmt = $('#fmt');
  const drawFmt = (look) => {
    fmt.innerHTML =
      `<figure><div class="art">${round({ tier: T('pink'), n: 6, type: 'ICE WATER', look })}</div><figcaption><b>Rund</b><span>Deckel, Gläser</span></figcaption></figure>` +
      `<figure><div class="art">${square({ tier: T('purple'), n: 5, type: 'DRY SIFT', look })}</div><figcaption><b>Eckig</b><span>Tüten, Boxen</span></figcaption></figure>` +
      `<figure class="wide"><div class="art">${pill({ tier: T('blue'), n: 4, type: 'TRADITIONAL', look })}${pill({ tier: T('yellow'), n: 2, type: 'DRY SIFT', look })}</div><figcaption><b>Pill</b><span>Schmale Flächen</span></figcaption></figure>` +
      `<figure class="wide"><div class="art">${label({ tier: T('green'), n: 3, type: 'DRY SIFT', look })}</div><figcaption><b>Label</b><span>Alles auf einen Blick</span></figcaption></figure>` +
      `<figure class="wide"><div class="art">${label({ tier: T('pink'), n: 6, type: 'ICE WATER', look, code: 'RR-2026-0047' })}</div><figcaption><b>Label mit Prüfnummer</b><span>Offiziell und verifizierbar</span></figcaption></figure>`;
    document.querySelectorAll('#lookSeg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === look)));
  };
  $('#lookSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) drawFmt(b.dataset.look); });
  drawFmt('full');

  /* ---------- Studien ---------- */
  const SRC = [
    { stat: '0', t: 'feste Definition für low, mid und high grade', d: 'Forschende stellen 2025 fest, dass Qualitätsstufen bei Cannabis bisher nicht festgelegt sind, und schlagen Kriterien jenseits von THC vor. Genau diese Lücke füllt ein festes Label.', s: 'Isaacson et al. · PLOS ONE 2025', u: 'https://doi.org/10.1371/journal.pone.0335125' },
    { stat: '≈ 70 %', t: 'der Proben hatten deutlich weniger THC als angegeben', d: 'Im Labor lagen rund 70 % der Proben mehr als 15 % unter dem Wert auf dem Etikett. Angaben der Verkäufer reichen nicht, es braucht eine unabhängige Bewertung.', s: 'Schwabe et al. · PLOS ONE 2023', u: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0282396' },
    { stat: '≈ 90.000', t: 'Proben zeigen: Sortennamen sagen wenig', d: 'Gängige Bezeichnungen wie Indica oder Sativa passten nicht zuverlässig zur tatsächlichen Chemie. Ein Label muss auf einer Prüfung beruhen, nicht auf einem Namen.', s: 'Smith et al. · PLOS ONE 2022', u: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0267498' },
    { stat: 'Aroma', t: 'sagt die Erfahrung voraus, THC nicht', d: 'Angenehmer Geruch hing mit angenehmer Wirkung zusammen, THC-Gehalt und Menge nicht. Darum bestehen 6 der 10 Qualitätspunkte aus Geruch und Geschmack.', s: 'Plumb et al. · Psychoactives 2022', u: 'https://www.mdpi.com/2813-1851/1/2/8' },
    { stat: '120+', t: 'Terpene entstehen in den Harzdrüsen', d: 'Wirkstoffe und Aroma sitzen vor allem in den Harzköpfen. Je weniger Pflanzenmaterial im Hash, desto reiner. Genau das zeigt die Zahl im Stern.', s: 'Tanney et al. · Frontiers in Plant Science 2021', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8488169' },
    { stat: '>50 %', t: 'Terpenverlust nach 12 Monaten Lagerung', d: 'Aroma geht beim Lagern schneller verloren als Wirkstoff. Frische ist deshalb ein eigenes Kriterium.', s: 'Milay et al. · Frontiers in Plant Science 2020', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7593247' },
    { stat: '2×', t: 'so viele Treffer mit Ampelfarben wie mit THC-Zahlen', d: 'Mit einem Farbsystem erkannten zwei Drittel der Befragten das stärkere Produkt, mit reinen Zahlen nur 33 %. Farben versteht man schneller als Prozentwerte.', s: 'Leos-Toro et al. · Drug and Alcohol Dependence 2020', u: 'https://uwaterloo.ca/news/news/few-consumers-understand-thc-levels-cannabis-edibles' },
    { stat: '+18 %', t: 'mehr Menschen wählen das bessere Produkt mit Label', d: 'Eine Meta-Analyse randomisierter Studien zu Lebensmittel-Labels fand diesen Effekt. Labels, die direkt bewerten, etwa mit Ampelfarben, wirkten tendenziell stärker.', s: 'Cecchini & Warin · Obesity Reviews 2016', u: 'https://doi.org/10.1111/obr.12364' }
  ];
  $('#src').innerHTML = SRC.map((r, i) => `<a class="card spot rv" style="--d:${(i % 2) * 0.08}s" href="${r.u}" target="_blank" rel="noopener"><span class="w stat holo">${esc(r.stat)}</span><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><small>${esc(r.s)} ↗</small></a>`).join('');

  RRlive($('#stack'));

  /* ---------- Siegel prüfen ---------- */
  const vOut = $('#vOut'), vCode = $('#vCode');
  $('#vSamples').innerHTML = Object.keys(REGISTRY).map((k) => `<button type="button" class="code-chip" data-code="${esc(k)}">${esc(k)}</button>`).join('');
  const verify = (raw) => {
    const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    const r = Object.prototype.hasOwnProperty.call(REGISTRY, code) ? REGISTRY[code] : null;
    if (!r) {
      vOut.innerHTML = `<div class="v-card bad"><div class="v-info"><span class="v-badge bad">Nicht im Register</span><h3 class="w">${esc(code || 'Keine Nummer')}</h3><p>Diese Prüfnummer kennen wir nicht. Das Label könnte nachgemacht sein. Prüf die Schreibweise oder frag beim Anbieter nach.</p></div></div>`;
      return;
    }
    const t = T(r.tier), ty = TYPES.find((x) => x.id === r.type);
    const rows = [['Prüfnummer', code], ['Geprüft am', r.date], ['Ort', r.city], ['Hash-Art', ty.name], ['Sorte', r.sort], ['Qualität', `${r.q}/10 · ${t.word}`], ['Reinheit', `${r.n} von ${ty.max}`]];
    vOut.innerHTML = `<div class="v-card ok"><div class="v-art">${label({ tier: t, n: r.n, type: ty.ring, look: 'full', code, live: true })}</div>` +
      `<div class="v-info"><span class="v-badge">Echt · im Register</span><h3 class="w"><span style="color:${t.tx}">${t.name} Label</span> ${r.n} Star</h3>` +
      `<dl>${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></div>`;
    RRlive(vOut);
  };
  $('#vForm').addEventListener('submit', (e) => { e.preventDefault(); verify(vCode.value); });
  $('#vSamples').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { vCode.value = b.dataset.code; verify(b.dataset.code); } });

  /* ---------- Anfrage ---------- */
  const form = $('#reqForm'), out = $('#reqOut');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form), get = (k) => String(f.get(k) || '').trim();
    const errs = [];
    if (!get('name')) errs.push('Name oder Alias');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('mail'))) errs.push('gültige E-Mail');
    if (!get('type')) errs.push('Hash-Art');
    if (!f.get('adult')) errs.push('Bestätigung ab 18');
    form.querySelectorAll('[name]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (errs.length) {
      out.innerHTML = `<p class="f-err">Bitte ergänzen: ${errs.map(esc).join(', ')}.</p>`;
      const first = form.querySelector(!get('name') ? '[name=name]' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('mail')) ? '[name=mail]' : !get('type') ? '[name=type]' : '[name=adult]');
      if (first) { first.setAttribute('aria-invalid', 'true'); first.focus(); }
      return;
    }
    const body = [`Name: ${get('name')}`, `E-Mail: ${get('mail')}`, `Hash-Art: ${get('type')}`, `Sorte: ${get('sort') || '-'}`, `Anzahl Proben: ${get('count')}`, `Stadt: ${get('city') || '-'}`, '', get('msg')].join('\n').trim();
    const href = `mailto:${CONTACT}?subject=${encodeURIComponent('Bewertungsanfrage: ' + get('type'))}&body=${encodeURIComponent(body)}`;
    out.innerHTML = `<div class="f-ok"><b class="w">Anfrage vorbereitet.</b><p>Dein Mailprogramm öffnet sich. Falls nicht, schreib an <span class="mono">${esc(CONTACT)}</span> und kopiere diesen Text:</p><pre>${esc(body)}</pre><button type="button" class="btn btn-ghost btn-sm" id="reqCopy">Text kopieren</button></div>`;
    $('#reqCopy').addEventListener('click', () => {
      const done = () => RRtoast('Text kopiert');
      if (navigator.clipboard) navigator.clipboard.writeText(body).then(done, () => RRtoast('Kopieren nicht möglich'));
    });
    try { window.location.href = href; } catch (err) { /* Vorschau ohne Mailprogramm */ }
  });

  RRreveal();
})();
