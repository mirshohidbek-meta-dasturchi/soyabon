(() => {
"use strict";
const P = window.PRODUCTS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let lang = store.get("rn_lang", "uz"), cart = store.get("rn_cart", []), favs = store.get("rn_favs", []), qtys = {}, query = "";
const t = (k) => (I18N[lang] || I18N.uz)[k] ?? k;
const fmt = (n) => n.toLocaleString("ru-RU").replace(/\u00a0|,/g, " ") + (lang === "en" ? " UZS" : lang === "ru" ? " сум" : " so‘m");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const byId = (id) => P.find((p) => p.id === id);
const toast = (m) => { const el = $("#toast"); el.textContent = m; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("on"), 2200); };

/* ---------- Rain ---------- */
(function rain() {
  const c = $("#rain"), x = c.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let drops = [], w, h, run = true;
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; const n = Math.min(140, Math.round(w / (w < 700 ? 9 : 11))); drops = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 14, v: 7 + Math.random() * 6 })); };
  const draw = () => { if (!run) return; x.clearRect(0, 0, w, h); x.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--drop"); x.lineWidth = 1.2; x.beginPath();
    for (const d of drops) { x.moveTo(d.x, d.y); x.lineTo(d.x - 2, d.y + d.l); d.y += d.v; d.x -= 0.6; if (d.y > h) { d.y = -d.l; d.x = Math.random() * w; } }
    x.stroke(); requestAnimationFrame(draw); };
  size(); addEventListener("resize", size);
  if (reduce) return;
  document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) draw(); });
  draw();
})();

/* ---------- Cards ---------- */
const card = (p) => { const q = qtys[p.id] || 1, f = favs.includes(p.id);
  return `<article class="card" data-id="${p.id}">
  <div class="pic"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="300" height="300">
   ${p.sale ? `<span class="tag sale">−${p.sale}%</span>` : p.isNew ? `<span class="tag">${t("isNew")}</span>` : ""}
   <button class="heart${f ? " on" : ""}" data-act="fav" aria-label="${t("fav")}" aria-pressed="${f}">♥</button></div>
  <div class="body"><h3>${esc(p.name)}</h3><p class="desc">${t("d" + p.type)}</p>
   <dl><dt>${t("type")}</dt><dd>${t(p.type === "garden" ? "garden" : p.type)}</dd><dt>${t("color")}</dt><dd>${t(p.color)}</dd><dt>${t("size")}</dt><dd>${p.size}</dd><dt>${t("stock")}</dt><dd>${p.stock} ${t("pcs")}</dd></dl>
   <p class="price">${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}<b>${fmt(p.price)}</b></p>
   <div class="qty" aria-label="${t("qty")}"><button data-act="dec" aria-label="−">−</button><output>${q}</output><button data-act="inc" aria-label="+">+</button><span class="sum">${fmt(p.price * q)}</span></div>
   <div class="row"><button class="btn sm" data-act="add">${t("add")}</button><button class="btn sm ghost" data-act="info">${t("details")}</button></div></div></article>`; };

const filt = { cat: "all", type: "all", color: "all", price: "all", sort: "pop" };
function renderShop() {
  let list = P.filter((p) => (filt.cat === "all" || p.cat === filt.cat) && (filt.type === "all" || p.type === filt.type) && (filt.color === "all" || p.color === filt.color) && (!query || p.name.toLowerCase().includes(query)));
  if (filt.price !== "all") { const [a, b] = filt.price.split("-").map(Number); list = list.filter((p) => p.price >= a && p.price <= b); }
  const s = { pop: (a, b) => b.pop - a.pop, asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name) }[filt.sort];
  list.sort(s);
  $("#shopGrid").innerHTML = list.length ? list.map(card).join("") : `<p class="muted">${t("none")}</p>`;
  $("#found").textContent = `${list.length} ${t("found")}`;
}
function renderAll() {
  $("#bestGrid").innerHTML = P.filter((p) => p.best).sort((a, b) => b.pop - a.pop).slice(0, 4).map(card).join("");
  $("#newGrid").innerHTML = P.filter((p) => p.isNew).slice(0, 4).map(card).join("");
  $("#saleGrid").innerHTML = P.filter((p) => p.sale).map(card).join("");
  renderShop();
}
function opts(sel, key, vals) { const v = sel.value || "all"; sel.innerHTML = `<option value="all">${t(key)}</option>` + vals.map((x) => `<option value="${x}">${t(x)}</option>`).join(""); sel.value = v; }

/* ---------- i18n ---------- */
function applyLang() {
  document.documentElement.lang = lang; $("#lang").value = lang;
  $$("[data-i]").forEach((e) => (e.textContent = t(e.dataset.i)));
  $$("[data-ip]").forEach((e) => (e.placeholder = t(e.dataset.ip)));
  $$("[data-ia]").forEach((e) => { e.setAttribute("aria-label", t(e.dataset.ia)); e.title = t(e.dataset.ia); });
  opts($("#fType"), "anyType", ["folding", "cane", "dome"]);
  opts($("#fColor"), "anyColor", [...new Set(P.map((p) => p.color))]);
  $("#faqList").innerHTML = t("faq").map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
  $("#revList").innerHTML = t("rev").map(([n, r]) => `<figure><blockquote>“${r}”</blockquote><figcaption>★★★★★ ${n}</figcaption></figure>`).join("");
  renderAll(); renderCart(); renderProfile();
}

/* ---------- Cart ---------- */
const save = () => store.set("rn_cart", cart);
function addToCart(id, n) { const p = byId(id), it = cart.find((c) => c.id === id), have = it ? it.qty : 0;
  const add = Math.min(n, p.stock - have); if (add <= 0) return toast(t("tMax"));
  it ? (it.qty += add) : cart.push({ id, qty: add }); save(); renderCart(); toast(`${t("tAdded")}: ${p.name}`); }
function renderCart() {
  const box = $("#cartItems"); let total = 0, count = 0;
  box.innerHTML = cart.length ? cart.map((c) => { const p = byId(c.id); if (!p) return ""; total += p.price * c.qty; count += c.qty;
    return `<div class="ci" data-id="${p.id}"><img src="${p.img}" alt="" width="64" height="64"><div><b>${esc(p.name)}</b><small>${t("price1")}: ${fmt(p.price)}</small>
     <div class="qty"><button data-act="cdec">−</button><output>${c.qty}</output><button data-act="cinc">+</button><span class="sum">${fmt(p.price * c.qty)}</span></div></div>
     <button class="ic x" data-act="del" aria-label="${t("remove")}" title="${t("remove")}">🗑</button></div>`; }).join("") : `<p class="muted pad">${t("empty")}</p>`;
  $("#cartTotal").textContent = fmt(total); $("#cartCount").textContent = count; $("#checkoutBtn").disabled = !cart.length;
}
$("#cartItems").addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (!b) return;
  const id = +b.closest(".ci").dataset.id, it = cart.find((c) => c.id === id), p = byId(id);
  if (b.dataset.act === "del") cart = cart.filter((c) => c.id !== id);
  if (b.dataset.act === "cinc") it.qty < p.stock ? it.qty++ : toast(t("tMax"));
  if (b.dataset.act === "cdec" && it.qty > 1) it.qty--;
  save(); renderCart(); });

/* ---------- Card events ---------- */
document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"), cardEl = b && b.closest(".card"); if (!cardEl) return;
  const id = +cardEl.dataset.id, p = byId(id), q = qtys[id] || 1;
  switch (b.dataset.act) {
    case "inc": case "dec": { const n = b.dataset.act === "inc" ? Math.min(p.stock, q + 1) : Math.max(1, q - 1); if (n === q && b.dataset.act === "inc") toast(t("tMax"));
      qtys[id] = n; $$(`.card[data-id="${id}"]`).forEach((c) => { $("output", c).textContent = n; $(".sum", c).textContent = fmt(p.price * n); }); break; }
    case "add": addToCart(id, q); break;
    case "fav": { const on = !favs.includes(id); favs = on ? [...favs, id] : favs.filter((f) => f !== id); store.set("rn_favs", favs);
      $$(`.card[data-id="${id}"] .heart`).forEach((h) => { h.classList.toggle("on", on); h.setAttribute("aria-pressed", on); }); toast(t(on ? "tFav" : "tUnfav")); renderProfile(); break; }
    case "info": openModal(`<div class="detail"><img src="${p.img}" alt="${esc(p.name)}"><div>${card(p).replace(/<div class="pic">[\s\S]*?<\/div>/, "").replace('data-act="info"', 'data-act="add" hidden')}</div></div>`); break;
  } });

/* ---------- Modal / drawer / overlay ---------- */
const modal = $("#modal"), overlay = $("#overlay"), drawer = $("#cart");
function openModal(html) { $("#modalBody").innerHTML = html; modal.hidden = false; document.body.classList.add("lock"); setTimeout(() => ($("input,button", $("#modalBody")) || $(".x", modal)).focus(), 30); }
function closeAll() { modal.hidden = true; drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); overlay.hidden = true; document.body.classList.remove("lock"); $("#links").classList.remove("on"); }
const openCart = () => { closeAll(); drawer.classList.add("on"); drawer.setAttribute("aria-hidden", "false"); overlay.hidden = false; document.body.classList.add("lock"); };
$$("[data-close]").forEach((b) => b.addEventListener("click", closeAll));
overlay.addEventListener("click", closeAll);
modal.addEventListener("click", (e) => e.target === modal && closeAll());
addEventListener("keydown", (e) => e.key === "Escape" && closeAll());
$("#cartBtn").addEventListener("click", openCart);

/* ---------- Checkout ---------- */
$("#checkoutBtn").addEventListener("click", () => { if (!cart.length) return; const u = store.get("rn_user", null);
  openModal(`<h3>${t("orderT")}</h3><form id="orderForm" novalidate>
   <label>${t("fName")}<input name="name" required minlength="3" autocomplete="name" value="${u ? esc(u.first + " " + u.last) : ""}"></label>
   <label>${t("fPhone")}<input name="phone" type="tel" required placeholder="+998 90 123 45 67" autocomplete="tel"></label>
   <label>${t("fAddr")}<input name="address" required minlength="5" autocomplete="street-address"></label>
   <label>${t("fComment")}<textarea name="comment" rows="2"></textarea></label>
   <p>${t("total")}: <b>${$("#cartTotal").textContent}</b></p><p class="err" id="orderErr" role="alert"></p>
   <button class="btn full" type="submit">${t("send")}</button></form>`);
  $("#orderForm").addEventListener("submit", submitOrder); });
let sending = false;
async function submitOrder(e) { e.preventDefault(); if (sending) return;
  const f = e.target, d = Object.fromEntries(new FormData(f)), err = $("#orderErr"), btn = $("button[type=submit]", f);
  d.phone = d.phone.replace(/[^\d+]/g, ""); if (/^\d{9}$/.test(d.phone)) d.phone = "+998" + d.phone;
  if (d.name.trim().length < 3 || d.address.trim().length < 5 || !/^\+?\d{9,13}$/.test(d.phone)) return (err.textContent = t("eVal"));
  let oid = store.get("rn_oid", null); if (!oid) { oid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); store.set("rn_oid", oid); }
  sending = true; btn.disabled = true; btn.textContent = t("sending"); err.textContent = "";
  try { const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, orderId: oid, items: cart.map(({ id, qty }) => ({ id, qty })) }) });
    const res = await r.json().catch(() => ({}));
    if (r.ok && res.ok) { cart = []; save(); renderCart(); localStorage.removeItem("rn_oid");
      openModal(`<div class="ok"><div class="okic">✓</div><h3>${t("okT")}</h3><p>${t("okP")}</p><button class="btn" data-close2>${t("close")}</button></div>`); $("[data-close2]").addEventListener("click", closeAll); }
    else err.textContent = t({ not_configured: "eConf", invalid: "eVal", duplicate: "eDup" }[res.error] || "eNet");
  } catch { err.textContent = t("eNet"); }
  sending = false; btn.disabled = false; btn.textContent = t("send"); }

/* ---------- Auth (DEMO) ---------- */
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rainora:" + s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
function renderProfile() { const u = store.get("rn_user", null); $("#profileBtn").textContent = u ? u.first[0].toUpperCase() : "👤"; }
function authForm(mode) { const reg = mode === "reg";
  openModal(`<div class="tabs"><button class="${reg ? "" : "on"}" data-m="in">${t("login")}</button><button class="${reg ? "on" : ""}" data-m="reg">${t("register")}</button></div>
  <p class="demo">${t("demo")}</p><form id="authForm" novalidate>
  ${reg ? `<label>${t("first")}<input name="first" autocomplete="given-name"></label><label>${t("last")}<input name="last" autocomplete="family-name"></label>` : ""}
  <label>${t("ident")}<input name="id" autocomplete="username"></label><label>${t("pass")}<input name="pass" type="password" autocomplete="${reg ? "new" : "current"}-password"></label>
  ${reg ? `<label>${t("pass2")}<input name="pass2" type="password" autocomplete="new-password"></label>` : ""}
  <p class="err" role="alert"></p><button class="btn full">${t(reg ? "register" : "login")}</button></form>`);
  $$(".tabs button").forEach((b) => b.addEventListener("click", () => authForm(b.dataset.m)));
  $("#authForm").addEventListener("submit", async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), er = $(".err", e.target), users = store.get("rn_users", []);
    const id = (d.id || "").trim().toLowerCase(), fail = (k) => (er.textContent = t(k));
    if (Object.values(d).some((v) => !v.trim())) return fail("eReq");
    if (!/^\S+@\S+\.\S+$/.test(id) && !/^\+?\d{9,13}$/.test(id.replace(/[\s-]/g, ""))) return fail("eId");
    if (d.pass.length < 6) return fail("ePass");
    const h = await hash(id + d.pass);
    if (reg) { if (d.pass !== d.pass2) return fail("eMatch"); if (users.some((u) => u.id === id)) return fail("eExists");
      const u = { id, first: d.first.trim(), last: d.last.trim(), h }; users.push(u); store.set("rn_users", users); store.set("rn_user", u); }
    else { const u = users.find((x) => x.id === id && x.h === h); if (!u) return fail("eWrong"); store.set("rn_user", u); }
    renderProfile(); openProfile(); }); }
function openProfile() { const u = store.get("rn_user", null); if (!u) return authForm("in");
  const fl = favs.map(byId).filter(Boolean);
  openModal(`<h3>${t("hello")}, ${esc(u.first)} ${esc(u.last)}!</h3><p class="muted">${esc(u.id)}</p><p class="demo">${t("demo")}</p>
   <h4>${t("favs")} (${fl.length})</h4><div class="favs">${fl.map((p) => `<img src="${p.img}" alt="${esc(p.name)}" title="${esc(p.name)}" width="70" height="70">`).join("")}</div>
   <button class="btn ghost" id="logout">${t("logout")}</button>`);
  $("#logout").addEventListener("click", () => { localStorage.removeItem("rn_user"); renderProfile(); closeAll(); }); }
$("#profileBtn").addEventListener("click", openProfile);

/* ---------- Nav, search, theme, filters ---------- */
$("#burger").addEventListener("click", () => { const on = $("#links").classList.toggle("on"); $("#burger").setAttribute("aria-expanded", on); });
$$("#links a").forEach((a) => a.addEventListener("click", () => { if (a.dataset.cat) { filt.cat = a.dataset.cat; $("#fCat").value = a.dataset.cat; renderShop(); } $("#links").classList.remove("on"); }));
$("#searchBtn").addEventListener("click", () => { const s = $("#searchbar"); s.hidden = !s.hidden; if (!s.hidden) $("#q").focus(); });
$("#q").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); renderShop(); if (query) $("#shop").scrollIntoView({ behavior: "smooth" }); });
[["#fCat", "cat"], ["#fType", "type"], ["#fColor", "color"], ["#fPrice", "price"], ["#sort", "sort"]].forEach(([s, k]) => $(s).addEventListener("change", (e) => { filt[k] = e.target.value; renderShop(); }));
$("#lang").addEventListener("change", (e) => { lang = e.target.value; store.set("rn_lang", lang); applyLang(); });
const setTheme = (th) => { document.documentElement.dataset.theme = th; $("#themeBtn").textContent = th === "dark" ? "☀️" : "🌙"; store.set("rn_theme", th); };
setTheme(store.get("rn_theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("#themeBtn").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
addEventListener("scroll", () => $(".nav").classList.toggle("scrolled", scrollY > 10), { passive: true });

if (!I18N[lang]) lang = "uz";
applyLang();
})();
