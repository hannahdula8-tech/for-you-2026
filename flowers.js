/* flowers.js: hand-drawn SVG art for Petal & Pearl (flowers, wrapping paper, bow, shop scene).
   Everything is plain SVG, so it looks the same on every device (no emoji needed). */
const FlowerArt = (() => {
  const O = 'stroke="#7d5560" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"';
  const R = (a, s) => `<g transform="rotate(${a} 24 24)">${s}</g>`;
  const ring = (n, s, off = 0) => Array.from({ length: n }, (_, i) => R(off + i * 360 / n, s)).join("");
  const dots = (pts, r, f) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join("");

  const roseLike = (outer, mid, core, line) =>
    ring(5, `<ellipse cx="24" cy="12.5" rx="8" ry="9" fill="${outer}" ${O}/>`) +
    ring(5, `<ellipse cx="24" cy="16.5" rx="6" ry="6.8" fill="${mid}" ${O}/>`, 36) +
    `<circle cx="24" cy="24" r="6.4" fill="${core}" ${O}/>` +
    `<path d="M20.5 24a3.5 3.5 0 0 1 7 0 5 5 0 0 1-10 0 6.5 6.5 0 0 1 13-.5" fill="none" stroke="${line}" stroke-width="1" stroke-linecap="round"/>`;

  const heads = {
    Daisy: () => ring(12, `<ellipse cx="24" cy="12" rx="3.3" ry="9" fill="#fffdf7" ${O}/>`) +
      `<circle cx="24" cy="24" r="6" fill="#f3c34f" ${O}/>` + dots([[22.3, 22.5], [25.5, 25.5], [26, 22]], 1, "#fbe38f"),
    Tulip: () => `<path d="M11 9Q7 31 24 41Q16 27 21 13Z" fill="#dd7a9a" ${O}/><path d="M37 9Q41 31 24 41Q32 27 27 13Z" fill="#dd7a9a" ${O}/>` +
      `<path d="M24 5Q38 14 34 28Q31 38 24 42Q17 38 14 28Q10 14 24 5Z" fill="#ee9db7" ${O}/><path d="M24 11Q27 22 24 35" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>`,
    Rose: () => roseLike("#d9526f", "#e56f8b", "#c93f5f", "#f6a8ba"),
    Sunflower: () => ring(16, `<ellipse cx="24" cy="9.5" rx="2.9" ry="8.5" fill="#f2b52f" ${O}/>`) +
      ring(16, `<ellipse cx="24" cy="12" rx="2.9" ry="7.5" fill="#f8cf4f" ${O}/>`, 11.25) +
      `<circle cx="24" cy="24" r="9" fill="#6a4326" ${O}/>` + dots([[24, 19], [28, 22], [29, 26], [25, 29.5], [21, 29], [18.5, 25], [19, 21], [24, 24.2]], 1.3, "#9a6a35"),
    "Cherry blossom": () => ring(5, `<path d="M24 24C15.5 19 15.5 6.5 21.4 5.2 23 6.3 25 6.3 26.6 5.2 32.5 6.5 32.5 19 24 24Z" fill="#f8c4d6" ${O}/>`) +
      ring(8, `<path d="M24 24V16" stroke="#d85e83" stroke-width=".8"/><circle cx="24" cy="15.4" r="1" fill="#d85e83"/>`) + `<circle cx="24" cy="24" r="2.2" fill="#f3d46a"/>`,
    Lavender: () => {
      let s = `<path d="M24 46V12" stroke="#7fa774" stroke-width="1.6"/>`;
      for (let i = 0; i < 7; i++) {
        const y = 34 - i * 4.6, w = 3.6 - i * .12;
        s += `<ellipse cx="${24 - w}" cy="${y}" rx="2.5" ry="3.4" transform="rotate(-25 ${24 - w} ${y})" fill="${i % 2 ? "#b59ce0" : "#9f84cc"}" ${O}/>` +
             `<ellipse cx="${24 + w}" cy="${y - 1.8}" rx="2.5" ry="3.4" transform="rotate(25 ${24 + w} ${y - 1.8})" fill="${i % 2 ? "#9f84cc" : "#b59ce0"}" ${O}/>`;
      }
      return s + `<ellipse cx="24" cy="4.5" rx="2.2" ry="3.4" fill="#b59ce0" ${O}/>`;
    },
    Peony: () => ring(9, `<ellipse cx="24" cy="11" rx="7" ry="9" fill="#f2a9c1" ${O}/>`) +
      ring(8, `<ellipse cx="24" cy="14" rx="6" ry="7.5" fill="#ea8fae" ${O}/>`, 20) +
      ring(6, `<ellipse cx="24" cy="17.5" rx="4.6" ry="5.6" fill="#e0759a" ${O}/>`, 10) +
      `<circle cx="24" cy="24" r="3.8" fill="#d4608a" ${O}/>`,
    Orchid: () => `<ellipse cx="24" cy="11" rx="5.5" ry="9.5" fill="#c9a2e3" ${O}/>` +
      R(-58, `<ellipse cx="24" cy="12" rx="5" ry="9" fill="#c9a2e3" ${O}/>`) + R(58, `<ellipse cx="24" cy="12" rx="5" ry="9" fill="#c9a2e3" ${O}/>`) +
      `<ellipse cx="11.5" cy="22" rx="9.5" ry="7.5" transform="rotate(-15 11.5 22)" fill="#dcbcf0" ${O}/><ellipse cx="36.5" cy="22" rx="9.5" ry="7.5" transform="rotate(15 36.5 22)" fill="#dcbcf0" ${O}/>` +
      `<ellipse cx="24" cy="31" rx="6" ry="7" fill="#9b57bd" ${O}/><circle cx="24" cy="25.5" r="3" fill="#f3d36a" ${O}/>`,
    "Golden rose": () => roseLike("#d9a935", "#ecc455", "#c4932a", "#fff0b0") +
      `<path d="M39 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z M8 36l.8 2.4 2.4.8-2.4.8L8 42.4l-.8-2.4L4.8 39l2.4-.8z" fill="#fff6c9" stroke="#d9a935" stroke-width=".4"/>`
  };

  const leaf = (x, y, r, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0Q6-5 13 0Q6 5 0 0Z" fill="#8fb685" ${O}/>`;
  const headSvg = (name, size = 48) => `<svg class="flower-svg" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="${name}">${(heads[name] || heads.Daisy)()}</svg>`;
  const svg = (name, size = 48) => `<svg class="flower-svg" width="${size}" height="${size}" viewBox="0 0 48 56" role="img" aria-label="${name}"><path d="M24 36Q23 47 24 56" stroke="#7fa774" stroke-width="2" fill="none" stroke-linecap="round"/>${leaf(24, 49, -30)}${leaf(24, 46, -150)}<g transform="translate(0 -2)">${(heads[name] || heads.Daisy)()}</g></svg>`;

  // A little bucket with three stems: used on the shelf cards and in the shop window.
  const bucketInner = name => {
    const h = (x, y, s, r) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 48 48" overflow="visible" style="overflow:visible"><g transform="rotate(${r} 24 24)">${(heads[name] || heads.Daisy)()}</g></svg>`;
    return `<path d="M32 40Q22 30 19 24M32 40Q32 28 32 20M32 40Q42 30 45 25" stroke="#7fa774" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
      h(8, 8, 22, -10) + h(21, 1, 22, 0) + h(34, 9, 22, 12) +
      `<path d="M15 38H49L45 60Q32 63 19 60Z" fill="#f6e6d6" ${O}/><path d="M16 44H48L47 49H17Z" fill="#efb8cb" opacity=".85"/><path d="M15 38H49" stroke="#7d5560" stroke-width="1.4"/>`;
  };
  const bucket = (name, size = 56) => `<svg class="flower-svg bucket-svg" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${name}">${bucketInner(name)}</svg>`;

  // Wrapping paper palettes: [back sheet, front sheet, crease/shadow]
  const WRAPS = { pink: ["#efb8cb", "#f9dbe6", "#d28aa5"], cream: ["#e6d8bd", "#f6eddc", "#c4b08a"], lilac: ["#cdbce7", "#e6dcf5", "#a08ac6"], mint: ["#b5dcc8", "#d9efe5", "#7fb39a"] };
  const layer = (cls, body) => `<svg class="bq-layer ${cls}" viewBox="0 0 250 200" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  const paperBack = wrap => { const [b, , c] = WRAPS[wrap] || WRAPS.pink;
    return layer("bq-back", `<path d="M38 84Q125 62 212 84L139 187Q125 194 111 187Z" fill="${b}" ${O}/><path d="M38 84Q125 62 212 84Q125 98 38 84Z" fill="${c}" opacity=".5"/>`); };
  const bow = `<path d="M65 119Q125 130 185 119L184 127Q125 138 66 127Z" fill="#d4688f" ${O}/>
    <g transform="translate(125 128)"><path d="M0 0C-8 14-14 22-20 26L-9 23L-3 30Z" fill="#c25680" ${O}/><path d="M0 0C8 14 14 22 20 26L9 23L3 30Z" fill="#c25680" ${O}/>
    <path d="M0 0C-12-16-30-14-28-2-26 8-10 6 0 0Z" fill="#e07aa0" ${O}/><path d="M0 0C12-16 30-14 28-2 26 8 10 6 0 0Z" fill="#e07aa0" ${O}/><circle r="4.2" fill="#d4688f" ${O}/></g>`;
  const paperFront = (wrap, wrapped, tied, anim) => { if (!wrapped) return ""; const [b, f, c] = WRAPS[wrap] || WRAPS.pink;
    return layer(`bq-front ${anim === "wrap" ? "wrap-in" : ""}`,
      `<path d="M50 100Q125 86 200 100L138 189Q125 194 112 189Z" fill="${f}" ${O}/><path d="M50 100Q92 114 125 193L112 189Z" fill="${b}" opacity=".9"/><path d="M200 100Q158 114 125 193L138 189Z" fill="${c}" opacity=".3"/>` +
      `<path d="M125 94V192M88 104L120 189M162 104L130 189" stroke="${c}" stroke-width=".7" fill="none" opacity=".6"/>` +
      (tied ? `<g class="${anim === "tie" ? "bow-pop" : ""}">${bow}</g>` : "")); };

  // Free greenery: eucalyptus sprigs and baby's breath that fill the bouquet out.
  const sprig = (x0, y0, x1, y1, n, col) => {
    const dx = x1 - x0, dy = y1 - y0, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    let s = `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#6f9a68" stroke-width="1.6" fill="none"/>`;
    for (let i = 1; i <= n; i++) { const t = i / n, side = i % 2 ? 1 : -1;
      s += `<ellipse rx="6.5" ry="3.4" transform="translate(${x0 + dx * t} ${y0 + dy * t}) rotate(${ang + side * 55}) translate(6 0)" fill="${col}" ${O}/>`; }
    return s; };
  const breath = (x1, y1) => `<path d="M125 138Q${(125 + x1) / 2} ${y1 + 22} ${x1} ${y1}" stroke="#8aab80" fill="none" stroke-width="1"/>` +
    [[0, 0], [6, -4], [-6, -4], [3, 6], [-5, 4], [0, -8]].map(([a, b]) => `<circle cx="${x1 + a}" cy="${y1 + b}" r="2.2" fill="#fffaf5" stroke="#d8c7cf" stroke-width=".5"/>`).join("");
  const greens = n => !n ? "" : sprig(125, 138, 68, 60, 6, "#9dc194") + sprig(125, 138, 184, 58, 6, "#8fb685") + sprig(125, 138, 125, 46, 5, "#a8cb9f") + (n >= 3 ? breath(92, 50) + breath(160, 48) : "");

  // The shop front: shelf of buckets for every flower you own, awning, window, counter vase.
  const scene = (owned, decor, vase) => {
    const n = owned.length, w = Math.min(54, 400 / n), x0 = 300 - w * n / 2;
    const buckets = owned.map((nm, i) => `<svg x="${x0 + i * w}" y="${176 - w * .97}" width="${w}" height="${w}" viewBox="0 0 64 64" style="overflow:visible">${bucketInner(nm)}</svg>`).join("");
    let awning = ""; for (let i = 0; i < 8; i++) { const x = 170 + i * 32.5, col = i % 2 ? "#fffafc" : "#e9a7c0";
      awning += `<rect x="${x}" y="78" width="32.5" height="12" fill="${col}"/><path d="M${x} 90a16.25 16.25 0 0 0 32.5 0Z" fill="${col}"/>`; }
    let bunting = ""; if (decor) { for (let i = 0; i < 13; i++) { const t = i / 12, x = 20 + 560 * t, y = 8 + 30 * 4 * t * (1 - t) * .5 + 6;
      bunting += `<path d="M${x - 9} ${y}L${x + 9} ${y}L${x} ${y + 18}Z" fill="${["#f0a9c2", "#fff3d6", "#cbb9e8", "#b9dcc8"][i % 4]}" ${O}/>`; }
      bunting = `<path d="M20 14Q300 56 580 14" stroke="#b78a96" fill="none" stroke-width="1.2"/>` + bunting; }
    const vs = vase ? 1.35 : 1, vf = (vase ? ["Peony", "Rose", "Cherry blossom"] : ["Daisy", "Tulip", "Rose"]).map(f => owned.includes(f) ? f : "Daisy");
    const vaseSvg = `<g transform="translate(550 212) scale(${vs})"><path d="M0 -30Q-14 -50 -22 -72M0 -30V-80M0 -30Q14 -50 23 -70" stroke="#7fa774" stroke-width="1.8" fill="none"/>` +
      [[-34, -84, -10], [-11, -92, 0], [11, -82, 10]].map(([x, y, r], i) => `<svg x="${x}" y="${y}" width="24" height="24" viewBox="0 0 48 48" style="overflow:visible"><g transform="rotate(${r} 24 24)">${heads[vf[i]]()}</g></svg>`).join("") +
      `<path d="M-13 0Q-20 -20 -9 -32H9Q20 -20 13 0Z" fill="${vase ? "#fffaf4" : "#f6e6d6"}" ${O}/>` + (vase ? dots2() : "") + `</g>`;
    function dots2() { return [[-7, -20], [0, -24], [7, -20], [-3, -12], [4, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#fff" stroke="#e3cfd6" stroke-width=".5"/>`).join(""); }
    return `<svg viewBox="0 0 600 250" class="scene-svg" role="img" aria-label="Petal and Pearl flower shop front"><rect width="600" height="212" fill="#fde8f1"/><rect y="150" width="600" height="62" fill="#f9dce8"/>${bunting}` +
      `<rect x="200" y="10" width="200" height="68" rx="8" fill="#e6f4f1" stroke="#fffdfb" stroke-width="7"/><path d="M300 10V78" stroke="#fffdfb" stroke-width="4"/><path d="M214 70L250 14M236 74L278 14" stroke="#fff" stroke-opacity=".6" stroke-width="6"/>` +
      `<g transform="translate(222 52)"><path d="M0 0H16L14 22H2Z" fill="#e9b9a3" ${O}/>${leaf(8, 0, -100, 1.1)}${leaf(8, 0, -60, 1.2)}${leaf(8, 0, -140, 1.2)}</g>` +
      `<g transform="translate(360 54)"><path d="M0 0H16L14 20H2Z" fill="#cfe2d9" ${O}/>${leaf(8, 0, -80, 1.1)}${leaf(8, 0, -115, 1.2)}${leaf(8, 0, -50, 1.1)}</g>` +
      `<rect x="248" y="50" width="104" height="19" rx="9" fill="#fffdfb" opacity=".9"/><text x="300" y="65" text-anchor="middle" font-family="Caveat,cursive" font-size="16" fill="#7d9e8f">fresh blooms today</text>${awning}` +
      `<rect x="240" y="80" width="120" height="19" rx="9.5" fill="#fff9fc" ${O}/><text x="300" y="94" text-anchor="middle" font-family="Caveat,cursive" font-size="15" fill="#9e5876">petal &amp; pearl</text>` +
      `<rect x="90" y="176" width="420" height="7" rx="2" fill="#c99a86"/>${buckets}<path d="M110 183v12M490 183v12" stroke="#b58471" stroke-width="3"/>` +
      `<rect y="212" width="600" height="38" fill="#dcaeb0"/><rect y="212" width="600" height="7" fill="#f7d9dc"/><text x="70" y="237" font-family="Caveat,cursive" font-size="19" fill="#fff8f7">made with care ♡</text>${vaseSvg}</svg>`;
  };

  const api = { heads, svg, headSvg, bucket, bucketInner, paperBack, paperFront, greens, scene, WRAPS };
  if (typeof module !== "undefined") module.exports = api;
  return api;
})();
