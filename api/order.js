// Vercel Serverless Function: POST /api/order
const { handleOrder } = require("../lib/order-core.js");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const [status, data] = await handleOrder(body);
  res.status(status).json(data);
};
