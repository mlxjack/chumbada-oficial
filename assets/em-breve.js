// Em breve — fundo do mar animado (bolhas, partículas e cardume) + medidor de profundidade.
(() => {
  document.getElementById('ano').textContent = new Date().getFullYear();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('mar');
  const ctx = cv.getContext('2d');
  let W, H, dpr;
  const bolhas = [];
  const poeira = [];
  const peixes = [];
  let mx = 0.5, my = 0.5;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });

  const rnd = (a, b) => a + Math.random() * (b - a);
  function novaBolha(y) {
    return { x: rnd(0, W), y: y ?? H + rnd(0, H * 0.3), r: rnd(1.5, 6) * dpr, v: rnd(0.4, 1.6) * dpr, f: rnd(0, 6.28), a: rnd(0.15, 0.55) };
  }
  for (let i = 0; i < 70; i++) bolhas.push(novaBolha(rnd(0, H)));
  for (let i = 0; i < 120; i++) poeira.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.4, 1.6) * dpr, v: rnd(0.05, 0.25) * dpr, a: rnd(0.08, 0.35) });
  function novoPeixe() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const n = Math.floor(rnd(5, 11));
    const y = rnd(H * 0.55, H * 0.92);
    const s = rnd(0.6, 1.3) * dpr;
    return { dir, x: dir > 0 ? -200 * dpr : W + 200 * dpr, y, s, v: rnd(0.8, 1.8) * dpr, n, off: Array.from({ length: n }, () => [rnd(-70, 70) * dpr, rnd(-26, 26) * dpr, rnd(0, 6.28)]) };
  }
  peixes.push(novoPeixe());

  function peixe(x, y, s, dir, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    const cauda = Math.sin(t) * 3;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.quadraticCurveTo(0, -5, -9, 0);
    ctx.quadraticCurveTo(0, 5, 10, 0);
    ctx.moveTo(-8, 0);
    ctx.lineTo(-15, -5 + cauda);
    ctx.lineTo(-15, 5 + cauda);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  let t0 = performance.now();
  function frame(t) {
    const dt = Math.min(48, t - t0) / 16.67;
    t0 = t;
    ctx.clearRect(0, 0, W, H);
    // poeira em suspensão
    for (const p of poeira) {
      p.y -= p.v * dt;
      p.x += Math.sin((t / 4000) + p.y / 200) * 0.15 * dpr;
      if (p.y < -5) { p.y = H + 5; p.x = rnd(0, W); }
      ctx.fillStyle = `rgba(190,225,255,${p.a})`;
      ctx.beginPath(); ctx.arc(p.x + (mx - 0.5) * 20 * dpr, p.y, p.r, 0, 6.28); ctx.fill();
    }
    // cardume
    ctx.fillStyle = 'rgba(120,185,220,.22)';
    for (let i = peixes.length - 1; i >= 0; i--) {
      const f = peixes[i];
      f.x += f.v * f.dir * dt;
      for (const [ox, oy, ph] of f.off) peixe(f.x + ox, f.y + oy + Math.sin(t / 600 + ph) * 4 * dpr, f.s, f.dir, t / 120 + ph);
      if ((f.dir > 0 && f.x > W + 260 * dpr) || (f.dir < 0 && f.x < -260 * dpr)) peixes.splice(i, 1);
    }
    if (peixes.length < 2 && Math.random() < 0.004) peixes.push(novoPeixe());
    // bolhas
    for (let i = 0; i < bolhas.length; i++) {
      const b = bolhas[i];
      b.y -= b.v * dt;
      b.f += 0.03 * dt;
      const x = b.x + Math.sin(b.f) * 6 * dpr + (mx - 0.5) * 40 * dpr * (b.r / (6 * dpr));
      if (b.y < -20) bolhas[i] = novaBolha();
      ctx.strokeStyle = `rgba(210,240,255,${b.a})`;
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.28); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${b.a * 0.6})`;
      ctx.beginPath(); ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, 6.28); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Medidor de profundidade: desce até ~12 m enquanto a isca afunda e depois oscila.
  const prof = document.getElementById('prof');
  const inicio = performance.now();
  function medir(t) {
    const s = (t - inicio) / 1000;
    const base = Math.min(1, s / 3);
    const v = 12.4 * (1 - Math.pow(1 - base, 3)) + (s > 3 ? Math.sin(s * 0.9) * 0.35 : 0);
    prof.textContent = v.toFixed(1).replace('.', ',') + ' m';
    if (!reduce) requestAnimationFrame(medir);
  }
  requestAnimationFrame(medir);
})();
