// Buyurtmani tekshirish va Telegramga yuborish (Vercel va Netlify uchun umumiy)
const PRODUCTS = require("../assets/products.js");
const seen = new Map(); // takroriy buyurtmalarga qarshi (issiq instansiya ichida)
const fmt = (n) => n.toLocaleString("ru-RU").replace(/\u00a0|,/g, " ") + " so‘m";
const esc = (s) => String(s).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));

async function handleOrder(body) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) return [503, { ok: false, error: "not_configured" }];
  if (!body || typeof body !== "object") return [400, { ok: false, error: "invalid" }];
  const name = String(body.name || "").trim().slice(0, 80);
  const phone = String(body.phone || "").replace(/[^\d+]/g, "");
  const address = String(body.address || "").trim().slice(0, 200);
  const comment = String(body.comment || "").trim().slice(0, 500);
  const orderId = String(body.orderId || "").slice(0, 64);
  if (name.length < 3 || address.length < 5 || !/^\+?\d{9,13}$/.test(phone) || !orderId)
    return [400, { ok: false, error: "invalid" }];
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50)
    return [400, { ok: false, error: "invalid" }];
  const now = Date.now();
  for (const [k, t] of seen) if (now - t > 600000) seen.delete(k);
  if (seen.has(orderId)) return [409, { ok: false, error: "duplicate" }];

  let total = 0;
  const lines = [];
  for (const it of body.items) {
    const p = PRODUCTS.find((x) => x.id === Number(it.id));
    const qty = Number(it.qty);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > p.stock) return [400, { ok: false, error: "invalid" }];
    const sum = p.price * qty; // narx serverda qayta hisoblanadi
    total += sum;
    lines.push(`${lines.length + 1}. ${p.name}\n   Miqdori: ${qty} dona\n   Narxi: ${fmt(sum)}`);
  }
  const shownPhone = phone.startsWith("+") ? phone : "+" + phone;
  const text =
    `🛍 <b>YANGI BUYURTMA — RAINORA</b>\n\n👤 Mijoz: ${esc(name)}\n📞 Telefon: ${esc(shownPhone)}\n📍 Manzil: ${esc(address)}\n\n` +
    `📦 <b>BUYURTMA:</b>\n\n${lines.join("\n\n")}\n\n💰 Jami: <b>${fmt(total)}</b>\n\n📝 Izoh: ${esc(comment || "—")}`;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML" }),
    });
    const d = await r.json();
    if (!d.ok) return [502, { ok: false, error: "telegram" }];
  } catch (e) {
    return [502, { ok: false, error: "telegram" }];
  }
  seen.set(orderId, now);
  return [200, { ok: true, total }];
}
module.exports = { handleOrder };
