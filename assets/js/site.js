(function(){
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Email links: the address is never shown on the page; the mailto: link
     is built only when someone clicks, focuses or right-clicks the link ---- */
  document.querySelectorAll('.js-mail').forEach(function(a){
    function arm(){
      if (a.hasAttribute('data-armed')) return;
      a.setAttribute('data-armed', '');
      a.setAttribute('href', 'mailto:' + a.getAttribute('data-u') + '@' + a.getAttribute('data-h').split('').reverse().join(''));
    }
    ['focus', 'click', 'contextmenu'].forEach(function(e){ a.addEventListener(e, arm); });
  });

  /* ---- Name: decodes from noise on load; tap swaps Hong Kang ⇄ 康宏 ---- */
  var nameEl = document.getElementById('name');
  if (!nameEl) return;
  var en = nameEl.querySelector('.en'), side = nameEl.querySelector('.zh');
  var LAT = 'ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789#%&', CJK = '康宏安和明光天心文言信合同';
  function decode(target, pool, done){
    if (reduce) { en.textContent = target; if (done) done(); return; }
    var t0 = performance.now(), dur = 650;
    (function frame(now){
      var k = Math.min(1, (now - t0) / dur), out = '';
      for (var i = 0; i < target.length; i++) {
        var ch = target[i];
        out += (ch === ' ' || i / target.length < k) ? ch : pool[Math.floor(Math.random() * pool.length)];
      }
      en.textContent = out;
      if (k < 1) requestAnimationFrame(frame); else if (done) done();
    })(t0);
  }
  var zh = false;
  function swap(){ zh = !zh; side.textContent = zh ? 'HONG KANG' : '康宏'; side.style.fontFamily = zh ? 'var(--mono)' : ''; decode(zh ? '康宏' : 'Hong Kang', zh ? CJK : LAT); }
  nameEl.addEventListener('click', swap);
  nameEl.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swap(); } });
  decode('Hong Kang', LAT);

  /* ---- Fig. 1: agents trade KV-cache messages; tap an agent to send ---- */
  var cv = document.getElementById('sig');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), countEl = document.getElementById('count');
  var POS = [[.22,.2],[.76,.16],[.5,.5],[.2,.8],[.79,.78]];
  var LINKS = [[0,1],[0,2],[1,2],[2,3],[2,4],[3,4],[1,4],[0,3]];
  var COLS = 8, ROWS = 5, N = COLS * ROWS, PK = 4;
  var W = 0, H = 0, C = {}, A = [], E = [], P = [], R = [], hover = -1, sent = 0, invite = 1, last = 0, next = 0;
  for (var i = 0; i < POS.length; i++) A.push({ x: 0, y: 0, c: 5, g: 3, lit: new Float32Array(N), read: new Float32Array(N), ptr: (i * 7) % N });
  function colors(){ var s = getComputedStyle(root); ['paper','ink','ink-3','accent'].forEach(function(k){ C[k] = s.getPropertyValue('--' + k).trim(); }); }
  function layout(){
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W) return;
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    var c = Math.max(3, Math.min(6, W / 80));
    A.forEach(function(a, i){ a.x = POS[i][0] * W; a.y = 18 + POS[i][1] * (H - 36); a.c = c; a.g = c * .6; });
    E = LINKS.map(function(l, i){ var p = A[l[0]], q = A[l[1]], k = (i % 2 ? 1 : -1) * .2;
      return { a: l[0], b: l[1], cx: (p.x + q.x) / 2 - (q.y - p.y) * k, cy: (p.y + q.y) / 2 + (q.x - p.x) * k }; });
  }
  function at(e, t, rev){ var p = A[rev ? e.b : e.a], q = A[rev ? e.a : e.b], u = 1 - t; return [u*u*p.x + 2*u*t*e.cx + t*t*q.x, u*u*p.y + 2*u*t*e.cy + t*t*q.y]; }
  function ease(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }
  function send(from, ei, now, fast){
    var e = E[ei], rev = e.b === from, s = A[from];
    for (var k = 0; k < PK; k++) s.read[Math.floor(Math.random() * N)] = 1;
    P.push({ ei: ei, rev: rev, t0: now, dur: fast ? 1300 : 2800 + Math.random() * 900, p: 0, you: !!fast });
  }
  function spawn(now){ if (P.length >= 3) return; var ei = Math.floor(Math.random() * E.length), e = E[ei]; send(Math.random() < .5 ? e.a : e.b, ei, now); }
  function land(pk){ var e = E[pk.ei], r = A[pk.rev ? e.a : e.b]; for (var k = 0; k < PK; k++) { r.lit[r.ptr] = 1; r.ptr = (r.ptr + 1) % N; } R.push({ a: r, t0: performance.now() }); }
  function box(a){ var w = COLS*a.c + (COLS-1)*a.g, h = ROWS*a.c + (ROWS-1)*a.g, pd = a.c + 2; return { x: a.x - w/2 - pd, y: a.y - h/2 - pd, w: w + 2*pd, h: h + 2*pd, x0: a.x - w/2, y0: a.y - h/2 }; }
  function draw(now){
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.ink; ctx.globalAlpha = .1;
    for (var x = 12; x < W; x += 24) for (var y = 12; y < H; y += 24) ctx.fillRect(x - .5, y - .5, 1, 1);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.globalAlpha = .22; ctx.setLineDash([2, 4]);
    E.forEach(function(e){ var p = A[e.a], q = A[e.b]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(e.cx, e.cy, q.x, q.y); ctx.stroke(); });
    ctx.setLineDash([]); ctx.font = '500 10px "JetBrains Mono", monospace';
    A.forEach(function(a, i){
      var b = box(a);
      ctx.globalAlpha = 1; ctx.fillStyle = C.paper; ctx.fillRect(b.x, b.y, b.w, b.h);
      var hot = i === hover || (invite > 0 && i === 2);
      ctx.globalAlpha = hot ? 1 : .5; ctx.strokeStyle = hot ? C.accent : C.ink; ctx.lineWidth = hot ? 1.5 : 1;
      ctx.strokeRect(Math.round(b.x) + .5, Math.round(b.y) + .5, Math.round(b.w) - 1, Math.round(b.h) - 1); ctx.lineWidth = 1;
      for (var j = 0; j < N; j++) {
        var cx = b.x0 + (j % COLS) * (a.c + a.g), cy = b.y0 + Math.floor(j / COLS) * (a.c + a.g);
        ctx.globalAlpha = .16 + .44 * a.read[j]; ctx.fillStyle = C.ink; ctx.fillRect(cx, cy, a.c, a.c);
        if (a.lit[j] > .01) { ctx.globalAlpha = a.lit[j]; ctx.fillStyle = C.accent; ctx.fillRect(cx, cy, a.c, a.c); }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = hot ? C.accent : C['ink-3']; ctx.fillText('A' + (i + 1), b.x, b.y - 6);
      if (invite > 0 && i === 2) { var k = (now / 1400) % 1; ctx.globalAlpha = .6 * (1 - k); ctx.strokeStyle = C.accent; var o = 4 + k * 14; ctx.strokeRect(b.x - o, b.y - o, b.w + 2*o, b.h + 2*o); }
    });
    R.forEach(function(rg){ var k = Math.min(1, (now - rg.t0) / 1100), b = box(rg.a), o = 4 + k * 10; ctx.globalAlpha = .55 * (1 - k); ctx.strokeStyle = C.accent; ctx.strokeRect(b.x - o, b.y - o, b.w + 2*o, b.h + 2*o); });
    P.forEach(function(pk){
      var t = ease(Math.min(1, Math.max(0, pk.p)));
      ctx.fillStyle = C.accent;
      for (var k = 0; k < PK; k++) { var q = at(E[pk.ei], Math.max(0, t - k * .028), pk.rev); ctx.globalAlpha = 1 - k * .22; var s = pk.you ? 6 : 5; ctx.fillRect(q[0] - s/2, q[1] - s/2, s, s); }
    });
    ctx.globalAlpha = 1;
  }
  function step(now){
    var dt = Math.min(50, now - last); last = now;
    if (!reduce && now >= next) { spawn(now); next = now + 1500 + Math.random() * 1000; }
    for (var i = P.length - 1; i >= 0; i--) { P[i].p = (now - P[i].t0) / P[i].dur; if (P[i].p >= 1) { land(P[i]); P.splice(i, 1); } }
    for (var r = R.length - 1; r >= 0; r--) if (now - R[r].t0 > 1100) R.splice(r, 1);
    A.forEach(function(a){ for (var j = 0; j < N; j++) { if (a.lit[j] > 0) a.lit[j] = Math.max(0, a.lit[j] - dt / 2600); if (a.read[j] > 0) a.read[j] = Math.max(0, a.read[j] - dt / 900); } });
    draw(now);
    if (onscreen) requestAnimationFrame(step); else running = false;
  }
  function pick(ev){
    var r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, best = -1, bd = 1e9;
    A.forEach(function(a, i){ var d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = i; } });
    return bd < Math.max(48, W * .12) ? best : -1;
  }
  cv.addEventListener('pointermove', function(ev){ hover = pick(ev); cv.style.cursor = hover >= 0 ? 'pointer' : 'default'; });
  cv.addEventListener('pointerleave', function(){ hover = -1; });
  cv.addEventListener('click', function(ev){
    var i = pick(ev), now = performance.now();
    if (i < 0) { var e = E[Math.floor(Math.random() * E.length)]; i = e.a; }
    E.forEach(function(e, ei){ if (e.a === i || e.b === i) send(i, ei, now, true); });
    invite = 0; sent++;
    countEl.textContent = sent === 1 ? 'You sent a message' : 'You sent ' + sent + ' messages';
  });
  setTimeout(function(){ invite = 0; }, 9000);
  colors(); layout();
  if ('ResizeObserver' in window) new ResizeObserver(function(){ layout(); }).observe(cv);
  else window.addEventListener('resize', layout);
  var dm = window.matchMedia('(prefers-color-scheme: dark)');
  if (dm.addEventListener) dm.addEventListener('change', colors);
  var onscreen = true, running = true;
  function start(){ if (running) return; running = true; requestAnimationFrame(function(t){ last = t; step(t); }); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ onscreen = en[0].isIntersecting; if (onscreen) start(); }).observe(cv);
  requestAnimationFrame(function(t){ last = t; next = t + 600; step(t); });
})();
