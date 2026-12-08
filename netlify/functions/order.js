// Netlify Function (ixtiyoriy): /api/order -> /.netlify/functions/order
const { handleOrder } = require("../../lib/order-core.js");
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: '{"ok":false}' };
  let body = null;
  try { body = JSON.parse(event.body || ""); } catch {}
  const [statusCode, data] = await handleOrder(body);
  return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };
};
