// POST /api/publish-token, in the Vercel project of the site (jszerojogo).
// The only part of "Publicar" that cannot run in the browser: GitHub asks for the app's secret to turn
// the code of a login into a key (token). Nothing is stored or logged here.
//
// Environment variables: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET,
//                        ALLOWED_ORIGINS (comma separated, e.g. "https://ritapatacas.github.io,http://localhost:8000")
module.exports = async function handler(req, res) {
  const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
  const origin = req.headers.origin || "";
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  if (!allowed.includes(origin)) return res.status(403).json({ error: "origin_not_allowed" });
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  const { code, code_verifier, redirect_uri } = req.body || {};
  const short = (v) => typeof v === "string" && v.length > 0 && v.length < 500;
  if (!short(code) || !short(code_verifier) || !short(redirect_uri)) return res.status(400).json({ error: "bad_request" });

  try {
    const answer = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code, code_verifier, redirect_uri,
      }),
    });
    const data = await answer.json();
    if (!data.access_token) return res.status(400).json({ error: data.error || "login_failed" });
    // Only the key that lasts a few hours: never the refresh token, which lasts months.
    return res.status(200).json({ access_token: data.access_token });
  } catch (e) {
    return res.status(502).json({ error: "github_unreachable" });
  }
};
