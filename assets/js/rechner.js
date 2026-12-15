/* Kalkulator: Zustand, Eingaben, Ergebnis in 4 Formaten, Reset, Kopieren, Link teilen. */
(function () {
  'use strict';
  const { TYPES, PURITY, CRIT, SORTS, tierOf, round, square, pill, label, esc } = RR;
  const $ = (id) => document.getElementById(id);
  const KEY = 'rr-rechner-v3';
  const F = { round, square, pill, label };
  const blank = () => ({ type: null, sort: null, stars: null, smell: null, taste: null, fresh: null, cons: null });
  const sample = { type: 'ice', sort: 'iceQ:3', stars: 6, smell: 3, taste: 3, fresh: 2, cons: 1 };
  let S, view = { look: 'full', fmt: 'round' };

  /* Zustand als kurzer Code: Art.Sorte.Sterne.G.G.F.K */
  const enc = (s) => [s.type || '', (s.sort || '').replace(':', '-'), s.stars ?? '', s.smell ?? '', s.taste ?? '', s.fresh ?? '', s.cons ?? ''].join('.');
  const dec = (str) => {
    const p = String(str).split('.');
    if (p.length !== 7) return null;
    const num = (v, max) => (v === '' || isNaN(+v) || +v < 0 || +v > max ? null : +v);
    const type = TYPES.some((t) => t.id === p[0]) ? p[0] : null;
    const sort = p[1] && Object.prototype.hasOwnProperty.call(SORTS, p[1].split('-')[0]) ? p[1].replace('-', ':') : null;
    return { type, sort, stars: num(p[2], 6) || null, smell: num(p[3], 3), taste: num(p[4], 3), fresh: num(p[5], 2), cons: num(p[6], 2) };
  };
  const fromHash = () => { const m = location.hash.match(/^#s=([\w.\-]+)/); return m ? dec(m[1]) : null; };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    S = fromHash() || (saved && saved.s) || sample;
    if (saved && saved.v) view = { ...view, ...saved.v };
  } catch (e) { S = fromHash() || sample; }
  S = { ...blank(), ...S };
  /* Werte aus Link oder Speicher prüfen */
  function normalize() {
    const ty = TYPES.find((t) => t.id === S.type);
    if (!ty) { S.type = null; S.sort = null; }
    const st = +S.stars; S.stars = Number.isInteger(st) && st >= 1 && st <= (ty ? ty.max : 6) ? st : null;
    if (S.sort && !(ty && ty.groups.includes(String(S.sort).split(':')[0]) && sortOf())) S.sort = null;
    CRIT.forEach((c) => { const v = +S[c.id]; S[c.id] = S[c.id] !== null && Number.isInteger(v) && v >= 0 && v < c.l.length ? v : null; });
    if (!['round', 'square', 'pill', 'label'].includes(view.fmt)) view.fmt = 'round';
    if (!['full', 'black'].includes(view.look)) view.look = 'full';
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ s: S, v: view })); } catch (e) { /* kein Speicher, egal */ } };

  const typeOf = () => TYPES.find((t) => t.id === S.type) || null;
  const sortOf = () => {
    if (!S.sort) return null;
    const [g, i] = String(S.sort).split(':');
    const grp = Object.prototype.hasOwnProperty.call(SORTS, g) ? SORTS[g] : null, r = grp && grp.rows[+i];
    return r ? { g, name: r[0], typ: r[2], rare: r[3] || [] } : null;
  };
  const quality = () => (CRIT.every((c) => S[c.id] !== null) ? CRIT.reduce((s, c) => s + S[c.id], 0) : null);
  normalize();

  /* ---------- Eingaben ---------- */
  const typeDesc = { ice: 'Mit Eiswasser getrennt', dry: 'Trocken gesiebt', trad: 'Gepresst oder gerieben' };
  function drawInputs() {
    const ty = typeOf(), so = sortOf();
    $('types').innerHTML = TYPES.map((t) => `<button class="opt" type="button" data-type="${t.id}" aria-pressed="${S.type === t.id}"><span class="k">${t.name}</span><small>${typeDesc[t.id]}</small></button>`).join('');

    if (ty) {
      $('sortHint').textContent = 'Wähle die Sorte, wenn du sie kennst. Typische Sterne werden dann markiert.';
      $('sorts').innerHTML = ty.groups.map((g) => (ty.groups.length > 1 ? `<p class="grp">${esc(SORTS[g].sub)}</p>` : '') + SORTS[g].rows.map((r, i) => {
        const id = g + ':' + i, range = r[2].length > 1 ? r[2][0] + '–' + r[2][r[2].length - 1] : r[2][0];
        return `<button class="opt" type="button" data-sort="${id}" aria-pressed="${S.sort === id}">${esc(r[0])}<small>typisch ${range} Sterne</small></button>`;
      }).join('')).join('');
      const sc = PURITY[ty.scale];
      $('purHint').textContent = ty.scale === 'sift' ? 'Schmelztest: eine kleine Probe kurz erhitzen und schauen, was übrig bleibt.' : 'Gepresst: nach Aussehen und Konsistenz beim Aufbrechen, 1 bis 5.';
      $('stars').innerHTML = sc.map((r) => {
        const badge = so ? (so.typ.includes(r.n) ? '<span class="badge">Typisch</span>' : so.rare.includes(r.n) ? '<span class="badge s">Selten</span>' : '') : '';
        return `<button class="opt" type="button" data-stars="${r.n}" aria-pressed="${S.stars === r.n}">${badge}<span class="k">${r.n} Star</span><small>${esc(r.melt)}</small></button>`;
      }).join('');
    } else {
      $('sortHint').textContent = 'Erst Hash-Art wählen. Die Sorte zeigt dir, welche Sterne typisch sind.';
      $('purHint').textContent = 'Erst Hash-Art wählen.';
      $('sorts').innerHTML = ''; $('stars').innerHTML = '';
    }

    $('crit').innerHTML = CRIT.map((c) => `<div><div class="crit-h"><b>${c.name}</b><span>0–${c.l.length - 1} Punkte</span></div><div class="opts" role="group" aria-label="${c.name}" style="--n:${c.l.length}">${c.l.map((l, i) => `<button class="opt" type="button" data-c="${c.id}" data-v="${i}" aria-pressed="${S[c.id] === i}"><span class="k">${i}</span><small>${esc(l)}</small></button>`).join('')}</div></div>`).join('');

    $('s1').classList.toggle('done', !!ty);
    $('s2').classList.toggle('done', !!so);
    $('s3').classList.toggle('done', !!S.stars);
    $('s4').classList.toggle('done', quality() !== null);
  }

  /* ---------- Ergebnis ---------- */
  let label_ = '';
  function drawResult() {
    const ty = typeOf(), q = quality(), tier = tierOf(q), n = S.stars;
    const sum = CRIT.reduce((s, c) => s + (S[c.id] ?? 0), 0), any = CRIT.some((c) => S[c.id] !== null);
    $('qsum').textContent = q === null ? (any ? sum : '–') : q;
    $('qbar').style.width = (any ? sum * 10 : 0) + '%';
    $('qtier').textContent = tier ? tier.name : '';
    $('qtier').style.color = tier ? tier.tx : '';

    const done = ty && n && tier;
    const o = { tier: tier || null, n: n || '?', type: ty ? ty.ring : '', look: view.look, live: true };
    if (!ty && !tier) { o.top = 'RESIN RATED'; o.bottom = 'OFFEN'; }
    $('rArt').innerHTML = F[view.fmt](o);
    $('rArt').classList.toggle('wide', view.fmt === 'pill' || view.fmt === 'label');
    RRlive($('rArt'));
    document.querySelector('.result').style.setProperty('--glow', tier ? tier.c + '55' : 'rgba(255,255,255,.08)');

    if (done) {
      const nm = tier.name[0] + tier.name.slice(1).toLowerCase();
      $('rName').innerHTML = `<span style="color:${tier.tx}">${tier.name} Label</span><br>${n} Star`;
      $('rSub').textContent = `${ty.name}${sortOf() ? ' · ' + sortOf().name : ''} · Qualität ${q}/10 (${tier.word}) · Reinheit ${n}/${ty.max}`;
      label_ = `Schätzung: ${nm} Label ${n} Star · ${ty.name}${sortOf() ? ' (' + sortOf().name + ')' : ''} · Qualität ${q}/10`;
    } else {
      const miss = [!ty && 'Hash-Art', !n && 'Reinheit', q === null && 'Qualität'].filter(Boolean);
      $('rName').textContent = 'Noch offen';
      $('rSub').textContent = 'Fehlt noch: ' + miss.join(', ');
      label_ = '';
    }
    $('copy').disabled = !done; $('share').disabled = !done;
    $('dockArt').innerHTML = round({ tier: tier || null, n: n || '?', type: ty ? ty.ring : '', look: view.look, top: tier ? undefined : 'RESIN RATED', bottom: ty ? undefined : '' });
    $('dockName').innerHTML = done ? `<span style="color:${tier.tx}">${tier.name} Label</span> ${n} Star` : 'Noch offen';
    document.querySelectorAll('#fmtSeg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === view.fmt)));
    document.querySelectorAll('#lookSeg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === view.look)));
  }

  const render = () => { drawInputs(); drawResult(); save(); };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.type) {
      if (S.type !== d.type) { const max = TYPES.find((t) => t.id === d.type).max; S.type = d.type; S.sort = null; if (S.stars > max) S.stars = null; }
    } else if (d.sort) S.sort = S.sort === d.sort ? null : d.sort;
    else if (d.stars) S.stars = +d.stars;
    else if (d.c) S[d.c] = +d.v;
    else if (d.f) view.fmt = d.f;
    else if (d.l) view.look = d.l;
    else if (b.id === 'reset') { S = blank(); RRtoast('Zurückgesetzt'); }
    else if (b.id === 'copy') { copy(label_, 'Ergebnis kopiert'); return; }
    else if (b.id === 'share') { copy(location.origin + location.pathname + '#s=' + enc(S), 'Link kopiert'); return; }
    else return;
    if (location.hash.indexOf('#s=') === 0) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* egal */ } }
    const sel = Object.entries(d).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${v}"]`).join('') || (b.id ? '#' + b.id : '');
    render();
    if (sel) { const nb = document.querySelector('button' + sel); if (nb) nb.focus({ preventScroll: true }); }
  });

  function copy(text, msg) {
    if (!text) return;
    const done = () => RRtoast(msg);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallback(text, done));
    else fallback(text, done);
  }
  function fallback(text, done) {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    if (ok) done(); else RRtoast('Kopieren nicht möglich');
    t.remove();
  }

  addEventListener('hashchange', () => { const h = fromHash(); if (h) { S = { ...blank(), ...h }; normalize(); render(); } });

  /* Dock auf dem Handy zeigt das Ergebnis, wenn die Karte aus dem Bild ist */
  const dock = $('dock');
  if ('IntersectionObserver' in window) {
    dock.inert = true;
    new IntersectionObserver(([en]) => { const show = !en.isIntersecting && en.boundingClientRect.top < 0; dock.classList.toggle('show', show); dock.inert = !show; }, { threshold: 0 }).observe($('result'));
  }

  render();
})();
