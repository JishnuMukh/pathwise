/* global SY, SYM, CO, CM, IT, VIS, SRC, REG, SET, BODY, L */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const rng = (a, b) => (Math.round(a) === Math.round(b) ? money(a) : money(a) + ' – ' + money(b));
    const page = document.body.dataset.page;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- state: the session follows you from page to page and survives a refresh ---------- */
  const DEF_INS = { cp_pcp: 27, cp_uc: 50, cp_er: 0, ded: 1955, coi: 20, oop: 10600 };
  const st = { sex: 'male', view: 'front', region: null, sym: new Set(), sev: 'moderate', dur: 'days', sel: null, pinned: false, set: 'pcp', setTouched: false, cov: 'cash', ft: 'all', ins: { ...DEF_INS }, zip: '', loc: null, places: null, origin: null, note: '' };
  try {
    const s = JSON.parse(sessionStorage.getItem('pw-session') || '{}');
    if (Array.isArray(s.sym)) st.sym = new Set(s.sym.filter((id) => SYM[id]));
    if (s.region && REG[s.region]) st.region = s.region;
    if (s.sel && CM[s.sel]) st.sel = s.sel;
    if (s.sex === 'male' || s.sex === 'female') st.sex = s.sex;
    if (s.view === 'front' || s.view === 'back') st.view = s.view;
    if (['mild', 'moderate', 'severe'].includes(s.sev)) st.sev = s.sev;
    if (['hours', 'days', 'week', 'long'].includes(s.dur)) st.dur = s.dur;
    if (['pcp', 'uc', 'er'].includes(s.set)) st.set = s.set;
    st.pinned = !!s.pinned;
    st.setTouched = !!s.setTouched;
    const p = JSON.parse(localStorage.getItem('pw-prefs') || '{}');
    if (p.ins) Object.keys(DEF_INS).forEach((k) => { if (k in p.ins) st.ins[k] = p.ins[k]; });
    if (p.cov === 'ins' || p.cov === 'cash') st.cov = p.cov;
    if (typeof p.zip === 'string') st.zip = p.zip;
  } catch { /* storage unavailable: start fresh */ }
  function save() {
    try {
      sessionStorage.setItem('pw-session', JSON.stringify({ sym: [...st.sym], region: st.region, sel: st.sel, sex: st.sex, view: st.view, sev: st.sev, dur: st.dur, pinned: st.pinned, set: st.set, setTouched: st.setTouched }));
      localStorage.setItem('pw-prefs', JSON.stringify({ ins: st.ins, cov: st.cov, zip: st.zip }));
    } catch { /* storage unavailable */ }
  }

  /* ---------- ranking and warning signs ---------- */
  function rankAll(flags) {
    const U = [...st.sym];
    if (!U.length) return [];
    const FC = new Set(flags.flatMap((f) => f.c));
    return CO.map((c) => {
      const w = c.s.map((s, i) => (i < 2 ? 2 : 1));
      const tot = w.reduce((a, b) => a + b, 0);
      const hit = c.s.filter((s) => st.sym.has(s));
      if (!hit.length) return null;
      const mw = c.s.reduce((a, s, i) => a + (st.sym.has(s) ? w[i] : 0), 0);
      let sc = 0.55 * (mw / tot) + 0.45 * (hit.length / U.length);
      if (st.region && c.r.includes(st.region)) sc += 0.04;
      if (st.dur === 'long') sc *= c.chr ? 1.15 : 0.92;
      if (st.dur === 'hours') sc *= c.chr ? 0.9 : 1.05;
      if (st.sev === 'severe' && c.care !== 'pcp') sc *= 1.06;
      if (st.sev === 'mild' && c.care === 'er' && !hit.some((s) => SYM[s].lv)) sc *= 0.85;
      const urg = hit.some((s) => SYM[s].lv) || FC.has(c.id);
      if (c.care === 'er' && hit.length < 2 && !urg) return null; // one common symptom isn't enough to suggest an emergency
      return { c, sc: Math.min(sc, 0.99), hit, urg, miss: c.s.filter((s) => !st.sym.has(s)) };
    }).filter((x) => x && (x.sc > 0.18 || x.urg)).sort((a, b) => (b.urg - a.urg) || (b.sc - a.sc));
  }
  // Warning signs. lv: 'call' = call 911, 'er' = go to an ER today, 'today' = get care today.
  // c lists the conditions a combined sign points to, so they rank first.
  function getFlags() {
    const U = st.sym;
    const has = (a) => a.every((x) => U.has(x));
    const any = (a) => a.some((x) => U.has(x));
    const f = [];
    U.forEach((id) => { const s = SYM[id]; if (s.lv) f.push({ lv: s.lv, m: s.msg, c: [] }); });
    if (U.has('chestpain')) {
      if (any(['sob', 'palpitations', 'dizziness', 'nausea'])) f.push({ lv: 'call', m: 'Chest pain with shortness of breath, a racing heart, dizziness or nausea can be a heart attack.', c: ['heart', 'pe'] });
      else if (st.sev === 'severe') f.push({ lv: 'call', m: 'Severe chest pain should be checked in an emergency room now.', c: ['heart'] });
      else if (!U.has('injury')) f.push({ lv: 'er', m: 'New or unexplained chest pain should be checked in an emergency room today.', c: ['heart'] });
    }
    if (has(['fever', 'stiffneck'])) f.push({ lv: 'er', m: 'Fever with a stiff neck can be meningitis. Go to an emergency room now.', c: ['mening'] });
    if (U.has('headinjury') && any(['vomiting', 'confusion'])) f.push({ lv: 'call', m: 'Vomiting or confusion after a head injury needs an emergency room.', c: ['concussion'] });
    if (U.has('legswelling') && any(['sob', 'painbreath'])) f.push({ lv: 'call', m: 'A swollen leg with breathing trouble can mean a clot has reached the lungs.', c: ['pe'] });
    if (U.has('abpain') && st.sev === 'severe') f.push({ lv: 'er', m: 'Severe belly pain should be checked in an emergency room today.', c: ['appy', 'perit'] });
    if (has(['flankpain', 'fever'])) f.push({ lv: 'today', m: 'Side pain with fever can be a kidney infection or infected stone. Get seen today.', c: ['pyelo', 'stone'] });
    if (has(['jointred', 'fever'])) f.push({ lv: 'today', m: 'A hot, swollen joint with fever needs same-day care to rule out infection.', c: ['cell'] });
    return f;
  }
  // "Call 911" warning signs always mean the ER. Same-day signs mean at least urgent care.
  const careFor = (c, flags) => {
    if (flags.some((f) => f.lv === 'call' || f.lv === 'er')) return 'er';
    let k = c ? c.care : 'pcp';
    if ((flags.length || st.sev === 'severe') && k === 'pcp') k = 'uc';
    return k;
  };
  const known = () => st.sym.size > 0 || !!st.sel;
  // Condition names keep their capitals (COVID-19, GERD); only the first letter is lowered mid-sentence.
  const lc = (t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  let F = getFlags();
  let R = rankAll(F);
  if (!(st.pinned && st.sel)) st.sel = R[0] ? R[0].c.id : null;

  /* ---------- costs math ---------- */
  const PLAN = 0.9; // insurer rates average about 90% of hospital cash prices (Wang et al., Health Affairs 2023)
  const RXG = 12;
  const RXB = 36; // average generic and preferred-brand copays (KFF 2026)
  const SK = Object.keys(SRC);
  function lines(c, set) {
    const out = VIS[set].map((v) => ({ n: v.n, d: v.d, lo: v.r[0], hi: v.r[1], k: 'v', s: v.s }));
    if (!c) return out;
    [...(c.t || []), ...(c.x || [])].forEach((id) => {
      const it = IT[id];
      if (it.rx) { out.push({ n: it.n, d: it.d, lo: it.o[0], hi: it.o[1], k: it.otc ? 'otc' : 'rx', brand: it.brand, s: it.s }); return; }
      if (it.at.includes(set)) {
        if (set === 'er' && !it.e) { out.push({ n: it.n, d: 'Usually billed inside the ER facility fee', lo: 0, hi: 0, k: 'inc', s: it.s }); return; }
        const r = set === 'er' ? it.e : it.o;
        out.push({ n: it.n, d: it.d, lo: r[0], hi: r[1], k: 's', later: it.later, s: it.s });
        return;
      }
      if (it.ref) { out.push({ n: it.n, d: 'Referred to an outside imaging center or clinic', lo: it.o[0], hi: it.o[1], k: 's', s: it.s }); return; }
      out.push({ n: it.n, d: 'Usually not offered here', lo: 0, hi: 0, k: 'na' });
    });
    (c.m || []).forEach((m) => out.push({ n: m.n, d: 'Possible, not included in the total', lo: m.r[0], hi: m.r[1], k: 'mb', s: m.s }));
    return out;
  }
  function total(c, set) {
    const Ls = lines(c, set).filter((l) => ['v', 's', 'rx', 'otc'].includes(l.k));
    const I = st.ins;
    const cash = [0, 1].map((j) => Ls.reduce((a, l) => a + (j ? l.hi : l.lo), 0));
    const cp = +I['cp_' + set] || 0;
    const D = +I.ded || 0;
    const co = Math.min(+I.coi || 0, 100) / 100;
    const M = I.oop === '' ? Infinity : (+I.oop || 0);
    const ins = [0, 1].map((j) => {
      const v = (x) => (j ? x.hi : x.lo);
      const visitAllowed = Ls.filter((l) => l.k === 'v').reduce((a, l) => a + PLAN * v(l), 0);
      const svc = Ls.filter((l) => l.k === 's').reduce((a, l) => a + PLAN * v(l), 0);
      const pool = svc + (cp > 0 ? 0 : visitAllowed);
      const ded = Math.min(pool, D);
      const coin = Math.max(0, pool - D) * co;
      const rx = Ls.filter((l) => l.k === 'rx').reduce((a, l) => a + Math.min(j && l.brand ? RXB : RXG, v(l)), 0); // never more than the cash price
      const otc = Ls.filter((l) => l.k === 'otc').reduce((a, l) => a + v(l), 0);
      const covered = Math.min(cp + ded + coin + rx, M);
      return { cp, ded, coin, rx, otc, t: covered + otc, plan: Math.max(0, visitAllowed + svc - Math.min(cp + ded + coin, M)), viaDed: cp === 0 };
    });
    return { cash, ins, L: Ls };
  }
  const visitFee = (k) => { const t = total(null, k); return rng(t.cash[0], t.cash[1]); };
  $$('[data-fee]').forEach((el) => { el.textContent = visitFee(el.dataset.fee); });

  /* ---------- warning banner, shown on every page while the signs apply ---------- */
  const ICW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17.5v.5"/></svg>';
  function flagHTML(flags, compact) {
    if (!flags.length) return '';
    const lv = flags.some((f) => f.lv === 'call') ? 'call' : flags.some((f) => f.lv === 'er') ? 'er' : 'today';
    const head = { call: 'Call 911 or go to the nearest ER now', er: 'Go to an emergency room today', today: 'Get medical care today' }[lv];
    const ms = [...new Set(flags.map((f) => f.m))];
    const tail = {
      call: 'Don’t drive yourself. <a href="tel:911">Call 911</a>.' + (compact ? '' : ' The causes below are for context only.'),
      er: 'If it gets worse quickly, <a href="tel:911">call 911</a>. ' + (page === 'care' ? '' : '<a href="care.html">Find an ER nearby</a>.'),
      today: 'An urgent care or ER can see you without an appointment. ' + (page === 'care' ? '' : '<a href="care.html">Find one nearby</a>.'),
    }[lv];
    return `<div class="flag ${lv === 'today' ? 'today' : 'call'}${compact ? ' compact' : ''}" role="alert">${ICW}<h3>${head}</h3>
      ${compact ? `<p>${esc(ms[0])}${ms.length > 1 ? ` (and ${ms.length - 1} more warning sign${ms.length > 2 ? 's' : ''})` : ''}</p>` : `<ul>${ms.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`}
      <p>${tail}</p></div>`;
  }
  if ((page === 'costs' || page === 'care') && F.some((f) => f.lv !== 'today')) {
    $('#main').insertAdjacentHTML('afterbegin', `<section class="wrap flagw">${flagHTML(F, true)}</section>`);
  }

  /* ---------- shared segmented controls ---------- */
  function seg(id, key, after) {
    const el = $('#' + id);
    if (!el) return () => {};
    const paint = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st[key])));
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st[key] = b.dataset.v; paint(); save(); if (after) after(); });
    paint();
    return paint;
  }

  /* ================= HOME ================= */
  if (page === 'index') {
    const t = $('#type');
    if (t) {
      const a = t.dataset.a;
      const b = t.dataset.b;
      const ta = t.querySelector('.ta');
      const tb = t.querySelector('.tb');
      const full = a + b;
      const show = (i) => { ta.textContent = full.slice(0, Math.min(i, a.length)); tb.textContent = i > a.length ? full.slice(a.length, i) : ''; };
      let typed = false;
      try { typed = sessionStorage.getItem('pw-typed') === '1'; } catch { /* ignore */ }
      if (reduceMotion || typed) { show(full.length); t.classList.add('done'); } else {
        let i = 0;
        const step = () => {
          i++;
          show(i);
          if (i < full.length) setTimeout(step, i === a.length ? 220 : 55);
          else { t.classList.add('done'); try { sessionStorage.setItem('pw-typed', '1'); } catch { /* ignore */ } }
        };
        setTimeout(step, 450);
      }
    }
  }

  /* ================= SYMPTOM CHECK ================= */
  if (page === 'check') {
    const PART = {
      front: { head: 'head', hair: 'head', neck: 'head', trapezius: 'head', chest: 'chest', abs: 'abdomen', obliques: 'abdomen', deltoids: 'arms', biceps: 'arms', triceps: 'arms', forearm: 'arms', hands: 'arms', adductors: 'legs', quadriceps: 'legs', knees: 'legs', tibialis: 'legs', calves: 'legs', ankles: 'legs', feet: 'legs' },
      back: { head: 'head', hair: 'head', neck: 'head', trapezius: 'back', 'upper-back': 'back', 'lower-back': 'back', gluteal: 'back', deltoids: 'arms', triceps: 'arms', forearm: 'arms', hands: 'arms', adductors: 'legs', hamstring: 'legs', calves: 'legs', ankles: 'legs', feet: 'legs' },
    };
    const ORDER = { front: ['head', 'chest', 'abdomen', 'arms', 'legs', 'skin'], back: ['head', 'back', 'arms', 'legs', 'skin'] };
    const svg = $('#body');
    const tip = $('#tip');
    let renderReg = () => {};
    let renderSteps = () => {};
    const paintBody = () => {
      $$('#body g[data-r]').forEach((g) => { g.classList.toggle('sel', g.dataset.r === st.region); g.setAttribute('aria-pressed', String(g.dataset.r === st.region)); });
      $$('#regs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === st.region)));
      $$('[data-sex]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sex === st.sex)));
      $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === st.view)));
    };
    const drawBody = () => {
      const b = BODY[st.sex][st.view];
      const map = PART[st.view];
      const groups = {};
      b.p.forEach((p) => { const r = map[p.s]; if (!r) return; (groups[r] = groups[r] || []).push(...p.d.map((d) => `<path d="${d}"${p.s === 'hair' ? ' class="hair"' : ''}/>`)); });
      svg.setAttribute('viewBox', b.vb);
      svg.innerHTML = `<path class="o" d="${b.o}"/>` + Object.entries(groups).map(([r, ps]) => `<g data-r="${r}" tabindex="0" role="button" aria-label="${esc(REG[r])}">${ps.join('')}</g>`).join('');
      $('#regs').innerHTML = ORDER[st.view].map((r) => `<button type="button" data-r="${r}">${esc(REG[r])}</button>`).join('');
      paintBody();
    };
    const hover = (r) => { $$('#body g[data-r]').forEach((g) => g.classList.toggle('hov', g.dataset.r === r)); $$('#regs button').forEach((b) => b.classList.toggle('hov', b.dataset.r === r)); };
    const pickRegion = (r) => keepFocusR(() => pickRegionNow(r));
    let keepFocusR = (fn) => fn();
    const pickRegionNow = (r) => {
      st.region = r;
      const need = r === 'back' ? 'back' : (r === 'chest' || r === 'abdomen') ? 'front' : null;
      if (need && need !== st.view) { st.view = need; drawBody(); } else paintBody();
      save(); renderReg(); renderSteps();
    };
    // A tap that lands in a small gap between muscles (like the middle of the chest) picks the nearest area.
    const nearRegion = (x, y) => {
      for (const r of [5, 10, 16]) {
        for (let a = 0; a < 8; a++) {
          const el = document.elementFromPoint(x + r * Math.cos((a * Math.PI) / 4), y + r * Math.sin((a * Math.PI) / 4));
          const g = el && el.closest && el.closest('#body g[data-r]');
          if (g) return g;
        }
      }
      return null;
    };
    svg.addEventListener('click', (e) => { const g = e.target.closest('g[data-r]') || nearRegion(e.clientX, e.clientY); if (g) pickRegion(g.dataset.r); });
    svg.addEventListener('keydown', (e) => { const g = e.target.closest('g[data-r]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickRegion(g.dataset.r); } });
    svg.addEventListener('pointermove', (e) => {
      const g = e.target.closest('g[data-r]');
      hover(g ? g.dataset.r : null);
      if (!g || e.pointerType === 'touch') { tip.classList.remove('on'); return; }
      const box = $('.bodyw').getBoundingClientRect();
      tip.textContent = REG[g.dataset.r];
      tip.style.left = (e.clientX - box.left) + 'px';
      tip.style.top = (e.clientY - box.top) + 'px';
      tip.classList.add('on');
    });
    svg.addEventListener('pointerleave', () => { hover(null); tip.classList.remove('on'); });
    $('#regs').addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) pickRegion(b.dataset.r); });
    $('#regs').addEventListener('pointerover', (e) => { const b = e.target.closest('[data-r]'); hover(b ? b.dataset.r : null); });
    $('#regs').addEventListener('pointerleave', () => hover(null));
    $$('[data-sex]').forEach((b) => { b.onclick = () => { st.sex = b.dataset.sex; save(); drawBody(); }; });
    $$('[data-view]').forEach((b) => {
      b.onclick = () => {
        st.view = b.dataset.view;
        if (st.view === 'back' && (st.region === 'chest' || st.region === 'abdomen')) st.region = null;
        if (st.view === 'front' && st.region === 'back') st.region = null;
        save(); drawBody(); renderReg(); renderSteps();
      };
    });

    renderSteps = () => {
      const s1 = !!st.region || st.sym.size > 0;
      const s2 = st.sym.size > 0 || (st.pinned && !!st.sel);
      $$('#steps [data-s]').forEach((el) => {
        const n = +el.dataset.s;
        const done = (n === 1 && s1) || (n === 2 && s2);
        const on = (n === 1 && !s1) || (n === 2 && s1 && !s2) || (n === 3 && s2);
        el.className = done ? 'done' : on ? 'on' : '';
        if (on) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      });
      const n = st.sym.size;
      const has = n > 0 || (st.pinned && !!st.sel);
      const btn = $('#seebtn');
      btn.classList.toggle('dim', !has);
      $('#acttxt').textContent = !n && has ? `Looking at ${CM[st.sel].n}` : n ? `${n} symptom${n > 1 ? 's' : ''} added${R[0] ? ' · Top match: ' + R[0].c.n : ''}` : (st.region ? 'Add at least one symptom to see results.' : 'Choose an area or try an example to begin.');
    };
    $('#seebtn').addEventListener('click', (e) => {
      if (!st.sym.size && !(st.pinned && st.sel)) { e.preventDefault(); $('#acttxt').textContent = 'Add at least one symptom first: tap the body or search above.'; $('#q').focus(); }
    });

    const EXS = [
      { n: 'Sore throat and fever', r: 'head', s: ['sorethroat', 'fever', 'swollenglands'] },
      { n: 'Lower back pain', r: 'back', s: ['lowback', 'stiffness'] },
      { n: 'Twisted ankle', r: 'legs', s: ['anklepain', 'swelling', 'injury'] },
      { n: 'Burning when peeing', r: 'abdomen', s: ['burnurine', 'frequrine'] },
    ];
    $('#ex').insertAdjacentHTML('beforeend', EXS.map((x, i) => `<button type="button" data-x="${i}">${esc(x.n)}</button>`).join(''));

    renderReg = () => {
      const r = st.region;
      if (!r) {
        $('#reg').innerHTML = `<div class="pick"><b>Where does it hurt?</b> Tap the body, search above, or choose an area.<div class="regs">${Object.keys(REG).map((k) => `<button type="button" data-pr="${k}">${esc(REG[k])}</button>`).join('')}</div></div>`;
        return;
      }
      const cs = CO.filter((c) => c.r.includes(r));
      const ss = SY.filter((s) => s.r.includes(r));
      $('#reg').innerHTML = `<div class="rh"><h3 tabindex="-1">${esc(REG[r])}</h3><button type="button" class="lnk" data-pr="">Change area</button></div>
        <span class="lbl" style="margin-top:14px">Symptoms here <span style="font-weight:400">· a red dot marks a warning sign</span></span>
        <div class="chips">${ss.map((s) => `<button type="button" class="chip${s.lv ? ' rf' : ''}" data-s="${s.id}" aria-pressed="${st.sym.has(s.id)}">${esc(s.n)}${s.lv ? '<span class="vh"> (warning sign)</span>' : ''}</button>`).join('')}</div>
        <span class="lbl" style="margin-top:20px">Common issues here</span>
        <div class="conds">${cs.map((c) => `<button type="button" data-c="${c.id}" class="${st.sel === c.id ? 'sel' : ''}">${esc(c.n)}<small>${esc(SET[c.care])}${c.chr ? ' · ongoing' : ''}</small></button>`).join('')}</div>`;
    };
    const toggleSym = (id) => { if (st.sym.has(id)) st.sym.delete(id); else st.sym.add(id); st.pinned = false; st.setTouched = false; update(); };
    $('#reg').addEventListener('click', (e) => {
      const s = e.target.closest('[data-s]');
      const c = e.target.closest('[data-c]');
      const pr = e.target.closest('[data-pr]');
      if (pr) { pickRegion(pr.dataset.pr || null); return; }
      if (s) toggleSym(s.dataset.s);
      if (c) { st.sel = c.dataset.c; st.pinned = true; st.setTouched = false; update(); }
    });
    const renderMine = () => {
      const a = [...st.sym];
      $('#minew').hidden = !a.length;
      $('#mine').innerHTML = a.map((id) => `<button type="button" class="chip${SYM[id].lv ? ' rf' : ''}" data-x="${id}" aria-label="Remove ${esc(SYM[id].n)}">${esc(SYM[id].n)} <b aria-hidden="true">×</b></button>`).join('');
    };
    $('#mine').addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (b) toggleSym(b.dataset.x); });
    $('#clr').onclick = () => { st.sym.clear(); st.sel = null; st.pinned = false; st.setTouched = false; update(); $('#q').focus(); };
    seg('sev', 'sev', () => { st.setTouched = false; update(); });
    seg('dur', 'dur', () => update());
    $('#ex').addEventListener('click', (e) => {
      const b = e.target.closest('[data-x]');
      if (!b) return;
      const x = EXS[+b.dataset.x];
      st.sym = new Set(x.s); st.pinned = false; st.setTouched = false;
      pickRegion(x.r); update();
    });

    /* search */
    const q = $('#q');
    const sug = $('#sug');
    let sugI = -1;
    let sugL = [];
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
    const CRISIS = [
      [/suicid|self ?harm|hurt myself|kill myself|end my life|want to die/, 'If you’re thinking about suicide or hurting yourself, you can talk to someone now: <a href="tel:988">call 988</a> or <a href="sms:988">text 988</a>, any time. If you’re in danger right now, <a href="tel:911">call 911</a>.'],
      [/overdose|poison|swallowed|ingested/, '<a href="tel:18002221222">Call Poison Control at 1-800-222-1222</a>. If the person is hard to wake, having a seizure or struggling to breathe, <a href="tel:911">call 911</a>.'],
      [/seizure|unconscious|passed out|not breathing|unresponsive|collapsed/, '<a href="tel:911">Call 911 now</a>. Stay with the person and follow the dispatcher’s instructions.'],
    ];
    q.addEventListener('input', () => {
      const v = norm(q.value).trim();
      sugI = -1;
      if (!v) { closeSug(); return; }
      const words = v.split(/\s+/);
      const hit = (t) => words.every((w) => norm(t).split(/\s+/).some((x) => x.startsWith(w)));
      const crisis = CRISIS.find(([re]) => re.test(v));
      sugL = [
        ...Object.entries(REG).filter(([k, n]) => hit(n + ' ' + k)).map(([k, n]) => ({ k: 'r', id: k, n, t: 'Body area' })),
        ...SY.filter((s) => hit(s.n + ' ' + s.kw + ' ' + s.r.map((r) => REG[r]).join(' '))).map((s) => ({ k: 's', id: s.id, n: s.n, t: st.sym.has(s.id) ? 'Added' : 'Symptom' })),
        ...CO.filter((c) => hit(c.n)).map((c) => ({ k: 'c', id: c.id, n: c.n, t: 'Condition' })),
      ].slice(0, 9);
      sug.innerHTML = (crisis ? `<p class="crisis" role="alert">${crisis[1]}</p>` : '') + (sugL.length ? sugL.map((x, i) => `<button type="button" role="option" id="opt${i}" aria-selected="false" tabindex="-1" data-i="${i}"><span>${esc(x.n)}</span><small>${x.t}</small></button>`).join('') : crisis ? '' : `<p class="mut nomatch" role="status">No match for “${esc(q.value)}”. Try a simpler word like “pain”, “rash” or “cough”, or tap the body.</p>`);
      sug.hidden = false;
      q.setAttribute('aria-expanded', 'true');
      q.removeAttribute('aria-activedescendant');
    });
    function closeSug() { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
    const choose = (x) => {
      if (x.k === 'r') pickRegion(x.id);
      if (x.k === 's') { st.sym.add(x.id); st.pinned = false; st.setTouched = false; if (!SYM[x.id].r.includes(st.region)) pickRegion(SYM[x.id].r[0]); update(); }
      if (x.k === 'c') { const cd = CM[x.id]; st.sel = cd.id; st.pinned = true; st.setTouched = false; pickRegion(cd.r[0]); update(); }
      q.value = ''; closeSug();
    };
    sug.addEventListener('mousedown', (e) => e.preventDefault());
    q.addEventListener('blur', closeSug);
    sug.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) choose(sugL[+b.dataset.i]); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Tab') { closeSug(); if (e.key === 'Escape') return; }
      if (sug.hidden || !sugL.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sugI = (sugI + (e.key === 'ArrowDown' ? 1 : -1) + sugL.length) % sugL.length; sug.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === sugI); b.setAttribute('aria-selected', String(i === sugI)); }); q.setAttribute('aria-activedescendant', 'opt' + sugI); }
      if (e.key === 'Enter') { e.preventDefault(); choose(sugL[Math.max(sugI, 0)]); }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.field')) closeSug(); });

    /* results */
    const renderFlags = () => { $('#flags').innerHTML = flagHTML(F, false); };
    const lab = (x) => (x.picked ? ['You picked', 's'] : x.urg ? ['Fits a warning sign', 'e'] : x.sc >= 0.6 ? ['Strong match', 's'] : x.sc >= 0.38 ? ['Possible', ''] : ['Less likely', '']);
    const renderRank = () => {
      const n = st.sym.size;
      $('#csub').textContent = n ? `Ranked by how well your ${n} symptom${n > 1 ? 's' : ''} fit. Pick one for details.` : 'Add symptoms above to see what might be going on.';
      if (!R.length) { $('#rank').innerHTML = `<div class="empty">${n ? 'No close matches in this guide. A primary care visit is a good next step if symptoms persist.' : 'Nothing yet. Tap the body or try an example to get started.'}</div>`; return; }
      $('#rank').innerHTML = R.slice(0, 6).map((x, i) => {
        const [t, k] = lab(x);
        const er = x.c.care === 'er';
        return `<button type="button" data-c="${x.c.id}" class="${st.sel === x.c.id ? 'sel' : ''}" aria-pressed="${st.sel === x.c.id}">
          <span class="n">${i + 1}</span><span class="t">${esc(x.c.n)}</span><span class="m ${er ? 'e' : k}">${er && !x.urg ? 'Emergency · ' : ''}${t}</span>
          <span class="bar"><i style="width:${Math.round((x.picked ? 0.5 : x.sc) * 100)}%"></i></span>
          <span class="w">Matches ${x.hit.map((s) => lc(SYM[s].n)).join(', ')}</span></button>`;
      }).join('');
    };
    const renderDet = () => {
      const x = R.find((r) => r.c.id === st.sel);
      if (!x) { $('#det').innerHTML = '<h3>Your results will <em>appear</em> here</h3><p class="mut">Each likely cause comes with a plain-English explanation, what to expect, what you can do now, and where to go.</p>'; return; }
      const c = x.c;
      const k = careFor(c, F);
      $('#det').innerHTML = `<div><span class="lbl">${x.picked ? 'Selected condition' : 'Why it fits'}</span><h3>${esc(c.n)}</h3><p class="ab">${esc(c.ab)}</p></div>
        <div class="why">${c.s.map((s) => `<span class="${st.sym.has(s) ? 'y' : ''}">${st.sym.has(s) ? '✓ ' : ''}${esc(SYM[s].n)}</span>`).join('')}</div>
        <div class="goto ${k === 'er' ? 'er' : ''}"><span class="mut">Where to go</span><b>${SET[k]}</b><span class="mut">${k !== c.care ? 'Upgraded because of ' + (F.length ? 'warning signs' : 'severity') : ''}</span></div>
        <div class="dl"><div><h4>What to expect</h4><p>${esc(c.ex)}</p></div><div><h4>What you can do now</h4><p>${esc(c.now)}</p></div></div>
        ${x.miss.length && !x.picked ? `<p class="mut also">Also common with this: ${x.miss.map((s) => lc(SYM[s].n)).join(', ')}.</p>` : ''}
        <div class="next"><a class="btn pri" href="care.html">Find ${esc(lc(SET[k]))} nearby</a><a class="btn" href="costs.html">See what it could cost</a></div>`;
    };
    const renderGuide = () => {
      const c = st.sel && CM[st.sel];
      const k = st.sym.size || c ? careFor(c, F) : null;
      $$('#guide [data-c]').forEach((el) => el.classList.toggle('rec', el.dataset.c === k));
    };
    $('#rank').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      st.sel = b.dataset.c; st.pinned = true; st.setTouched = false; st.set = careFor(CM[st.sel], F); save();
      keepFocus(() => { renderRank(); renderDet(); renderReg(); renderGuide(); });
    });

    // Re-rendering replaces buttons; put keyboard focus back on the same control afterwards.
    const keepFocus = (fn) => {
      const a = document.activeElement;
      const key = a && ['s', 'c', 'x', 'pr', 'r'].map((k) => (a.dataset && a.dataset[k] !== undefined ? `[data-${k}="${a.dataset[k]}"]` : '')).find(Boolean);
      const box = a && a.closest && a.closest('#reg, #mine, #rank, #regs, #ex');
      fn();
      if (!key || !box) return;
      const el = document.querySelector(`#${box.id} ${key}`) || (box.id === 'mine' ? $('#q') : box.id === 'reg' ? $('#reg h3') || $('#reg [data-pr]') : null);
      if (el) el.focus();
    };
    function update() { keepFocus(updateNow); }
    keepFocusR = keepFocus;
    function updateNow() {
      F = getFlags(); R = rankAll(F);
      if (!(st.pinned && st.sel)) st.sel = R[0] ? R[0].c.id : null;
      else if (!R.find((x) => x.c.id === st.sel)) { const c = CM[st.sel]; R.unshift({ c, sc: 0, hit: c.s.filter((s) => st.sym.has(s)), miss: c.s.filter((s) => !st.sym.has(s)), picked: 1 }); }
      if (!st.setTouched) st.set = careFor(st.sel && CM[st.sel], F);
      save();
      renderMine(); renderReg(); renderSteps(); renderFlags(); renderRank(); renderDet(); renderGuide();
    }
    drawBody(); update();
  }

  /* ================= COSTS ================= */
  if (page === 'costs') {
    const issue = $('#issue');
    issue.insertAdjacentHTML('beforeend', [...CO].sort((a, b) => a.n.localeCompare(b.n)).map((c) => `<option value="${c.id}">${esc(c.n)}</option>`).join(''));
    issue.value = st.sel || '';
    if (!st.setTouched) st.set = careFor(st.sel && CM[st.sel], F);
    let renderCost = () => {};
    let liveT = 0;
    const paintSet = seg('set', 'set', () => { st.setTouched = true; save(); renderCost(); });
    seg('cov', 'cov', () => renderCost());
    issue.addEventListener('change', () => {
      st.sel = issue.value || null; st.pinned = !!st.sel; st.setTouched = false;
      st.set = careFor(st.sel && CM[st.sel], F); paintSet(); save(); renderCost();
    });
    const sref = (s) => (s ? [...new Set(s.split(',').map((k) => SK.indexOf(k) + 1).filter(Boolean))] : []);
    renderCost = () => {
      const c = st.sel && CM[st.sel];
      const set = st.set;
      const T = total(c, set);
      const ins = st.cov === 'ins';
      const cpOn = +st.ins['cp_' + set] > 0;
      $('#insf').hidden = !ins;
      const bad = ins && $$('#insf [aria-invalid="true"]').length > 0;
      const vis = lines(c, set);
      const mx = Math.max(...vis.map((l) => l.hi), 1);
      $('#items').innerHTML = vis.map((l) => {
        const pl = ins && (l.k === 's' || (l.k === 'v' && !cpOn));
        const lo = pl ? l.lo * PLAN : l.lo;
        const hi = pl ? l.hi * PLAN : l.hi;
        const pr = l.k === 'na' ? '—' : l.k === 'inc' ? 'Included' : ins && l.k === 'v' && cpOn ? money(+st.ins['cp_' + set]) + ' copay' : ins && l.k === 'rx' ? rng(Math.min(RXG, l.lo), Math.min(l.brand ? RXB : RXG, l.hi)) + ' copay' : rng(lo, hi);
        const sr = sref([l.s, ins && l.k === 'rx' ? 'kff-rx' : '', pl ? 'ha' : ''].filter(Boolean).join(','));
        return `<div class="it ${l.k}"><div><div class="nm">${esc(l.n)}</div><div class="nt">${esc(l.d)}${pl ? ' · plan rate' : ''}${l.later ? ' · per session' : ''}${sr.length ? ` · source${sr.length > 1 ? 's' : ''} ${sr.map((n) => `<button type="button" class="sr" data-src="${n}" aria-label="Source ${n}">${n}</button>`).join(', ')}` : ''}</div></div><div class="pr">${pr}</div>
          ${l.k === 'na' || l.k === 'inc' ? '' : `<div class="rb"><i style="left:${(lo / mx) * 100}%;width:${Math.max(((hi - lo) / mx) * 100, 1)}%"></i></div>`}</div>`;
      }).join('');
      const k = c ? careFor(c, F) : 'pcp';
      let warn = '';
      if (c && k === 'er' && set !== 'er') warn = 'This usually needs an emergency room. A clinic will likely send you on, and you could pay twice.';
      else if (c && k !== 'er' && set === 'er') warn = 'An ER visit for this usually costs far more than needed. ' + SET[k] + ' can handle it.';
      const I = T.ins;
      $('#tot').innerHTML = `<span class="sub">${ins ? 'Your estimated out-of-pocket' : 'Estimated total, cash price'} · ${SET[set]}${c ? ' · ' + esc(c.n) : ''}</span>
        <div class="big">${ins ? rng(I[0].t, I[1].t) : rng(T.cash[0], T.cash[1])}</div>
        ${bad ? '<p class="fix">Fix the highlighted field to update this estimate.</p>' : ''}
        ${ins ? `<div class="sum">${I[0].viaDed ? '<div><span>Visit fee</span><span>through deductible</span></div>' : `<div><span>Visit copay</span><span>${money(I[0].cp)}</span></div>`}<div><span>Toward your deductible</span><span>${rng(I[0].ded, I[1].ded)}</span></div><div><span>Coinsurance (${Math.min(+st.ins.coi || 0, 100)}%)</span><span>${rng(I[0].coin, I[1].coin)}</span></div>${I[1].rx ? `<div><span>Prescription copays</span><span>${rng(I[0].rx, I[1].rx)}</span></div>` : ''}${I[1].otc ? `<div><span>Over-the-counter</span><span>${rng(I[0].otc, I[1].otc)}</span></div>` : ''}<div><span>Your plan pays about</span><span>${rng(I[0].plan, I[1].plan)}</span></div></div>`
          : `<div class="sum"><div><span>Biggest cost</span><span>${esc([...T.L].sort((a, b) => b.hi - a.hi)[0].n)}</span></div></div>`}
        ${warn ? `<div class="warn">${warn}</div>` : ''}
        <a class="btn" href="care.html">Find ${esc(lc(SET[set]))} nearby</a>`;
      clearTimeout(liveT);
      liveT = setTimeout(() => { $('#totlive').textContent = `${ins ? 'Your estimated out-of-pocket' : 'Estimated total'}: ${$('#tot .big').textContent}`; }, 500);
      const all = ['pcp', 'uc', 'er'].map((s) => { const t = total(c, s); return { s, r: ins ? [t.ins[0].t, t.ins[1].t] : t.cash }; });
      const M = Math.max(...all.map((a) => a.r[1]), 1);
      $('#cmp').innerHTML = `<span class="lbl">${c ? 'Same issue, three settings' : 'Same visit, three settings'}</span>` + all.map((a) => `<div class="row ${a.s === set ? 'on' : ''}"><span>${SET[a.s]}</span><span class="tr"><i style="left:${(a.r[0] / M) * 100}%;width:${Math.max(((a.r[1] - a.r[0]) / M) * 100, 1.5)}%"></i></span><span class="v">${rng(a.r[0], a.r[1])}</span></div>`).join('');
    };
    $('#srcl').innerHTML = SK.map((k, i) => `<li id="s${i + 1}"><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('');

    /* insurance inputs with clear error messages */
    $$('#insf input').forEach((i) => {
      i.value = st.ins[i.id];
      i.addEventListener('input', () => {
        const err = $('#e_' + i.id);
        const raw = i.value.trim();
        let msg = '';
        const n = Number(raw);
        if (raw === '' && i.validity.badInput) msg = 'Use numbers only.';
        else if (raw === '' && i.id !== 'oop') msg = 'Enter a number, or 0.';
        else if (raw !== '' && (!Number.isFinite(n) || n < 0)) msg = 'Enter a number of 0 or more.';
        else if (i.id === 'coi' && n > 100) msg = 'Coinsurance must be between 0 and 100%.';
        err.textContent = msg;
        i.setAttribute('aria-invalid', String(!!msg));
        if (msg) { renderCost(); return; }
        st.ins[i.id] = raw === '' ? '' : n;
        save(); renderCost();
      });
    });

    /* slide-out sources panel */
    const drawer = $('#sources');
    const scrim = $('#scrim');
    let lastFocus = null;
    const openDrawer = (n) => {
      lastFocus = document.activeElement;
      drawer.hidden = false; scrim.hidden = false;
      requestAnimationFrame(() => { drawer.classList.add('open'); scrim.classList.add('open'); });
      document.body.style.overflow = 'hidden';
      $('#srch').setAttribute('tabindex', '-1'); $('#srch').focus();
      $$('#srcl li').forEach((li) => li.classList.remove('hit'));
      if (n) { const li = $('#s' + n); if (li) { li.classList.add('hit'); li.scrollIntoView({ block: 'center' }); } }
    };
    const closeDrawer = () => {
      if (drawer.hidden) return;
      drawer.classList.remove('open'); scrim.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, reduceMotion ? 0 : 250);
      if (location.hash === '#sources') history.replaceState(null, '', location.pathname + location.search);
      if (lastFocus) lastFocus.focus();
    };
    addEventListener('hashchange', () => { if (location.hash === '#sources' && drawer.hidden) openDrawer(); });
    document.addEventListener('click', (e) => {
      const o = e.target.closest('[data-open="sources"]');
      const s = e.target.closest('.sr');
      if (o) openDrawer();
      if (s) openDrawer(s.dataset.src);
      if (e.target.closest('[data-close]') || e.target === scrim) closeDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (drawer.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); }
      if (e.key === 'Tab') {
        const f = [...drawer.querySelectorAll('a,button')];
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === $('#srch'))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    if (location.hash === '#sources') openDrawer();
    renderCost();
  }

  /* ================= FIND CARE ================= */
  if (page === 'care') {
    const TY = {
      er: { n: 'Emergency room', q: 'emergency room', best: 'Warning signs, severe pain, breathing trouble and serious injuries. Open 24/7.', col: '#d23a2b' },
      hosp: { n: 'Hospital, ER not confirmed', q: 'hospital', best: '', col: '#e8958b' },
      uc: { n: 'Urgent care', q: 'urgent care', best: 'Same-day care for infections, sprains, cuts and fevers. Walk-ins welcome.', col: '#df8a00' },
      pcp: { n: 'Primary care', q: 'primary care doctor', best: 'Ongoing or mild issues, follow-ups and referrals. Usually needs an appointment.', col: '#2a46d6' },
      sp: { n: 'Specialist', q: 'specialist', best: '', col: '#8a8378' },
    };
    // Facilities that serve only some patients rank below general hospitals for "best fit".
    const NICHE = /child|children|pediatric|paediatric|kids|women|maternity|newborn|cancer|oncology|rehab|psychiatr|behavioral|eye|dental|veteran|surgery center|surgical center|long.?term|nursing/i;
    const gm = (x) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x);
    const gd = (d) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(d);
    const am = (x) => 'https://maps.apple.com/?q=' + encodeURIComponent(x);
    const pill = (k, label) => `<span class="pill" style="--dot:${TY[k].col}">${esc(label || TY[k].n)}</span>`;
    let renderCare = () => {};
    function saveCare() { try { sessionStorage.setItem('pw-care', JSON.stringify({ places: st.places, origin: st.origin, ft: st.ft })); } catch { /* ignore */ } }
    const paintFt = seg('ft', 'ft', () => { saveCare(); renderCare(); });
    const estText = (k) => {
      const c = st.sel && CM[st.sel];
      if (k === 'sp' || k === 'hosp') return '';
      const t = total(c, k);
      const r = st.cov === 'ins' ? [t.ins[0].t, t.ins[1].t] : t.cash;
      return `${c ? 'Typical cost for ' + esc(lc(c.n)) + ' here' : 'Typical visit fee'}: <b>${rng(r[0], r[1])}</b> ${st.cov === 'ins' ? 'out of pocket' : 'cash'}`;
    };
    const hav = (a, b, c, d) => { const r = (x) => (x * Math.PI) / 180; const dl = r(c - a); const dn = r(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * 3958.8 * Math.asin(Math.sqrt(h)); };
    async function jfetch(u, o, ms = 12000) { const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms); try { const r = await fetch(u, { ...o, signal: ac.signal }); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(tm); } }
    const classify = (t) => {
      const nm = (t.name || '') + ' ' + (t.healthcare || '');
      const spc = (t['healthcare:speciality'] || '').toLowerCase();
      if (t.amenity === 'hospital' || t.healthcare === 'hospital') return t.emergency === 'yes' ? 'er' : 'hosp';
      if (/urgent|walk.?in|immediate care|express care|minute ?clinic|citymd|patient first|medexpress|carenow|concentra|gohealth|afc /i.test(nm) || t.healthcare === 'urgent_care') return 'uc';
      if (spc && !/general|family|primary|internal/.test(spc)) return 'sp';
      return 'pcp';
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const toPlace = (t, y, x, o) => {
      if (y == null || !t.name) return null;
      return { name: t.name, k: classify(t), noer: t.emergency === 'no', spc: t['healthcare:speciality'] || '', lat: +y, lon: +x, mi: hav(o.lat, o.lon, +y, +x), street: [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), city: t['addr:city'] || '', ph: t.phone || t['contact:phone'] || '' };
    };
    // Nominatim: fast; hospitals, clinics and doctors; one request per second per its usage policy
    async function nomPlaces(o) {
      const dy = 0.16;
      const dx = 0.16 / Math.cos((o.lat * Math.PI) / 180);
      const vb = [o.lon - dx, o.lat + dy, o.lon + dx, o.lat - dy].map((n) => n.toFixed(4)).join(',');
      const out = [];
      for (const [i, a] of ['hospital', 'clinic', 'doctors'].entries()) {
        if (i) await sleep(1100);
        const j = await jfetch('https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=40&extratags=1&addressdetails=1&amenity=' + a + '&viewbox=' + vb);
        j.forEach((r) => { const ad = r.address || {}; const t = { ...(r.extratags || {}), name: r.name, [r.category]: r.type, 'addr:housenumber': ad.house_number, 'addr:street': ad.road, 'addr:city': ad.city || ad.town || ad.village || ad.suburb }; out.push(toPlace(t, r.lat, r.lon, o)); });
      }
      return out.filter(Boolean);
    }
    // Overpass: fuller results including urgent care; main server, then a public mirror
    async function opPlaces(o) {
      const OP = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
      const a = `(around:12000,${o.lat},${o.lon})`;
      const ql = `[out:json][timeout:30];(nwr["amenity"="hospital"]${a};nwr["healthcare"="hospital"]${a};nwr["amenity"="clinic"]${a};nwr["healthcare"="clinic"]${a};nwr["amenity"="doctors"]${a};nwr["healthcare"="doctor"]${a};nwr["healthcare"="urgent_care"]${a};);out center tags 300;`;
      let err;
      for (const u of OP) {
        try { const d = await jfetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(ql), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 35000); return (d.elements || []).map((e) => toPlace(e.tags || {}, e.lat ?? e.center?.lat, e.lon ?? e.center?.lon, o)).filter(Boolean); } catch (e) { err = e; }
      }
      throw err;
    }

    /* map */
    let map = null;
    let mk = [];
    const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
    const themeMap = () => { const m = $('#map'); if (m) m.classList.toggle('dark-map', dark()); };
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeMap);
    const loadLeaflet = () => new Promise((res, rej) => {
      if (window.L) { res(); return; }
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(l);
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    // Confirmed ERs first, then hospitals whose ER isn't confirmed; hospitals for specific groups after general ones.
    const bestRank = (p) => (p.k === 'hosp' ? (p.noer ? 4 : 1) : 0) + (NICHE.test(p.name) ? 2 : 0);
    function renderLive() {
      const c = st.sel && CM[st.sel];
      const rec = careFor(c, F);
      const spk = c && c.spk ? new RegExp(c.spk, 'i') : null;
      const isRec = (p) => p.k === rec || (rec === 'er' && p.k === 'hosp' && !p.noer);
      const isSpec = (p) => p.k === 'sp' && spk && spk.test(p.spc + ' ' + p.name);
      const byBest = (a, b) => (bestRank(a) - bestRank(b)) || (a.mi - b.mi);
      let groups;
      if (st.ft === 'all') {
        const best = st.places.filter(isRec).sort(byBest).slice(0, 6);
        const spec = st.places.filter((p) => !best.includes(p) && isSpec(p)).slice(0, 4);
        const rest = st.places.filter((p) => !best.includes(p) && !spec.includes(p) && (p.k !== 'sp' || !spk)).slice(0, 24);
        groups = [[known() ? `Best fit${c ? ' for ' + esc(lc(c.n)) : ''}` : 'Closest', rec === 'er' ? 'Confirmed ERs first' : TY[rec].n, best], [c && c.sp ? esc(c.sp) : '', 'Matching specialists', spec], ['Also nearby', 'Nearest first', rest]].filter((g) => g[2].length);
      } else {
        let P = st.places.filter((p) => p.k === st.ft || (st.ft === 'er' && p.k === 'hosp'));
        if (st.ft === 'sp' && spk) { const m = P.filter(isSpec); if (m.length) P = m; }
        if (st.ft === 'er') P = [...P].sort(byBest);
        groups = [[st.ft === 'sp' && c && c.sp ? esc(c.sp) : st.ft === 'er' ? 'Emergency rooms and hospitals' : TY[st.ft].n, st.ft === 'er' ? 'Confirmed ERs first' : 'Nearest first', P.slice(0, 30)]];
      }
      const shown = groups.flatMap((g) => g[2]);
      const spq = c ? (c.spq || c.sp || 'specialist') : 'specialist';
      const est = estText(rec);
      let idx = 0;
      $('#cres').innerHTML = `<div class="note">${shown.length} ${shown.length === 1 ? 'place' : 'places'} near ${esc(st.origin.label)}, from OpenStreetMap, which can be incomplete.${est ? ' ' + est + '.' : ''} <a href="${gm((st.ft === 'sp' ? spq : TY[st.ft === 'all' ? rec : st.ft].q) + ' near ' + st.origin.lat + ',' + st.origin.lon)}" target="_blank" rel="noopener">More on Google Maps</a> · <button type="button" class="lnk" id="reset">Clear results</button> <button type="button" class="lnk" id="more" hidden>More places found. Show them</button></div>
        <div class="live"><div class="ll" id="ll">${shown.length ? groups.map(([t, sub, arr]) => `<h3 class="grp">${t}<small>${sub}</small></h3>` + arr.map((p) => {
          const i = idx++;
          const lab = p.noer ? 'Hospital, no ER' : p.k === 'sp' && p.spc ? p.spc.split(';')[0].replace(/_/g, ' ').replace(/^./, (m) => m.toUpperCase()) : '';
          const addr = [p.street, p.city].filter(Boolean).join(', ');
          return `<div class="pl card" data-i="${i}"><button type="button" class="nm" aria-label="Show ${esc(p.name)} on the map">${esc(p.name)}</button><div class="ds">${p.mi.toFixed(1)} mi</div>
            <div class="ty">${pill(p.k, lab)}</div>
            ${addr || p.ph ? `<address>${addr ? `<span>${esc(addr)}</span>` : ''}${p.ph ? `<a href="tel:${esc(p.ph.replace(/[^+\d]/g, ''))}">${esc(p.ph)}</a>` : ''}</address>` : ''}
            <div class="acts"><a class="btn pri" href="${gd(p.lat + ',' + p.lon)}" target="_blank" rel="noopener">Directions</a><a class="btn" href="https://maps.apple.com/?daddr=${p.lat},${p.lon}" target="_blank" rel="noopener">Apple Maps</a></div></div>`;
        }).join('')).join('') : '<div class="prog">Nothing of this type found nearby. Try another type or the Google Maps link above.</div>'}</div>
        <div class="mapc card"><div id="map" role="region" aria-label="Map of nearby care"></div><div class="legend">${['er', 'hosp', 'uc', 'pcp', 'sp'].map((k) => `<span style="--dot:${TY[k].col}"><i></i>${TY[k].n}</span>`).join('')}<span style="--dot:var(--ink)"><i></i>You</span></div></div></div>`;
      $('#more').onclick = () => renderLive();
      $('#reset').onclick = () => { st.places = null; st.origin = null; saveCare(); renderCare(); };
      themeMap();
      loadLeaflet().then(() => {
        if (!$('#map')) return;
        if (map) { map.remove(); map = null; }
        map = L.map('map', { scrollWheelZoom: false }).setView([st.origin.lat, st.origin.lon], 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
        const ink = getComputedStyle(document.body).color;
        L.circleMarker([st.origin.lat, st.origin.lon], { radius: 7, color: '#fff', weight: 3, fillColor: ink, fillOpacity: 1 }).addTo(map).bindTooltip('You');
        mk = shown.map((p) => L.circleMarker([p.lat, p.lon], { radius: 8, color: '#fff', weight: 2, fillColor: TY[p.k].col, fillOpacity: 1 }).addTo(map).bindPopup(`<b>${esc(p.name)}</b><br>${esc(TY[p.k].n)} · ${p.mi.toFixed(1)} mi<br><a href="${gd(p.lat + ',' + p.lon)}" target="_blank" rel="noopener">Directions</a>`));
        if (mk.length) map.fitBounds(L.featureGroup(mk).getBounds().pad(0.12), { maxZoom: 15 });
      }).catch(() => { const m = $('#map'); if (m) m.innerHTML = '<div class="prog">The map couldn’t load. Directions links still work.</div>'; });
      $('#ll').onclick = (e) => {
        const el = e.target.closest('.pl');
        if (!el || e.target.closest('a')) return;
        const i = +el.dataset.i;
        $$('.pl').forEach((x) => x.classList.toggle('on', x === el));
        if (map && mk[i]) { map.setView(mk[i].getLatLng(), 16); mk[i].openPopup(); }
      };
    }
    renderCare = () => {
      const c = st.sel && CM[st.sel];
      const rec = careFor(c, F);
      $('#ftsp').textContent = c && c.sp ? c.sp : 'Specialists';
      $('#fsub').textContent = c ? `For ${lc(c.n)}, ${lc(SET[rec])} is the best fit. Search a city or ZIP code, or use your location.` : 'Hospitals, urgent care and doctors near you, best fit first.';
      if (st.places) { renderLive(); return; }
      const types = ['er', 'uc', 'pcp', 'sp'].filter((k) => st.ft === 'all' || st.ft === k).filter((k) => k !== 'sp' || (c && c.sp));
      const near = st.loc ? `near ${st.loc.lat.toFixed(4)},${st.loc.lon.toFixed(4)}` : st.zip ? 'near ' + st.zip : 'near me';
      $('#cres').innerHTML = (st.note ? `<div class="note">${esc(st.note)}</div>` : '') + (types.length ? `<div class="tg">${types.map((k) => {
        const t = TY[k];
        const qq = (k === 'sp' ? (c.spq || c.sp) : t.q) + ' ' + near;
        const est = estText(k);
        const best = k === rec && known();
        return `<div class="tc card ${best ? 'rec' : ''}"><div class="top"><h3>${k === 'sp' ? esc(c.sp) : t.n}</h3>${best ? '<span class="pill best">Best fit</span>' : ''}</div>
          <p>${k === 'sp' ? `For follow-up on ${esc(lc(c.n))}. Many plans need a referral first.` : t.best}</p>${est ? `<p>${est}</p>` : ''}
          <div class="acts"><a class="btn pri" href="${gd(qq)}" target="_blank" rel="noopener">Directions to nearest</a><a class="btn" href="${gm(qq)}" target="_blank" rel="noopener">Google Maps</a><a class="btn" href="${am(qq)}" target="_blank" rel="noopener">Apple Maps</a></div></div>`;
      }).join('')}</div>` : '<div class="prog">Choose a health issue on the Symptom check page to see matching specialists.</div>');
    };
    let searchId = 0;
    async function liveSearch(lat, lon, label) {
      const id = ++searchId;
      const o = { lat, lon, label };
      $('#cres').innerHTML = '<div class="prog" role="status">Looking up hospitals, urgent care and doctors near ' + esc(label) + '…</div>';
      let all = [];
      const merge = (arr) => {
        if (id !== searchId) return;
        const seen = new Map();
        [...all, ...arr].forEach((p) => {
          const key = p.name.toLowerCase() + '|' + Math.round(p.lat * 300) + '|' + Math.round(p.lon * 300);
          const prev = seen.get(key);
          seen.set(key, prev ? { ...prev, k: prev.k === 'hosp' && p.k === 'er' ? 'er' : prev.k, noer: prev.noer || p.noer, ph: prev.ph || p.ph, street: prev.street || p.street, city: prev.city || p.city, spc: prev.spc || p.spc } : p);
        });
        all = [...seen.values()].sort((a, b) => a.mi - b.mi);
        const first = !st.places || st.origin !== o;
        st.places = all; st.origin = o; st.note = ''; saveCare();
        // Late results from the second source are added without moving the map away from a place the person picked.
        if (first || !document.querySelector('.pl.on')) renderLive();
        else { const n = $('#more'); if (n) { n.hidden = false; } }
      };
      const op = opPlaces(o).then(merge, () => null);
      let nomOk = true;
      try { merge(await nomPlaces(o)); } catch { nomOk = false; }
      if (!nomOk || !all.length) { await op; if (id === searchId && !all.length) throw new Error('no data'); }
    }
    const fallback = (note) => { saveCare(); fallbackNow(note); };
    const fallbackNow = (note) => { st.places = null; st.note = note; renderCare(); };
    const zip = $('#zip');
    const zerr = $('#ziperr');
    const showErr = (m) => { zerr.textContent = m; zip.setAttribute('aria-invalid', String(!!m)); if (m) zip.focus(); };
    $('#ff').addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = zip.value.trim();
      if (!v) { showErr('Enter a city or ZIP code.'); return; }
      if (/^\d+$/.test(v) && v.length !== 5) { showErr('A ZIP code has 5 digits.'); return; }
      if (v.length < 2) { showErr('Enter a city name or a 5-digit ZIP code.'); return; }
      showErr('');
      st.zip = v; st.loc = null; save();
      $('#cres').innerHTML = '<div class="prog" role="status">Finding ' + esc(v) + '…</div>';
      try {
        const g = await jfetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=' + encodeURIComponent(v));
        if (!g.length) { st.places = null; st.note = ''; renderCare(); showErr(`We couldn’t find “${v}”. Try a 5-digit ZIP code or “City, State”.`); return; }
        await liveSearch(+g[0].lat, +g[0].lon, g[0].display_name.split(',').slice(0, 2).join(','));
      } catch { fallback(`Live listings couldn’t load right now; the map data service may be busy. Each option below opens real results near ${v} in your maps app, with directions.`); }
    });
    $('#geo').onclick = () => {
      showErr('');
      if (!navigator.geolocation) { fallback('Your browser doesn’t share location. These links search near you once your maps app opens.'); return; }
      $('#cres').innerHTML = '<div class="prog" role="status">Getting your location…</div>';
      navigator.geolocation.getCurrentPosition(async (p) => {
        st.loc = { lat: p.coords.latitude, lon: p.coords.longitude }; st.zip = '';
        try { await liveSearch(st.loc.lat, st.loc.lon, 'your location'); } catch { fallback('Live listings couldn’t load right now. These links open results near your location in your maps app.'); }
      }, () => { st.loc = null; fallback('Location access was blocked. Search a city or ZIP code instead, or use these links.'); }, { timeout: 9000, maximumAge: 300000 });
    };
    zip.value = st.zip;
    try {
      const c = JSON.parse(sessionStorage.getItem('pw-care') || 'null');
      if (c && c.origin && Array.isArray(c.places)) { st.places = c.places; st.origin = c.origin; }
      if (c && ['all', 'er', 'uc', 'pcp', 'sp'].includes(c.ft)) st.ft = c.ft;
    } catch { /* ignore */ }
    paintFt();
    renderCare();
  }
})();
