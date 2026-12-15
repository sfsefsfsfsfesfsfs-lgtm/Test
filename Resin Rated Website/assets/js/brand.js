/* Resin Rated: Daten der Marke und Siegel-Renderer (Rund, Eckig, Pill, Label). Kein Build, keine Abhängigkeiten. */
(function () {
  'use strict';

  /* Stern: 5 Zacken, 12° kursiv. Schatten: exakter Schweif 44 Einheiten gerade nach links. */
  const k = Math.tan(12 * Math.PI / 180), P = [];
  for (let i = 0; i < 5; i++) {
    const a = (-90 + 72 * i) * Math.PI / 180, b = (-54 + 72 * i) * Math.PI / 180;
    for (const [R, t] of [[72, a], [31, b]]) { const x = R * Math.cos(t), y = R * Math.sin(t); P.push([x - k * y, y]); }
  }
  const f = (n) => n.toFixed(2);
  const STAR = P.map((q) => f(q[0]) + ',' + f(q[1])).join(' ');
  const area = (pg) => pg.reduce((s, q, i) => { const r = pg[(i + 1) % pg.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0);
  const parts = [P.map((q) => [q[0] - 44, q[1]])];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; parts.push([a, b, [b[0] - 44, b[1]], [a[0] - 44, a[1]]]); }
  const SHADOW = parts.map((pg) => (area(pg) < 0 ? pg.slice().reverse() : pg))
    .map((pg) => 'M' + pg.map((q) => f(q[0]) + ',' + f(q[1])).join(' L') + ' Z').join(' ');

  const mix = (h, t) => '#' + [1, 3, 5].map((j) => { const x = parseInt(h.substr(j, 2), 16); return Math.round(x + (255 - x) * t).toString(16).padStart(2, '0'); }).join('');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let n = 0;
  const uid = () => 'rr' + (++n);
  const FONT = 'font-family="Archivo, Arial, sans-serif" font-style="italic"';
  const REDUCE = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Handy und Touch: Metall statisch, damit das Scrollen flüssig bleibt. */
  const LITE = typeof matchMedia === 'function' && matchMedia('(max-width: 820px), (hover: none)').matches;

  /* ---------- Daten ---------- */
  const TIERS = [
    { key: 'pink', name: 'PINK', word: 'Außergewöhnlich', range: '9–10', min: 9, c: '#FF1FB4', ink: '#0A0A0A', tx: '#FF1FB4', nOn: '#0A0A0A', shC: '#C2008C', shB: '#8A0060',
      smell: 'Intensiv und vielschichtig, sofort im Raum', taste: 'Voll, süß-würzig, bleibt lange', fresh: 'Frisch, glänzend, aromatisch', cons: 'Geschmeidig, wird schnell weich' },
    { key: 'purple', name: 'PURPLE', word: 'Sehr gut', range: '7–8', min: 7, c: '#B32BFF', ink: '#FFFFFF', tx: '#B32BFF', nOn: '#FFFFFF', shC: '#7A14C2', shB: '#4E0E96',
      smell: 'Stark und klar', taste: 'Angenehm und rund', fresh: 'Frisch', cons: 'Weich bis leicht fest' },
    { key: 'blue', name: 'BLUE', word: 'Gut', range: '5–6', min: 5, c: '#1648D8', ink: '#FFFFFF', tx: '#4F7DFF', nOn: '#FFFFFF', shC: '#0B2C8F', shB: '#0C2775',
      smell: 'Gut wahrnehmbar, eher einfach', taste: 'Angenehm, etwas flach', fresh: 'Okay, leicht angetrocknet', cons: 'Fest, noch formbar' },
    { key: 'green', name: 'GREEN', word: 'Okay', range: '3–4', min: 3, c: '#00D84A', ink: '#0A0A0A', tx: '#00D84A', nOn: '#0A0A0A', shC: '#00983A', shB: '#006B24',
      smell: 'Schwach', taste: 'Flach, leicht kratzig', fresh: 'Etwas trocken', cons: 'Hart oder krümelig' },
    { key: 'yellow', name: 'YELLOW', word: 'Schwach', range: '0–2', min: 0, c: '#FFD60A', ink: '#0A0A0A', tx: '#FFD60A', nOn: '#0A0A0A', shC: '#DDA800', shB: '#8A6A00',
      smell: 'Kaum, muffig oder fremd', taste: 'Kratzig, wenig Aroma', fresh: 'Alt und trocken', cons: 'Sehr hart oder staubig' }
  ];
  const GREY = { key: 'none', name: '', c: '#242424', ink: '#8C8C8C', tx: '#8C8C8C', nOn: '#8C8C8C', shC: '#3A3A3A', shB: '#3A3A3A' };
  const tierOf = (q) => (q === null || q === undefined ? null : TIERS.find((t) => q >= t.min));

  const TYPES = [
    { id: 'ice', name: 'Ice Water', ring: 'ICE WATER', scale: 'sift', max: 6, groups: ['iceQ', 'iceT'] },
    { id: 'dry', name: 'Dry Sift', ring: 'DRY SIFT', scale: 'sift', max: 6, groups: ['dry'] },
    { id: 'trad', name: 'Traditional', ring: 'TRADITIONAL', scale: 'trad', max: 5, groups: ['trad'] }
  ];

  const PURITY = {
    sift: [
      { n: 6, melt: 'Schmilzt komplett zu klarem Öl, kein Rückstand', look: 'Hell blond bis gold, fein und sandig, nur Harzköpfe' },
      { n: 5, melt: 'Schmilzt fast komplett, kaum Rückstand', look: 'Hell, fast kein Pflanzenmaterial' },
      { n: 4, melt: 'Schmilzt und blubbert, leichter Rückstand', look: 'Gold bis hellbraun, wenig Pflanzenmaterial' },
      { n: 3, melt: 'Schmilzt teilweise, deutlicher Rückstand', look: 'Braun, sichtbar Pflanzenmaterial' },
      { n: 2, melt: 'Schmilzt kaum, viel Pflanzenmaterial', look: 'Dunkel oder grünlich, viel Pflanze' },
      { n: 1, melt: 'Schmilzt nicht, verkohlt', look: 'Grün-braun und matt' }
    ],
    trad: [
      { n: 5, melt: 'Weich und klebrig, innen dunkel glänzend', look: 'Starker Duft beim Aufbrechen' },
      { n: 4, melt: 'Geschmeidig, gut formbar', look: 'Klarer Duft, gleichmäßige Farbe' },
      { n: 3, melt: 'Fest, lässt sich noch brechen und formen', look: 'Duft erkennbar' },
      { n: 2, melt: 'Hart oder bröselig', look: 'Wenig Duft' },
      { n: 1, melt: 'Sehr hart und dumpf', look: 'Sichtbar Pflanzenmaterial' }
    ]
  };

  const CRIT = [
    { id: 'smell', name: 'Geruch', l: ['Kaum oder unangenehm', 'Schwach', 'Gut', 'Intensiv, vielschichtig'] },
    { id: 'taste', name: 'Geschmack', l: ['Kratzig', 'Flach', 'Angenehm', 'Voll, lange im Mund'] },
    { id: 'fresh', name: 'Frische', l: ['Alt, trocken', 'Okay', 'Frisch'] },
    { id: 'cons', name: 'Konsistenz', l: ['Hart oder bröselig', 'Okay', 'Geschmeidig'] }
  ];

  /* Erwartete Stufe nach Sorte: [Name, Beschreibung, typisch, selten möglich] */
  const SORTS = {
    dry: { title: 'Dry Sift', sub: 'Trocken gesiebt', rows: [
      ['Food Grade', 'Kief, Grinder-Reste', [1, 2]], ['Standard Dry', 'Commercial', [2, 3]], ['Zero Dry', '0, Marokko', [3, 4]],
      ['Double Zero', '00', [3, 4], [5]], ['Hand-Sifted', 'Hand Sift, Flat Screen', [4, 5]], ['Static Sift', 'Static Tech, Static Dry', [5], [6]],
      ['Plasma Static', 'Besonders sauberes Static', [5, 6]]] },
    iceQ: { title: 'Ice Water', sub: 'Qualitätsstufe', rows: [
      ['Food Grade', 'Cooking Grade, No Melt', [1, 2]], ['Half Melt', 'Ice Water Hash, 3–4 Star', [3, 4]],
      ['Near Full Melt', '5 Star', [5]], ['Full Melt', '6 Star, Dab Grade', [6]]] },
    iceT: { title: 'Ice Water', sub: 'Produkttyp', rows: [
      ['Dried & Cured', 'D&C, aus getrocknetem Material', [3, 4], [5]], ['Fresh Frozen', 'FF, frisch eingefroren, mehr Terpene', [4, 5], [6]],
      ['WPFF', 'Whole Plant Fresh Frozen', [4, 5], [6]], ['Micron 73–120', 'Mikrometer, Full-Melt-Fraktion', [5, 6]],
      ['Micron 25–45 / 160+', 'Mikrometer, Randfraktionen', [2, 3, 4]]] },
    trad: { title: 'Traditional', sub: 'Gepresst', rows: [
      ['Pollen / Polm', 'Marokko, gepresst', [1, 2, 3]], ['Beldia / Marokkaner', 'Klassisch gepresst', [2, 3]],
      ['Afghane / Libanese', 'Geknetet, gereift', [2, 3, 4]], ['Charas', 'Handgerieben, Indien/Nepal', [2, 3, 4], [5]],
      ['Temple Ball', 'Gerollt, gereift', [3, 4], [5]]] }
  };

  /* ---------- Bausteine ---------- */
  const mark = (o) =>
    `<path d="${SHADOW}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>` +
    `<polygon points="${STAR}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>` +
    `<path d="${SHADOW}" fill="${o.sh}" stroke="${o.sh}" stroke-width="3" stroke-linejoin="round"/>` +
    `<polygon points="${STAR}" fill="${o.sf}" stroke="${o.sf}" stroke-width="3" stroke-linejoin="round"/>` +
    (o.n !== undefined && o.n !== null && o.n !== '' ? `<text y="${o.fs ? Math.round(o.fs * 0.34) : 19}" text-anchor="middle" ${FONT} font-weight="900" font-size="${o.fs || 56}" fill="${o.nf}">${esc(o.n)}</text>` : '');

  const colors = (t, look) => look === 'black'
    ? { bg: '#0A0A0A', edge: '#2E2E2E', sf: t.c, nf: t.nOn, sh: t.shB, t1: 'holo', t2: '#FFFFFF', t3: '#8C8C8C', t3o: 1, pat: 0 }
    : { bg: t.c, edge: t.c, sf: '#0A0A0A', nf: t.tx, sh: t.shC, t1: t.ink, t2: t.ink, t3: t.ink, t3o: 0.6, pat: 0.26 };

  const PAT_W = 131.7;
  const patText = (x, y) => `<text x="${x}" y="${y}" ${FONT} font-weight="900" font-size="11" letter-spacing="1.6" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round" paint-order="stroke">RESIN RATED</text>`;
  /* Flüssiges Metall: Chrom-Verlauf, von Rauschen verzerrt, mit Glanzlicht. live = animiert. */
  const chromeStops = (t) => {
    const tint = t.key === 'none' ? '#9AA3AD' : mix(t.c, 0.45);
    return [['0', '#FFFFFF'], ['.1', '#C9D1DA'], ['.19', '#6F7884'], ['.28', '#F4F7FA'], ['.38', tint], ['.47', '#D9F8FF'], ['.56', '#8E98A4'],
      ['.65', '#FFF3C4'], ['.74', '#F3D6FF'], ['.84', '#AEB6C0'], ['.92', '#FFFFFF'], ['1', '#C9D1DA']]
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  };
  const defs = (W, H, u, t, shape, live) => {
    const anim = live && !REDUCE && !LITE;
    const tint = t.key === 'none' ? '#444444' : mix(t.c, 0.55);
    const span = Math.max(W, H) * 0.34;
    return `<defs>` +
      `<linearGradient id="${u}h" gradientUnits="objectBoundingBox" x1="0" y1="1" x2="1" y2="0" spreadMethod="reflect">${chromeStops(t)}` +
      (anim ? `<animateTransform attributeName="gradientTransform" type="translate" values="0 0;.5 -.5;0 0" dur="9s" repeatCount="indefinite"/>` : '') + `</linearGradient>` +
      `<linearGradient id="${u}c" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="${span}" y2="${H - span}" spreadMethod="reflect">${chromeStops(t)}` +
      (anim ? `<animateTransform attributeName="gradientTransform" type="translate" values="0 0;${span} ${-span};0 0" dur="11s" repeatCount="indefinite"/>` : '') + `</linearGradient>` +
      `<filter id="${u}f" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="${(2.6 / W).toFixed(4)} ${(3.8 / H).toFixed(4)}" numOctaves="2" seed="7" result="n">` +
      (anim ? `<animate attributeName="baseFrequency" dur="17s" values="${(2.6 / W).toFixed(4)} ${(3.8 / H).toFixed(4)};${(3.9 / W).toFixed(4)} ${(2.4 / H).toFixed(4)};${(2.6 / W).toFixed(4)} ${(3.8 / H).toFixed(4)}" repeatCount="indefinite"/>` : '') +
      `</feTurbulence>` +
      `<feDisplacementMap in="SourceGraphic" in2="n" scale="${Math.round(Math.min(W, H) * 0.22)}" xChannelSelector="R" yChannelSelector="B" result="d"/>` +
      `<feSpecularLighting in="n" surfaceScale="6" specularConstant="1.05" specularExponent="24" lighting-color="#FFFFFF" result="s"><feDistantLight class="rr-light" azimuth="225" elevation="46"/></feSpecularLighting>` +
      `<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>` +
      `<feComposite in="d" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1.25" k4="0"/></filter>` +
      `<pattern id="${u}p" patternUnits="userSpaceOnUse" width="${PAT_W}" height="44" patternTransform="rotate(-32)">${patText(0, 15)}${patText(-PAT_W / 2, 37)}${patText(PAT_W / 2, 37)}</pattern>` +
      `<mask id="${u}m"><rect width="${W}" height="${H}" fill="url(#${u}p)"/></mask>` +
      `<clipPath id="${u}k">${shape}</clipPath></defs>`;
  };
  /* Folie über der Fläche: flüssige Metall-Buchstaben plus Lichtband */
  const foil = (u, W, H, c, t) => (c.pat && t.key !== 'none'
    ? `<g clip-path="url(#${u}k)"><g mask="url(#${u}m)" opacity=".72"><rect width="${W}" height="${H}" fill="url(#${u}c)" filter="url(#${u}f)"/></g>` +
      `<rect width="${W}" height="${H}" fill="url(#${u}c)" opacity=".16" style="mix-blend-mode:overlay"/></g>`
    : '');
  const fill1 = (c, u) => (c.t1 === 'holo' ? `url(#${u}h)` : c.t1);
  const ariaOf = (a, nn, t) => [a, nn && nn !== '?' ? nn + ' Star' : '', t || ''].filter(Boolean).join(' ').replace(/\s+/g, ' ');
  const svgOpen = (w, h, label, cls) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" class="${cls || 'sticker'}">`;

  /* ---------- Formate ---------- */
  function round(o) {
    const t = o.tier || GREY, c = colors(t, o.look), u = uid();
    const top = o.top || (o.tier ? t.name + ' LABEL' : 'RESIN RATED');
    const bot = o.bottom !== undefined ? o.bottom : (o.type || '');
    return svgOpen(240, 240, o.aria || ariaOf(top, o.n, bot), o.cls) + defs(240, 240, u, t, '<circle cx="120" cy="120" r="118.5"/>', o.live) +
      `<defs><path id="${u}a" d="M 22.7,120 A 97.3,97.3 0 0 1 217.3,120"/><path id="${u}b" d="M 9,120 A 111,111 0 0 0 231,120"/></defs>` +
      `<circle cx="120" cy="120" r="119.25" fill="${c.bg}" stroke="${c.edge}" stroke-width="1.5"/>` +
      foil(u, 240, 240, c, t) +
      `<g transform="translate(136.4 120.5) scale(.95)">${mark({ sh: c.sh, sf: c.sf, n: o.n, nf: c.nf })}</g>` +
      `<text ${FONT} font-weight="900" font-size="20" letter-spacing="2" fill="${fill1(c, u)}"><textPath href="#${u}a" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text>` +
      `<text ${FONT} font-weight="800" font-size="18" letter-spacing="2.5" fill="${c.t2}"><textPath href="#${u}b" startOffset="50%" text-anchor="middle">${esc(bot)}</textPath></text></svg>`;
  }

  function square(o) {
    const t = o.tier || GREY, c = colors(t, o.look), u = uid();
    const name = o.tier ? t.name : 'OFFEN';
    return svgOpen(240, 240, o.aria || ariaOf(name + ' LABEL', o.n, o.type), o.cls) + defs(240, 240, u, t, '<rect x="1.5" y="1.5" width="237" height="237" rx="29"/>', o.live) +
      `<rect x=".75" y=".75" width="238.5" height="238.5" rx="30" fill="${c.bg}" stroke="${c.edge}" stroke-width="1.5"/>` +
      foil(u, 240, 240, c, t) +
      `<g transform="translate(134.9 91.7) scale(.86)">${mark({ sh: c.sh, sf: c.sf, n: o.n, nf: c.nf })}</g>` +
      `<text x="120" y="190.8" text-anchor="middle" ${FONT} font-weight="900" font-size="40" letter-spacing="-1" fill="${fill1(c, u)}">${esc(name)}</text>` +
      `<text x="121" y="215.5" text-anchor="middle" ${FONT} font-weight="800" font-size="17" letter-spacing="3" fill="${c.t2}">${esc(o.type || '')}</text></svg>`;
  }

  function pill(o) {
    const t = o.tier || GREY, c = colors(t, o.look), u = uid();
    const name = o.tier ? t.name : 'OFFEN';
    return svgOpen(480, 140, o.aria || ariaOf(name + ' LABEL', o.n, o.type), o.cls) + defs(480, 140, u, t, '<rect x="1.5" y="1.5" width="477" height="137" rx="68.5"/>', o.live) +
      `<rect x=".75" y=".75" width="478.5" height="138.5" rx="69.25" fill="${c.bg}" stroke="${c.edge}" stroke-width="1.5"/>` +
      foil(u, 480, 140, c, t) +
      `<g transform="translate(110 74.5) scale(.66)">${mark({ sh: c.sh, sf: c.sf, n: o.n, nf: c.nf })}</g>` +
      `<text x="186" y="76" ${FONT} font-weight="900" font-size="54" letter-spacing="-1" fill="${fill1(c, u)}">${esc(name)}</text>` +
      `<text x="188" y="101" ${FONT} font-weight="800" font-size="19" letter-spacing="1.5" fill="${c.t2}">${esc('LABEL' + (o.type ? ' · ' + o.type : ''))}</text></svg>`;
  }

  function label(o) {
    const t = o.tier || GREY, c = colors(t, o.look), u = uid();
    const name = o.tier ? t.name : 'OFFEN';
    const real = o.n && o.n !== '?';
    const spec = [o.type || '', real ? o.n + ' STAR' : ''].filter(Boolean).join(' · ');
    return svgOpen(540, 210, o.aria || ariaOf(name + ' LABEL', o.n, o.type), o.cls) + defs(540, 210, u, t, '<rect x="1.5" y="1.5" width="537" height="207" rx="21"/>', o.live) +
      `<rect x=".75" y=".75" width="538.5" height="208.5" rx="22" fill="${c.bg}" stroke="${c.edge}" stroke-width="1.5"/>` +
      foil(u, 540, 210, c, t) +
      `<g transform="translate(127.4 111.3) scale(.92)">${mark({ sh: c.sh, sf: c.sf, n: o.n, nf: c.nf })}</g>` +
      `<text x="222" y="88.4" ${FONT} font-weight="900" font-size="62" letter-spacing="-1.2" fill="${fill1(c, u)}">${esc(name)}</text>` +
      `<text x="224" y="113.5" ${FONT} font-weight="900" font-size="22" letter-spacing="7" fill="${c.t2}">LABEL</text>` +
      `<text x="222" y="141.9" ${FONT} font-weight="900" font-size="21" letter-spacing=".5" fill="${c.t2}">${esc(spec)}</text>` +
      (o.code
        ? `<text x="224" y="164.2" ${FONT} font-weight="800" font-size="13" letter-spacing="2" fill="${c.t3}" fill-opacity="${c.t3o}">RESIN RATED · ${esc(o.code)}</text></svg>`
        : `<text x="224" y="164.2" ${FONT} font-weight="800" font-size="15" letter-spacing="4" fill="${c.t3}" fill-opacity="${c.t3o}">RESIN RATED</text></svg>`);
  }

  /* Kleiner Stern mit Zahl, z. B. für Listen. look: 'mono' (schwarz/weiß) oder ein Tier */
  function star(o) {
    const t = o.tier, sh = t ? t.shB : '#3A3A3A', sf = t ? t.c : '#0A0A0A', nf = t ? t.nOn : '#FFFFFF';
    return `<svg viewBox="-124 -88 214 164" role="img" aria-label="${esc(o.aria || (o.n ? o.n + ' Sterne' : 'Stern'))}" class="${o.cls || 'mini-star'}">${mark({ sh, sf, n: o.n, nf, fs: 62 })}</svg>`;
  }

  /* Logo-Zeichen: Stern mit R */
  function logo(cls) {
    return `<svg viewBox="-124 -88 214 164" aria-hidden="true" class="${cls || 'logo-mark'}">${mark({ sh: '#8A0060', sf: '#FF1FB4', n: 'R', nf: '#0A0A0A', fs: 60 })}</svg>`;
  }

  /* Holo-Muster als Hintergrund für beliebige Flächen (füllt das Elternelement) */
  function holoLayer(t, op) {
    const u = uid(), W = 1200, H = 700;
    return `<svg class="holo-layer" aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
      defs(W, H, u, t, `<rect width="${W}" height="${H}"/>`, false).replace(`patternTransform="rotate(-32)">`, `patternTransform="rotate(-32) scale(1.5)">`) +
      `<g mask="url(#${u}m)" opacity="${op || 0.5}"><rect width="${W}" height="${H}" fill="url(#${u}c)" filter="url(#${u}f)"/></g>` +
      `<rect width="${W}" height="${H}" fill="url(#${u}c)" opacity=".12" style="mix-blend-mode:overlay"/></svg>`;
  }

  /* Prüfregister: BEISPIELDATEN zum Testen der Siegel-Prüfung. Hier echte Bewertungen eintragen. */
  const REGISTRY = {
    'RR-2026-0047': { tier: 'pink', n: 6, type: 'ice', sort: 'Full Melt', q: 9, date: '02.12.2026', city: 'Berlin' },
    'RR-2026-0112': { tier: 'purple', n: 5, type: 'dry', sort: 'Static Sift', q: 8, date: '05.12.2026', city: 'Berlin' },
    'RR-2026-0208': { tier: 'blue', n: 4, type: 'trad', sort: 'Charas', q: 6, date: '09.12.2026', city: 'Hamburg' }
  };
  /* Adresse für Bewertungsanfragen: hier deine echte E-Mail eintragen */
  const CONTACT = 'anfrage@deine-domain.de';

  window.RR = { TIERS, GREY, TYPES, PURITY, CRIT, SORTS, REGISTRY, CONTACT, tierOf, round, square, pill, label, star, logo, holoLayer, esc, mix };
})();
