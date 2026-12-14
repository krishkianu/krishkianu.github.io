/* =========================================================
   Palace gate — facade and carved doors, drawn as SVG
   Facade is a 400×760 scene; the doorway slot is filled by
   the HTML doors so they can swing open in 3D.
   ========================================================= */
const Gate = (() => {
  const f = (n) => +n.toFixed(2);

  // doorway slot
  const X0 = 112, W = 176, Y0 = 232, AH = 112, BOT = 600, H = BOT - Y0;

  // cusped arch: straight jambs, scalloped curve, slightly pointed apex
  function arch(x, y, w, h, ah, n = 6) {
    const key = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * (Math.PI / 2);
      key.push([x + (w / 2) * (1 - Math.cos(t)), y + ah - ah * Math.sin(t)]);
    }
    key[n] = [x + w / 2, y - ah * 0.1];
    const all = [...key, ...key.slice(0, -1).reverse().map(([px, py]) => [2 * x + w - px, py])];
    let d = `M${f(x)} ${f(y + h)}L${f(x)} ${f(y + ah)}`;
    const poly = [[x, y + h], [x, y + ah]];
    for (let i = 1; i < all.length; i++) {
      const [x0, y0] = all[i - 1], [x1, y1] = all[i];
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), k = L * 0.3;
      const cx = (x0 + x1) / 2 + (dy / L) * k, cy = (y0 + y1) / 2 - (dx / L) * k;
      d += `Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}`;
      for (let s = 1; s <= 10; s++) {
        const t = s / 10, u = 1 - t;
        poly.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
      }
    }
    d += `L${f(x + w)} ${f(y + h)}Z`;
    poly.push([x + w, y + h]);
    return { d, poly };
  }
  // concentric ring around the slot, `o` units out (negative = inset)
  const ring = (o, x = X0, y = Y0, w = W, bot = BOT, ah = AH) => arch(x - o, y - o, w + 2 * o, bot - (y - o), ah + o);

  // evenly spaced points (with tangent angle) along a polyline
  function along(poly, step, offset = step / 2) {
    const out = [];
    let carry = offset;
    for (let i = 1; i < poly.length; i++) {
      const [x0, y0] = poly[i - 1], [x1, y1] = poly[i];
      const L = Math.hypot(x1 - x0, y1 - y0);
      while (carry <= L) {
        const t = carry / L;
        out.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, a: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI });
        carry += step;
      }
      carry -= L;
    }
    return out;
  }

  /* ---------- small motifs ---------- */
  const rosette = (cx, cy, r, n, petal, core, line = "#7a5216") => {
    let s = `<g>`;
    for (let i = 0; i < n; i++) {
      s += `<ellipse cx="${f(cx)}" cy="${f(cy - r * 0.55)}" rx="${f(r * 0.24)}" ry="${f(r * 0.45)}" fill="${petal}" stroke="${line}" stroke-width="${f(r * 0.05)}" transform="rotate(${f((360 / n) * i)} ${f(cx)} ${f(cy)})"/>`;
    }
    return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.28)}" fill="${core}" stroke="${line}" stroke-width="${f(r * 0.05)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.1)}" fill="${line}"/></g>`;
  };
  const leaf = (x, y, len, ang, fill, rib = "#2f5d36") =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="M0 0C${f(len * 0.28)} ${f(len * 0.25)} ${f(len * 0.2)} ${f(len * 0.75)} 0 ${f(len)}C${f(-len * 0.2)} ${f(len * 0.75)} ${f(-len * 0.28)} ${f(len * 0.25)} 0 0Z" fill="${fill}"/><path d="M0 ${f(len * 0.08)}V${f(len * 0.9)}" stroke="${rib}" stroke-width=".4" opacity=".7"/></g>`;
  const marigold = (x, y, r, c, dk) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.68)}" fill="none" stroke="${dk}" stroke-width=".55" stroke-dasharray="1 .8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.3)}" fill="${dk}"/>`;
  const lotusBloom = (cx, cy, s) => {
    let g = "";
    [-50, -18, 18, 50].forEach((a) => (g += `<path d="M0 0C${3 * s} ${-3 * s} ${3 * s} ${-9 * s} 0 ${-13 * s}C${-3 * s} ${-9 * s} ${-3 * s} ${-3 * s} 0 0Z" fill="#f8c7cd" stroke="#d9778a" stroke-width=".4" transform="translate(${cx} ${cy}) rotate(${a})"/>`));
    [-34, 0, 34].forEach((a) => (g += `<path d="M0 0C${3.4 * s} ${-3 * s} ${3.2 * s} ${-10 * s} 0 ${-15 * s}C${-3.2 * s} ${-10 * s} ${-3.4 * s} ${-3 * s} 0 0Z" fill="#f2a1ae" stroke="#c9667b" stroke-width=".45" transform="translate(${cx} ${cy}) rotate(${a})"/>`));
    return g + `<ellipse cx="${cx}" cy="${cy - 2 * s}" rx="${2.4 * s}" ry="${1.4 * s}" fill="#f1c24b"/>`;
  };
  const lotusLeaf = (cx, cy, r) => {
    const a1 = (-75 * Math.PI) / 180, a2 = (-105 * Math.PI) / 180;
    let g = `<path d="M${cx} ${cy}L${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))}A${r} ${r} 0 1 1 ${f(cx + r * Math.cos(a2))} ${f(cy + r * Math.sin(a2))}Z" fill="#6f9b78" stroke="#46704f" stroke-width=".6"/>`;
    for (let i = 0; i < 7; i++) {
      const a = ((-60 + i * 50) * Math.PI) / 180;
      g += `<path d="M${cx} ${cy}L${f(cx + r * 0.85 * Math.cos(a))} ${f(cy + r * 0.85 * Math.sin(a))}" stroke="#a9cdb0" stroke-width=".4"/>`;
    }
    return g;
  };
  const diya = (cx, by) =>
    `<circle cx="${cx}" cy="${by - 12}" r="16" fill="url(#gGlow)" class="g-glow"/>
     <path d="M${cx - 9} ${by - 5}Q${cx} ${by + 4} ${cx + 9} ${by - 5}L${cx + 12} ${by - 7}L${cx + 8} ${by - 6}Z" fill="#b5542a" stroke="#7d3517" stroke-width=".5"/>
     <path d="M${cx - 9} ${by - 5}H${cx + 9}" stroke="#e8935a" stroke-width="1.1"/>
     <circle cx="${cx - 4}" cy="${by - 2}" r=".7" fill="#fff3e0"/><circle cx="${cx}" cy="${by - 1}" r=".7" fill="#fff3e0"/><circle cx="${cx + 4}" cy="${by - 2}" r=".7" fill="#fff3e0"/>
     <path class="g-flame" d="M${cx + 9} ${by - 6}C${cx + 6.6} ${by - 9} ${cx + 7.2} ${by - 13} ${cx + 9} ${by - 17}C${cx + 10.8} ${by - 13} ${cx + 11.4} ${by - 9} ${cx + 9} ${by - 6}Z" fill="url(#gFlame)"/>`;
  const kalash = (cx, by) => {
    let g = "";
    [-62, -32, 0, 32, 62].forEach((a, i) => (g += leaf(cx, by - 30, 15, 180 + a, i % 2 ? "#3f7d45" : "#5c9a52")));
    g += `<ellipse cx="${cx}" cy="${by - 38}" rx="6.6" ry="8.4" fill="#8a5a2b" stroke="#5e3a17" stroke-width=".5"/>
      <path d="M${cx - 3} ${by - 44}l2 10M${cx} ${by - 46}v12M${cx + 3} ${by - 44}l-2 10" stroke="#5e3a17" stroke-width=".4"/>
      <rect x="${cx - 6}" y="${by - 31}" width="12" height="7" fill="url(#gBrass)" stroke="#7a5216" stroke-width=".5"/>
      <ellipse cx="${cx}" cy="${by - 31}" rx="9" ry="2.4" fill="#e9c877" stroke="#7a5216" stroke-width=".5"/>
      <ellipse cx="${cx}" cy="${by - 13}" rx="14.5" ry="12.5" fill="url(#gBrass)" stroke="#7a5216" stroke-width=".6"/>
      <path d="M${cx - 14} ${by - 15}Q${cx} ${by - 10} ${cx + 14} ${by - 15}" stroke="#c0392b" stroke-width="1.2" fill="none"/>
      <path d="M${cx - 14} ${by - 13}Q${cx} ${by - 8} ${cx + 14} ${by - 13}" stroke="#f1c24b" stroke-width=".7" fill="none"/>
      <circle cx="${cx}" cy="${by - 19}" r="1.6" fill="#c0392b"/>
      <ellipse cx="${cx}" cy="${by}" rx="8" ry="2" fill="#a77b3a"/>`;
    return g;
  };

  /* ---------- facade ---------- */
  function facade() {
    let s = "";

    // wall + canopy of lotus petals
    s += `<rect width="400" height="600" fill="#f2cdbf"/><rect width="400" height="600" fill="url(#gWallTex)"/>`;
    const cx = 200, cy = 140;
    for (let rg = 13; rg >= 0; rg--) {
      const r = 34 + rg * 18, n = Math.max(6, Math.round((Math.PI * r) / 16)), len = 23, wid = ((Math.PI * r) / n) * 0.6;
      for (let i = 0; i < n; i++) {
        const a = Math.PI + ((i + 0.5) / n) * Math.PI;
        const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a), deg = (a * 180) / Math.PI + 90;
        const P = (k) => `M0 ${f(-len * 0.1 * k)}C${f(wid * k)} ${f(-len * 0.1 * k)} ${f(wid * 0.62 * k)} ${f(-len * k)} 0 ${f(-len * 1.12 * k)}C${f(-wid * 0.62 * k)} ${f(-len * k)} ${f(-wid * k)} ${f(-len * 0.1 * k)} 0 ${f(-len * 0.1 * k)}Z`;
        s += `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(deg)})"><path d="${P(1)}" fill="url(#gPetal)" stroke="#c4705f" stroke-width=".75"/><path d="${P(0.66)}" fill="none" stroke="#fff3ee" stroke-width=".55" opacity=".9"/><path d="M0 ${f(-len * 0.3)}V${f(-len * 0.82)}" stroke="#d98674" stroke-width=".45"/><circle cy="${f(-len * 0.16)}" r=".9" fill="#c4705f"/></g>`;
      }
    }
    s += `<path d="M168 140A32 32 0 0 1 232 140Z" fill="#9cc2ad" stroke="#f7eddc" stroke-width="3"/>`;
    for (let i = 0; i < 9; i++) s += `<ellipse cx="200" cy="121" rx="2.6" ry="8" fill="#e2b964" stroke="#a77b3a" stroke-width=".4" transform="rotate(${-80 + i * 20} 200 140)"/>`;
    s += `<path d="M190 140A10 10 0 0 1 210 140Z" fill="#f3dc9a" stroke="#a77b3a"/>`;

    // frieze band
    s += `<rect y="134" width="400" height="4" fill="#e39c8c"/><rect y="138" width="400" height="12" fill="#9cc2ad"/><rect y="150" width="400" height="3" fill="#f7eddc"/>`;
    for (let x = 3; x < 400; x += 6) s += `<circle cx="${x}" cy="144" r="1.7" fill="#f7eddc" stroke="#7aa48f" stroke-width=".3"/>`;

    // side panels: jaali window over a lotus plant
    [[22, 1], [346, -1]].forEach(([px, dir]) => {
      const w = 32, mid = px + w / 2;
      s += `<rect x="${px - 3}" y="165" width="${w + 6}" height="428" fill="#f7eddc" stroke="#e5cfa8"/>`;
      s += `<rect x="${px}" y="168" width="${w}" height="422" fill="#9cc2ad"/><rect x="${px + 2.5}" y="170.5" width="${w - 5}" height="417" fill="none" stroke="#e39c8c" stroke-width="1"/>`;
      const jw = arch(px + 4, 182, w - 8, 66, 14, 3);
      s += `<path d="${jw.d}" fill="url(#gJaaliW)" stroke="#f7eddc" stroke-width="2"/><path d="M${px + 2} 250H${px + w - 2}" stroke="#f7eddc" stroke-width="3"/>`;
      s += `<path d="M${mid} 584C${mid - 6 * dir} 540 ${mid + 7 * dir} 500 ${mid} 455S${mid - 6 * dir} 360 ${mid + 1 * dir} 300" fill="none" stroke="#4f7a5a" stroke-width="1.4"/>`;
      s += `<path d="M${mid} 520C${mid + 6 * dir} 500 ${mid + 9 * dir} 480 ${mid + 8 * dir} 432" fill="none" stroke="#4f7a5a" stroke-width="1.1"/>`;
      s += `<path d="M${mid} 470C${mid - 5 * dir} 440 ${mid - 9 * dir} 410 ${mid - 8 * dir} 372" fill="none" stroke="#4f7a5a" stroke-width="1.1"/>`;
      s += lotusLeaf(mid - 6 * dir, 560, 9) + lotusLeaf(mid + 7 * dir, 515, 8) + lotusLeaf(mid - 7 * dir, 410, 7);
      s += lotusBloom(mid + 1 * dir, 302, 0.95) + lotusBloom(mid + 8 * dir, 434, 0.7) + lotusBloom(mid - 8 * dir, 374, 0.65);
      s += `<ellipse cx="${mid + 5 * dir}" cy="340" rx="2.4" ry="5" fill="#f2a1ae" stroke="#c9667b" stroke-width=".4"/><path d="M${mid + 5 * dir} 345q-2 10 -4 ${18}" stroke="#4f7a5a" fill="none" stroke-width=".8"/>`;
      s += `<path d="M${px} 584h${w}" stroke="#6f9b78" stroke-width="5"/>`;
      for (let x = px + 2; x < px + w; x += 4) s += `<path d="M${x} 582q2 -5 1 -9" stroke="#4f7a5a" stroke-width=".7" fill="none"/>`;
    });

    // rectangular cream frame with floral border
    s += `<rect x="60" y="153" width="280" height="447" fill="#f7eddc"/>`;
    s += `<rect x="60" y="153" width="280" height="447" fill="none" stroke="#c9a35a" stroke-width="1.6"/>`;
    s += `<rect x="64" y="157" width="272" height="443" fill="none" stroke="#e39c8c" stroke-width=".7"/>`;

    // spandrel vines
    [[92, 182, 1], [308, 182, -1]].forEach(([x, y, d]) => {
      s += `<path d="M${x - 22 * d} ${y - 18}C${x - 8 * d} ${y - 4} ${x + 6 * d} ${y - 6} ${x + 22 * d} ${y - 20}" fill="none" stroke="#6f9b78" stroke-width=".9"/>`;
      for (let i = 0; i < 5; i++) s += leaf(x - 16 * d + i * 8 * d, y - 12 + Math.abs(i - 2) * 2, 6, d * (i % 2 ? 140 : 40), i % 2 ? "#6f9b78" : "#8fb59b");
      s += rosette(x, y - 6, 7, 8, "#f2a1ae", "#f1c24b", "#c9667b");
    });

    // columns on the jambs
    [60, 328].forEach((x) => {
      s += `<rect x="${x}" y="350" width="12" height="236" fill="#f3e6cf" stroke="#d8c3a0" stroke-width=".6"/>`;
      for (let i = 1; i < 4; i++) s += `<path d="M${x + i * 3} 354V582" stroke="#d8c3a0" stroke-width=".6"/>`;
      s += `<path d="M${x - 3} 350h18l-3 -6h-12Z" fill="#e8d6b4" stroke="#c9a35a" stroke-width=".6"/><rect x="${x - 2}" y="340" width="16" height="4" fill="#c9a35a"/>`;
      s += `<rect x="${x - 3}" y="586" width="18" height="14" fill="#e8d6b4" stroke="#c9a35a" stroke-width=".6"/><path d="M${x - 3} 591h18" stroke="#c9a35a" stroke-width=".5"/>`;
      for (let y = 362; y < 580; y += 28) s += `<circle cx="${x + 6}" cy="${y}" r="1.6" fill="#e39c8c"/>`;
    });

    // carved arch bands, outermost first
    const R40 = ring(40);
    s += `<path d="${R40.d}" fill="#efe0c6" stroke="#c9a35a" stroke-width="1.2"/>`;
    along(ring(33).poly, 9.5).forEach((p, i) => {
      s += i % 2
        ? `<g transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.a)})"><path d="M0 -3.4C2 -1.6 2 1.6 0 3.4C-2 1.6 -2 -1.6 0 -3.4Z" fill="#c9a35a"/><circle r="1" fill="#f7eddc"/></g>`
        : rosette(p.x, p.y, 3.6, 6, "#f2a1ae", "#f1c24b", "#c9667b");
    });
    s += `<path d="${ring(26).d}" fill="#e39c8c"/>`;
    s += `<path d="${ring(24.5).d}" fill="#9cc2ad"/>`;
    along(ring(17.5).poly, 6).forEach((p) => (s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="1.25" fill="#f7eddc"/>`));
    s += `<path d="${ring(11).d}" fill="#f7eddc"/>`;
    s += `<path d="${ring(6).d}" fill="#c9a35a"/>`;
    s += `<path d="${ring(4.5).d}" fill="#f1e3c8"/>`;
    s += `<path d="${ring(0).d}" fill="#3b2412" id="slot"/>`;

    // keystone medallion
    s += `<circle cx="200" cy="${Y0 - 44 - AH * 0.12}" r="10" fill="#9cc2ad" stroke="#c9a35a" stroke-width="1.5"/>` + rosette(200, Y0 - 44 - AH * 0.12, 7, 10, "#f3dc9a", "#e39c8c", "#a77b3a");

    // toran: mango leaves, marigold swags, hanging strands
    const ty = 156, hooks = [];
    for (let x = 66; x <= 334.1; x += 33.5) hooks.push(x);
    for (let x = 64; x <= 336; x += 6.2) s += leaf(x, ty, 12 + ((x * 7) % 5), ((x * 13) % 17) - 8, (x / 6.2) % 2 < 1 ? "#3f7d45" : "#5c9a52");
    s += `<path d="M62 ${ty}H338" stroke="#a5402a" stroke-width="1"/>`;
    for (let i = 1; i < hooks.length; i++) {
      const xa = hooks[i - 1], xb = hooks[i], xm = (xa + xb) / 2;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, u = 1 - t;
        const x = u * u * xa + 2 * u * t * xm + t * t * xb, y = u * u * ty + 2 * u * t * (ty + 30) + t * t * ty;
        s += marigold(x, y, 3.3, k % 2 ? "#f9b51e" : "#f58a1f", k % 2 ? "#d98a0b" : "#c4560f");
      }
    }
    hooks.forEach((x, i) => {
      for (let k = 0; k < 3; k++) s += marigold(x, ty + 5 + k * 5.6, 2.9, k % 2 ? "#f9b51e" : "#f58a1f", "#c4560f");
      s += leaf(x, ty + 20, 11, 0, i % 2 ? "#3f7d45" : "#5c9a52");
    });
    [62, 338].forEach((x) => {
      for (let y = ty + 6; y < 300; y += 5.8) s += marigold(x, y, 3, ((y - ty) / 5.8) % 2 < 1 ? "#f58a1f" : "#f9b51e", "#c4560f");
      s += `<path d="M${x - 4} 312q0 -8 4 -9q4 1 4 9Z" fill="url(#gBrass)" stroke="#7a5216" stroke-width=".5"/><circle cx="${x}" cy="313" r="1.2" fill="#7a5216"/>`;
    });

    // threshold, steps, marble floor
    s += `<rect x="104" y="597" width="192" height="5" fill="#a77b3a"/>`;
    s += `<rect y="600" width="400" height="160" fill="url(#gMarble)"/>`;
    for (let x = -400; x <= 800; x += 56) s += `<path d="M${f(200 + (x - 200) * 0.18)} 634L${x} 760" stroke="#d9c7a6" stroke-width=".6" opacity=".7"/>`;
    [646, 664, 690, 724].forEach((y) => (s += `<path d="M0 ${y}H400" stroke="#d9c7a6" stroke-width=".6" opacity=".7"/>`));
    s += `<rect x="64" y="616" width="272" height="18" fill="#efe3cc"/><rect x="64" y="616" width="272" height="3" fill="#fbf5ea"/><rect x="64" y="631" width="272" height="3" fill="#d7c4a2"/>`;
    s += `<rect x="84" y="600" width="232" height="16" fill="#f3e9d6"/><rect x="84" y="600" width="232" height="3" fill="#fffaf0"/><rect x="84" y="613" width="232" height="3" fill="#dccaa9"/>`;
    for (let x = 92; x < 316; x += 16) s += `<path d="M${x} 606l3 3l-3 3l-3 -3Z" fill="#e39c8c" opacity=".7"/>`;

    // rangoli (seen in perspective)
    let rg = "";
    const petalRing = (r, n, len, wid, fill, stroke) => {
      for (let i = 0; i < n; i++) rg += `<path d="M0 ${-r}C${wid} ${-r - len * 0.3} ${wid * 0.6} ${-r - len} 0 ${-r - len * 1.1}C${-wid * 0.6} ${-r - len} ${-wid} ${-r - len * 0.3} 0 ${-r}Z" fill="${fill}" stroke="${stroke}" stroke-width="1" transform="rotate(${f((360 / n) * i + (n % 2 ? 0 : 180 / n))})"/>`;
    };
    rg += `<circle r="118" fill="none" stroke="#fffaf0" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
    petalRing(86, 24, 26, 9, "#f58a1f", "#c4560f");
    rg += `<circle r="86" fill="#c0392b"/>`;
    petalRing(62, 16, 24, 11, "#e85d8a", "#a8325a");
    rg += `<circle r="62" fill="#f6c945"/>`;
    petalRing(40, 12, 20, 9, "#3f9b6a", "#256b46");
    rg += `<circle r="40" fill="#fffaf0"/>`;
    petalRing(14, 8, 20, 7, "#8e44ad", "#5e2a75");
    rg += `<circle r="12" fill="#f58a1f"/><circle r="5" fill="#c0392b"/>`;
    for (let i = 0; i < 24; i++) rg += `<circle cx="${f(74 * Math.cos((i * Math.PI) / 12))}" cy="${f(74 * Math.sin((i * Math.PI) / 12))}" r="2.6" fill="#fffaf0"/>`;
    s += `<g transform="translate(200 700) scale(1 .32)">${rg}</g>`;

    // scattered petals
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % 400, y = 640 + ((i * 53) % 118);
      if (Math.abs(x - 200) < 128 && Math.abs(y - 700) < 40) continue;
      s += `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.2" fill="${["#f58a1f", "#e85d8a", "#f9b51e", "#fffaf0"][i % 4]}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`;
    }

    // kalash and diyas
    s += kalash(74, 616) + kalash(326, 616);
    s += diya(104, 600) + diya(296, 600) + diya(120, 703) + diya(280, 703) + diya(160, 744) + diya(240, 744);

    // vignette
    s += `<rect width="400" height="760" fill="url(#gVig)" pointer-events="none"/>`;

    return `<defs>
      <pattern id="gWallTex" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M5 1.5L8.5 5L5 8.5L1.5 5Z" fill="none" stroke="#e5a998" stroke-width=".45" opacity=".55"/></pattern>
      <pattern id="gJaaliW" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f7eddc"/><path d="M3 0L6 3L3 6L0 3Z" fill="#7aa48f"/><circle cx="3" cy="3" r=".8" fill="#f7eddc"/></pattern>
      <radialGradient id="gPetal" cx=".5" cy="1" r="1.05"><stop offset="0" stop-color="#fde8de"/><stop offset=".55" stop-color="#f6c0b0"/><stop offset="1" stop-color="#ec9f8b"/></radialGradient>
      <radialGradient id="gBrass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2c4"/><stop offset=".4" stop-color="#e2b660"/><stop offset="1" stop-color="#8a5f22"/></radialGradient>
      <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f46b1b"/><stop offset=".45" stop-color="#ffc93c"/><stop offset="1" stop-color="#fff6c8"/></linearGradient>
      <radialGradient id="gGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <linearGradient id="gMarble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efe1"/><stop offset="1" stop-color="#e4d2b4"/></linearGradient>
      <radialGradient id="gVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#3a0f22" stop-opacity="0"/><stop offset="1" stop-color="#3a0f22" stop-opacity=".32"/></radialGradient>
    </defs>${s}`;
  }

  /* ---------- the doors (one drawing, each leaf shows its half) ---------- */
  function doors(p) {
    const w = W, h = H, ah = AH, half = w / 2;
    const id = (n) => p + n;
    let s = `<defs>
      <linearGradient id="${id("m")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f6122"/><stop offset=".18" stop-color="#d3a656"/><stop offset=".42" stop-color="#f4dc98"/><stop offset=".56" stop-color="#e8c77a"/><stop offset=".82" stop-color="#b98a3c"/><stop offset="1" stop-color="#7f5419"/></linearGradient>
      <linearGradient id="${id("r")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d58e"/><stop offset=".5" stop-color="#c99a48"/><stop offset="1" stop-color="#8a5f22"/></linearGradient>
      <radialGradient id="${id("s")}" cx=".32" cy=".3" r=".75"><stop offset="0" stop-color="#fff6d6"/><stop offset=".45" stop-color="#e2b660"/><stop offset="1" stop-color="#6e4813"/></radialGradient>
      <pattern id="${id("j")}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#b4823a"/><path d="M0 0L8 8M8 0L0 8" stroke="#f0d088" stroke-width="1.3"/><path d="M0 0L8 8M8 0L0 8" stroke="#6e4813" stroke-width=".4" transform="translate(.5 .6)"/><circle cx="4" cy="4" r="1.25" fill="#f6e3a6" stroke="#6e4813" stroke-width=".3"/><circle cx="0" cy="0" r="1" fill="#f6e3a6"/><circle cx="8" cy="0" r="1" fill="#f6e3a6"/><circle cx="0" cy="8" r="1" fill="#f6e3a6"/><circle cx="8" cy="8" r="1" fill="#f6e3a6"/></pattern>
      <filter id="${id("e")}" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx=".55" dy=".75" stdDeviation=".3" flood-color="#3e2504" flood-opacity=".8"/></filter>
      <clipPath id="${id("c")}"><path d="${arch(10, 10, w - 20, h, ah - 10).d}"/></clipPath>
    </defs>`;

    const top = -ah * 0.12;
    s += `<rect x="0" y="${top}" width="${half}" height="${h - top}" fill="url(#${id("m")})"/><rect x="${half}" y="${top}" width="${half}" height="${h - top}" fill="url(#${id("m")})"/>`;

    // carved lotus sunburst in the arch head
    let sun = "";
    for (let rg = 5; rg >= 0; rg--) {
      const r = 12 + rg * 15, n = Math.round((Math.PI * r) / 11), len = 17, wid = ((Math.PI * r) / n) * 0.55;
      for (let i = 0; i < n; i++) {
        const a = Math.PI + ((i + 0.5) / n) * Math.PI, deg = (a * 180) / Math.PI + 90;
        sun += `<path d="M0 0C${f(wid)} ${f(-len * 0.2)} ${f(wid * 0.6)} ${f(-len)} 0 ${f(-len * 1.1)}C${f(-wid * 0.6)} ${f(-len)} ${f(-wid)} ${f(-len * 0.2)} 0 0Z" fill="${rg % 2 ? "#e9c877" : "#f3dc9a"}" stroke="#7a5216" stroke-width=".5" transform="translate(${f(half + r * Math.cos(a))} ${f(ah + 4 + r * Math.sin(a))}) rotate(${f(deg)})"/>`;
      }
    }
    sun += `<path d="M${half - 12} ${ah + 4}A12 12 0 0 1 ${half + 12} ${ah + 4}Z" fill="#f3dc9a" stroke="#7a5216" stroke-width=".6"/>`;
    s += `<g clip-path="url(#${id("c")})" filter="url(#${id("e")})">${sun}</g>`;

    // raised border following the arch, studded
    const inner = arch(6, 6, w - 12, h, ah - 6);
    s += `<path d="${inner.d}" fill="none" stroke="#6e4813" stroke-width="1.8"/><path d="${inner.d}" fill="none" stroke="#f6e3a6" stroke-width=".7" transform="translate(-.6 -.6)"/>`;
    along(arch(3, 3, w - 6, h, ah - 3).poly, 7).forEach((pt) => (s += `<circle cx="${f(pt.x)}" cy="${f(pt.y)}" r="1.7" fill="url(#${id("s")})"/>`));

    // transom rail
    s += `<rect x="6" y="${ah + 4}" width="${w - 12}" height="10" fill="url(#${id("r")})" stroke="#6e4813" stroke-width=".6"/>`;
    for (let x = 12; x < w - 8; x += 7) s += `<circle cx="${x}" cy="${ah + 9}" r="1.9" fill="url(#${id("s")})"/>`;

    // panels on each leaf
    const rows = [[ah + 20, 70], [ah + 98, 92], [ah + 198, 46]];
    let pan = "";
    [0, half].forEach((ox) => {
      const px = ox + 12, pw = half - 22;
      rows.forEach(([py, ph], ri) => {
        pan += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#9c6c27" stroke="#5e3a0c" stroke-width="1"/>`;
        pan += `<path d="M${px} ${py + ph}V${py}H${px + pw}" fill="none" stroke="#f6e3a6" stroke-width=".9"/>`;
        pan += `<rect x="${px + 4}" y="${py + 4}" width="${pw - 8}" height="${ph - 8}" fill="url(#${id("j")})" stroke="#5e3a0c" stroke-width=".8"/>`;
        pan += `<path d="M${px + 4} ${py + ph - 4}H${px + pw - 4}V${py + 4}" fill="none" stroke="#f6e3a6" stroke-width=".6"/>`;
        const mcx = px + pw / 2, mcy = py + ph / 2, mr = ri === 1 ? 15 : ri === 0 ? 12 : 9;
        pan += `<circle cx="${mcx}" cy="${mcy}" r="${mr + 2.5}" fill="#c99a48" stroke="#5e3a0c" stroke-width=".7"/>`;
        pan += rosette(mcx, mcy, mr, ri === 1 ? 12 : 8, "#f3dc9a", "#e2b660", "#5e3a0c");
        [[px + 2, py + 2], [px + pw - 2, py + 2], [px + 2, py + ph - 2], [px + pw - 2, py + ph - 2]].forEach(([qx, qy]) => (pan += `<circle cx="${qx}" cy="${qy}" r="2.2" fill="url(#${id("s")})"/>`));
      });
      // studs on the rails between panels
      [ah + 94, ah + 194, h - 10].forEach((ry) => {
        for (let x = ox + 10; x < ox + half - 6; x += 7) pan += `<circle cx="${x}" cy="${ry}" r="1.6" fill="url(#${id("s")})"/>`;
      });
    });
    s += `<g filter="url(#${id("e")})">${pan}</g>`;

    // meeting stile with beading
    s += `<rect x="${half - 3}" y="${ah + 4}" width="6" height="${h - ah - 4}" fill="url(#${id("m")})" stroke="#5e3a0c" stroke-width=".6"/>`;
    for (let y = ah + 10; y < h - 4; y += 5) s += `<circle cx="${half}" cy="${y}" r="1.3" fill="url(#${id("s")})"/>`;

    // knockers
    [half - 10, half + 10].forEach((kx) => {
      const ky = ah + 134;
      s += `<g filter="url(#${id("e")})">${rosette(kx, ky, 6.5, 10, "#f3dc9a", "#d9a94e", "#5e3a0c")}
        <circle cx="${kx}" cy="${ky + 9}" r="7.2" fill="none" stroke="#6e4813" stroke-width="2.6"/>
        <circle cx="${kx}" cy="${ky + 9}" r="7.2" fill="none" stroke="#f1d58e" stroke-width="1.3"/></g>`;
    });

    // kick plate
    s += `<path d="M2 ${h - 4}V${h - 18}q${half / 4 - 1} -5 ${half / 2 - 1} 0t${half / 2 - 1} 0t${half / 2 - 1} 0t${half / 2 - 1} 0V${h - 4}Z" fill="#8a5f22" opacity=".55"/>`;
    s += `<rect x="0" y="${h - 4}" width="${w}" height="4" fill="#5e3a0c"/>`;
    return s;
  }

  /* ---------- mount + layout ---------- */
  function draw() {
    document.getElementById("facade").innerHTML = facade();
    const mask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${X0} ${Y0 - AH * 0.1} ${W} ${H + AH * 0.1}' preserveAspectRatio='none'><path d='${ring(0).d}'/></svg>`)}")`;
    const dw = document.getElementById("doorway");
    dw.style.webkitMaskImage = dw.style.maskImage = mask;
    document.querySelector(".leaf-l").innerHTML = `<svg viewBox="0 ${-AH * 0.1} ${W / 2} ${H + AH * 0.1}" preserveAspectRatio="none">${doors("dl")}</svg>`;
    document.querySelector(".leaf-r").innerHTML = `<svg viewBox="${W / 2} ${-AH * 0.1} ${W / 2} ${H + AH * 0.1}" preserveAspectRatio="none">${doors("dr")}</svg>`;
    place();
    addEventListener("resize", place);
  }

  // pin the HTML doorway over the slot drawn in the facade
  function place() {
    const stage = document.getElementById("gateStage");
    if (stage.dataset.opening) return;
    const slot = document.getElementById("slot").getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const top = slot.top - st.top;
    Object.assign(document.getElementById("doorway").style, {
      left: slot.left - st.left + "px", top: top + "px",
      width: slot.width + "px", height: slot.height + "px",
    });
  }

  return { draw, place };
})();
