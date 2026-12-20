/* shop.js: Petal & Pearl bouquet game. Progress stays in memory (a fresh game on each reload). */
const flowerCatalog = [
  { name: "Daisy", price: 0, value: 1, mood: "sunny" }, { name: "Tulip", price: 0, value: 2, mood: "soft" },
  { name: "Rose", price: 0, value: 3, mood: "romantic" }, { name: "Sunflower", price: 30, value: 4, mood: "sunny" },
  { name: "Cherry blossom", price: 50, value: 5, mood: "soft" }, { name: "Lavender", price: 80, value: 6, mood: "calm" },
  { name: "Peony", price: 120, value: 7, mood: "romantic" }, { name: "Orchid", price: 180, value: 9, mood: "elegant" },
  { name: "Golden rose", price: 300, value: 13, mood: "luxury" }
];
const shopCustomers = [
  { name: "Mochi the bunny", avatar: "🐰", line: "A little something to brighten my day!" }, { name: "Pearl the kitty", avatar: "🐱", line: "I trust your lovely taste." },
  { name: "Robert the chick", avatar: "🐥", line: "Can you make it extra cheerful?" }, { name: "A little bear", avatar: "🐻", line: "It's a gift for someone dear." },
  { name: "Peanut the kitty", avatar: "🐈", line: "Something soft and pretty, please." }, { name: "Poppy the panda", avatar: "🐼", line: "I have a special occasion today!" }
];
const unlockPrices = Object.fromEntries(flowerCatalog.filter(f => f.price).map(f => [f.name, f.price]));
const upgrades = [
  { id: "wraps", name: "Wrapping collection", desc: "Unlock the full set of pretty paper colours.", price: 45 },
  { id: "decor", name: "Counter decorations", desc: "Bunting for the shop front.", price: 60 },
  { id: "vase", name: "Pearl display vase", desc: "A bigger pearl vase on the counter.", price: 90 }
];
const $shop = id => document.getElementById(id);
const shopState = { coins: 0, day: 1, orders: 0, dayOrders: 0, streak: 0, owned: ["Daisy", "Tulip", "Rose"], stock: {}, bouquet: [], wrap: "pink",
  up: { wraps: false, decor: false, vase: false }, wrapped: false, tied: false, anim: null, order: null, patience: 100, timer: null, muted: false, wishlist: "", soundCtx: null };
const flowerByName = n => flowerCatalog.find(f => f.name === n);
const shopSay = t => { $shop("shopFeedback").textContent = t; };

function shopSound(kind = "pop") {
  if (shopState.muted) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    shopState.soundCtx ||= new C();
    const c = shopState.soundCtx, o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination); o.type = "sine";
    o.frequency.value = kind === "success" ? 740 : kind === "coin" ? 980 : 520;
    g.gain.setValueAtTime(.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(.07, c.currentTime + .015); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .18);
    o.start(); o.stop(c.currentTime + .19);
  } catch (e) {}
}
function renderStats() { $shop("shopCoins").textContent = shopState.coins; $shop("shopDay").textContent = shopState.day; $shop("shopOrders").textContent = shopState.orders; }
function earnCoins(n) { shopState.coins += n; const el = $shop("shopCoins"); el.classList.remove("coin-pop"); void el.offsetWidth; el.classList.add("coin-pop"); shopSound("coin"); renderStats(); }
function renderScene() { $shop("shopScene").innerHTML = FlowerArt.scene(shopState.owned, shopState.up.decor, shopState.up.vase); }

/* ---------- shelf ---------- */
function initStock() { shopState.stock = {}; shopState.owned.forEach(n => shopState.stock[n] = 5 + Math.floor(Math.random() * 3)); renderShelf(); }
function renderShelf() {
  $shop("shopFlowerOptions").innerHTML = shopState.owned.map(n => {
    const count = shopState.stock[n] || 0;
    return `<button class="shop-flower-option" type="button" data-flower="${n}" data-dragflower="${n}" ${count <= 0 ? "disabled" : ""}><span>${FlowerArt.bucket(n, 64)}</span><strong>${n}</strong><small>${count} stems left · drag me</small></button>`;
  }).join("");
  $shop("stockNote").textContent = "Daily stock is limited. Your shelf restocks when a new day begins.";
}

/* ---------- bouquet: flowers fan out from one point, stems follow the heads ---------- */
const CONE = { w: 250, h: 200, tipX: 125, tipY: 138 };
function fanSlots(n) {
  return Array.from({ length: n }, (_, k) => { const t = n === 1 ? .5 : k / (n - 1), a = (-50 + 100 * t) * Math.PI / 180;
    return { x: 50 + 34 * Math.sin(a), y: 60 - 27 * Math.cos(a) + (k % 2 ? 3 : 0), d: Math.abs((n - 1) / 2 - k) }; }).sort((a, b) => a.d - b.d);
}
function stemPath(b) {
  const sx = b.x * CONE.w / 100, sy = b.y * CONE.h / 100 + 8;
  return `<path d="M${sx} ${sy}Q${sx + (CONE.tipX - sx) * .15} ${sy + (CONE.tipY - sy) * .65} ${CONE.tipX} ${CONE.tipY}" stroke="#6f9a68" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
}
function stemsMarkup() { return FlowerArt.greens(shopState.bouquet.length) + shopState.bouquet.map(stemPath).join(""); }
function updateStems() { const s = document.querySelector(".bq-stems"); if (s) s.innerHTML = stemsMarkup(); }
function renderBouquet() {
  const area = $shop("bouquetPreview"), s = shopState;
  $shop("bouquetCount").textContent = s.bouquet.length; $shop("bouquetTarget").textContent = s.order?.count || 3;
  area.className = `bouquet-preview wrap-preview-${s.wrap}${s.wrapped ? " is-wrapped" : ""}`;
  area.innerHTML = `<div class="bouquet-drop-hint">${s.bouquet.length ? "" : "Drag flowers into the paper ♡"}</div>` + FlowerArt.paperBack(s.wrap) +
    `<svg class="bq-layer bq-stems" viewBox="0 0 ${CONE.w} ${CONE.h}" preserveAspectRatio="none" aria-hidden="true">${stemsMarkup()}</svg>` + FlowerArt.paperFront(s.wrap, s.wrapped, s.tied, s.anim) +
    `<div class="bouquet-flowers">${s.bouquet.map((b, i) => `<button class="placed-flower" type="button" data-bouquet-index="${i}" title="Drag to move, or drag out to remove" style="left:${b.x}%;top:${b.y}%;z-index:${i + 1}"><span style="--rot:${b.rot}deg;--d:${(i * -1.1).toFixed(1)}s">${FlowerArt.headSvg(b.name, 48)}</span></button>`).join("")}</div>`;
  s.anim = null;
  area.querySelectorAll(".placed-flower").forEach(el => el.addEventListener("pointerdown", e => startDrag(e, s.bouquet[+el.dataset.bouquetIndex].name, +el.dataset.bouquetIndex)));
  $shop("wrapBouquet").disabled = !s.bouquet.length || s.wrapped; $shop("tieRibbon").disabled = !s.wrapped || s.tied; $shop("deliverBouquet").disabled = !s.tied;
}
function petalBurst(x, y) {
  const b = document.createElement("span"); b.className = "petal-burst"; b.style.left = x + "px"; b.style.top = y + "px";
  b.innerHTML = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.28 + Math.random() * .5, d = 24 + Math.random() * 18; return `<i style="--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 8}px;--r:${Math.random() * 200}deg"></i>`; }).join("");
  document.body.append(b); setTimeout(() => b.remove(), 800);
}
function placeInBouquet(name, pt) {
  const s = shopState; if (!s.order) return;
  if (s.bouquet.length >= s.order.count) return shopSay("The paper is full! Drag a bloom out before adding another.");
  if (!s.stock[name]) return shopSay(`${name} is out of stock for today.`);
  s.stock[name]--;
  let x, y, slot = null;
  if (pt) { x = Math.max(14, Math.min(86, pt.x)); y = Math.max(16, Math.min(62, pt.y)); }
  else { const slots = fanSlots(s.order.count), used = new Set(s.bouquet.map(b => b.slot)); slot = slots.findIndex((_, j) => !used.has(j)); ({ x, y } = slots[slot]); }
  s.bouquet.push({ name, x, y, slot, rot: Math.round(Math.random() * 24 - 12) });
  renderBouquet(); renderShelf(); shopSound(); shopSay(`${name} added to your bouquet!`);
}

/* ---------- dragging (mouse and touch): a ghost bloom follows the pointer ---------- */
let drag = null, ghost = null, suppressClick = false;
const conePct = e => { const r = $shop("bouquetPreview").getBoundingClientRect(); return { inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom, x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
function startDrag(e, name, index = null) {
  if (!name || !shopState.order || shopState.wrapped) return;
  e.preventDefault(); drag = { name, index, sx: e.clientX, sy: e.clientY, moved: false };
  if (index === null) { ghost = document.createElement("div"); ghost.className = "drag-ghost"; ghost.innerHTML = FlowerArt.headSvg(name, 56); document.body.append(ghost); moveGhost(e); }
  document.addEventListener("pointermove", onDragMove); document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);
}
function moveGhost(e) { if (ghost) ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 28}px)`; }
function onDragMove(e) {
  if (!drag) return;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  moveGhost(e);
  if (drag.index !== null && drag.moved) {
    const p = conePct(e), item = shopState.bouquet[drag.index], el = document.querySelector(`[data-bouquet-index="${drag.index}"]`);
    if (!el) return; el.style.opacity = p.inside ? 1 : .45;
    if (p.inside) { item.x = Math.max(12, Math.min(88, p.x)); item.y = Math.max(14, Math.min(64, p.y)); item.slot = null; el.style.left = item.x + "%"; el.style.top = item.y + "%"; updateStems(); }
  }
}
function endDrag(e) {
  document.removeEventListener("pointermove", onDragMove); document.removeEventListener("pointerup", endDrag); document.removeEventListener("pointercancel", endDrag);
  const d = drag; drag = null; if (ghost) { ghost.remove(); ghost = null; } if (!d) return;
  if (d.moved) { suppressClick = true; setTimeout(() => suppressClick = false, 60); }
  const p = conePct(e);
  if (d.index !== null) {
    if (d.moved && !p.inside) { const [r] = shopState.bouquet.splice(d.index, 1); shopState.stock[r.name] = (shopState.stock[r.name] || 0) + 1; shopSay(`${r.name} returned to the shelf.`); renderShelf(); }
    renderBouquet(); return;
  }
  if (d.moved && p.inside) { placeInBouquet(d.name, p); petalBurst(e.clientX, e.clientY); }
}
$shop("shopFlowerOptions").addEventListener("pointerdown", e => { const b = e.target.closest("[data-dragflower]"); if (b && !b.disabled) startDrag(e, b.dataset.dragflower); });
$shop("shopFlowerOptions").addEventListener("click", e => {
  const b = e.target.closest("[data-flower]"); if (!b || b.disabled || suppressClick || shopState.wrapped) return;
  const r = b.getBoundingClientRect(); const before = shopState.bouquet.length; placeInBouquet(b.dataset.flower, null);
  if (shopState.bouquet.length > before) petalBurst(r.left + r.width / 2, r.top + 20);
});

/* ---------- orders ---------- */
function makeOrder() {
  clearInterval(shopState.timer);
  const customer = shopCustomers[Math.floor(Math.random() * shopCustomers.length)], available = shopState.owned.map(flowerByName),
    req = available[Math.floor(Math.random() * available.length)], count = 3 + Math.floor(Math.random() * 3),
    moods = ["sunny", "soft", "romantic", "calm", "elegant", "luxury"], mood = moods[Math.floor(Math.random() * moods.length)],
    banPool = available.filter(f => f.name !== req.name), banned = banPool[Math.floor(Math.random() * banPool.length)];
  shopState.order = { customer, count, required: req.name, mood, banned: banned?.name || null, budget: 18 + count * 9 + Math.floor(Math.random() * 18) };
  Object.assign(shopState, { patience: 100, bouquet: [], wrapped: false, tied: false, anim: null });
  $shop("shopCustomerAvatar").textContent = customer.avatar; $shop("shopCustomerName").textContent = customer.name;
  $shop("shopCustomerRequest").textContent = `${customer.line} ${count} flowers, please. Include ${req.name}; a ${mood} colour mood would be lovely${banned ? `, but no ${banned.name}` : ""}. Budget: ${shopState.order.budget} coins.`;
  $shop("shopOrderTag").textContent = `Order #${shopState.orders + 1} · ${count} blooms`; $shop("daySummary").hidden = true;
  renderBouquet(); renderShelf(); $shop("patienceBar").style.width = "100%"; $shop("patienceText").textContent = "100%";
  shopSay(`${customer.name} is waiting for a beautiful bouquet. ♡`);
  shopState.timer = setInterval(() => {
    shopState.patience = Math.max(0, shopState.patience - .55);
    $shop("patienceBar").style.width = shopState.patience + "%"; $shop("patienceText").textContent = Math.ceil(shopState.patience) + "%";
    if (shopState.patience <= 0) { clearInterval(shopState.timer); shopState.streak = 0; shopSay(`${customer.name} ran out of patience.`); setTimeout(() => finishOrder(false), 900); }
  }, 450);
}
$shop("wrappingOptions").addEventListener("click", e => {
  const b = e.target.closest("[data-wrap]"); if (!b) return;
  if (b.dataset.wrap !== "pink" && !shopState.up.wraps) return shopSay("Unlock the wrapping collection in Shop Upgrades first!");
  shopState.wrap = b.dataset.wrap; document.querySelectorAll(".wrap-option").forEach(x => x.classList.toggle("selected", x === b)); renderBouquet();
});
$shop("wrapBouquet").addEventListener("click", () => { if (!shopState.bouquet.length) return; shopState.wrapped = true; shopState.anim = "wrap"; renderBouquet(); shopSay("Wrapped with care! Now tie a ribbon to finish it. ♡"); shopSound("success"); });
$shop("tieRibbon").addEventListener("click", () => { if (!shopState.wrapped) return; shopState.tied = true; shopState.anim = "tie"; renderBouquet(); shopSay("A perfect little bow! Your bouquet is ready to deliver."); shopSound("success"); });
$shop("clearBouquet").addEventListener("click", () => {
  shopState.bouquet.forEach(x => shopState.stock[x.name] = (shopState.stock[x.name] || 0) + 1);
  Object.assign(shopState, { bouquet: [], wrapped: false, tied: false }); renderBouquet(); renderShelf(); shopSay("Fresh start! All your stems are back on the shelf. ♡");
});

// Arrangement: blooms should be balanced around the middle and not stacked on top of each other.
function arrangementOK(b) {
  if (b.length < 2) return b.length > 0;
  const mx = b.reduce((a, f) => a + f.x, 0) / b.length; let min = Infinity;
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) min = Math.min(min, Math.hypot((b[i].x - b[j].x) * 2.5, (b[i].y - b[j].y) * 2));
  return Math.abs(mx - 50) <= 9 && min >= 22;
}
function finishOrder(delivered) {
  clearInterval(shopState.timer);
  if (!delivered) { shopState.dayOrders++; if (shopState.dayOrders >= 5) endDay(); else setTimeout(makeOrder, 1200); return; }
  const o = shopState.order, flowers = shopState.bouquet.map(x => flowerByName(x.name)),
    hasReq = flowers.some(f => f.name === o.required), hasBan = o.banned && flowers.some(f => f.name === o.banned), countMatch = flowers.length === o.count,
    withinBudget = flowers.reduce((a, f) => a + f.value, 0) <= o.budget, match = hasReq && countMatch && !hasBan && withinBudget ? 1 : 0,
    harmony = flowers.filter(f => f.mood === o.mood).length >= Math.ceil(flowers.length * .6) ? 1 : 0, arrange = arrangementOK(shopState.bouquet) ? 1 : 0;
  let stars = match + harmony + arrange; if (hasBan) stars = Math.max(0, stars - 1);
  const value = flowers.reduce((a, f) => a + f.value, 0), base = 8 + Math.round(value * .7), starBonus = stars * 5, speedTip = Math.round(shopState.patience / 10),
    streakBonus = stars === 3 ? (shopState.streak + 1) * 3 : 0, payout = base + starBonus + speedTip + streakBonus;
  shopState.streak = stars === 3 ? shopState.streak + 1 : 0; earnCoins(payout); shopState.orders++; shopState.dayOrders++;
  const lines = ["Let's keep practicing those bouquets!", "A sweet bouquet, thank you!", "Absolutely blooming lovely!", "You made my day! Three perfect stars!"];
  $shop("shopOrderTag").textContent = `${"★".repeat(stars)}${"☆".repeat(3 - stars)} · +${payout} coins`;
  shopSay(`${lines[stars]} Order match ${match}/1 · colour harmony ${harmony}/1 · arrangement ${arrange}/1 (balanced, not crowded). Earned ${base} base + ${starBonus} stars + ${speedTip} speed + ${streakBonus} streak = ${payout} coins.`);
  if (stars === 3) { const c = document.createElement("div"); c.className = "shop-confetti"; c.innerHTML = Array.from({ length: 16 }, () => `<i style="--x:${Math.random() * 100}%;--d:${Math.random() * .5}s;--r:${Math.random() * 360}deg"></i>`).join(""); $shop("bouquetPreview").append(c); setTimeout(() => c.remove(), 1700); }
  shopSound("success"); if (shopState.dayOrders >= 5) setTimeout(endDay, 1400); else setTimeout(makeOrder, 2600);
}
$shop("deliverBouquet").addEventListener("click", () => { if (shopState.tied) { $shop("deliverBouquet").disabled = true; finishOrder(true); } });

/* ---------- market & upgrades ---------- */
function renderMarket() {
  const names = Object.keys(unlockPrices), bought = names.filter(n => shopState.owned.includes(n)).length;
  $shop("shopLevel").textContent = `Shop level ${1 + bought}`; $shop("unlockProgress").style.width = bought / names.length * 100 + "%"; $shop("unlockProgressText").textContent = `${bought} / ${names.length} flowers unlocked`;
  $shop("flowerMarket").innerHTML = names.map(n => { const owned = shopState.owned.includes(n);
    return `<button class="market-flower ${owned ? "owned" : "locked"}" type="button" data-buyflower="${n}" ${owned ? "disabled" : ""}><span class="market-silhouette">${FlowerArt.svg(n, 48)}</span><strong>${n}</strong><small>${owned ? "On your shelf" : "◉ " + unlockPrices[n] + " coins"}</small><span class="wishlist-star" data-wish="${n}">${shopState.wishlist === n ? "★" : "☆"}</span></button>`; }).join("");
}
$shop("flowerMarket").addEventListener("click", e => {
  const w = e.target.closest("[data-wish]"); if (w) { shopState.wishlist = shopState.wishlist === w.dataset.wish ? "" : w.dataset.wish; renderMarket(); return; }
  const b = e.target.closest("[data-buyflower]"); if (!b) return;
  const n = b.dataset.buyflower, missing = unlockPrices[n] - shopState.coins;
  if (missing > 0) { b.classList.remove("price-shake"); void b.offsetWidth; b.classList.add("price-shake"); shopSay(`Need ${missing} more coins to unlock ${n}. ♡`); return; }
  shopState.coins -= unlockPrices[n]; shopState.owned.push(n); shopState.stock[n] = 5;
  renderStats(); renderMarket(); renderShelf(); renderScene();
  $shop("flowerMarket").querySelector(`[data-buyflower="${n}"]`)?.classList.add("unlock-sparkle"); shopSay(`${n} has joined your flower shelf! ✧`); shopSound("success");
});
function renderUpgrades() {
  $shop("shopUpgrades").innerHTML = upgrades.map(u => { const owned = shopState.up[u.id];
    return `<button class="upgrade-item" type="button" data-upgrade="${u.id}" ${owned ? "disabled" : ""}><strong>${u.name}</strong><small>${owned ? "Purchased ✓" : u.desc}</small><b>${owned ? "Owned" : "◉ " + u.price + " coins"}</b></button>`; }).join("");
}
$shop("shopUpgrades").addEventListener("click", e => {
  const b = e.target.closest("[data-upgrade]"); if (!b) return;
  const u = upgrades.find(x => x.id === b.dataset.upgrade); if (shopState.up[u.id]) return;   // each upgrade is tracked on its own
  if (shopState.coins < u.price) return shopSay(`Need ${u.price - shopState.coins} more coins for ${u.name}.`);
  shopState.coins -= u.price; shopState.up[u.id] = true;
  if (u.id === "wraps") document.querySelectorAll(".wrap-option").forEach(x => x.classList.remove("wrap-locked"));
  renderStats(); renderUpgrades(); renderScene(); shopSay(`${u.name} added to your shop! ♡`); shopSound("success");
});

/* ---------- day cycle ---------- */
function endDay() { clearInterval(shopState.timer); $shop("daySummary").hidden = false; $shop("daySummaryText").textContent = `Day ${shopState.day} is complete. You served ${shopState.dayOrders} customers and have ${shopState.coins} coins. Your flower stock will refresh tomorrow.`; $shop("deliverBouquet").disabled = true; }
$shop("nextDay").addEventListener("click", () => { shopState.day++; shopState.dayOrders = 0; initStock(); renderStats(); makeOrder(); });
$shop("shopMute").addEventListener("click", () => { shopState.muted = !shopState.muted; $shop("shopMute").textContent = shopState.muted ? "♫̸" : "♫"; $shop("shopMute").setAttribute("aria-label", shopState.muted ? "Unmute sounds" : "Mute sounds"); });
document.querySelectorAll(".wrap-option:not([data-wrap=pink])").forEach(x => x.classList.add("wrap-locked"));
renderStats(); renderScene(); initStock(); renderMarket(); renderUpgrades(); makeOrder();
