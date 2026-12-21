// Proxy per BOTO: tiene la chiave API di Anthropic fuori dall'app.
// Variabili del Worker (Settings > Variables and Secrets):
//   ANTHROPIC_API_KEY  (Secret)  la chiave sk-ant-...
//   BOTO_PASS          (Secret)  una password lunga a tua scelta, da inserire anche nell'app
//   ALLOWED_ORIGIN     (Text)    es. https://grillozzo97.github.io  (facoltativa, consigliata)
const MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"];
const BETAS = ["server-side-fallback-2026-07-01"];

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allow = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": allow === "*" ? "*" : allow,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, anthropic-version, anthropic-beta, x-boto-pass",
      "Vary": "Origin",
    };
    const out = (status, msg) =>
      new Response(JSON.stringify({ type: "error", error: { type: "proxy_error", message: msg } }), {
        status, headers: { ...cors, "content-type": "application/json" },
      });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return out(405, "Solo POST");
    if (allow !== "*" && origin !== allow) return out(403, "Origine non ammessa");
    if (!env.BOTO_PASS || req.headers.get("x-boto-pass") !== env.BOTO_PASS) return out(401, "Password errata");

    let body;
    try { body = await req.json(); } catch { return out(400, "JSON non valido"); }
    if (!MODELS.includes(body.model)) return out(400, "Modello non ammesso");
    body.max_tokens = Math.min(Number(body.max_tokens) || 1000, 4000);

    const beta = (req.headers.get("anthropic-beta") || "").split(",").map(s => s.trim()).filter(b => BETAS.includes(b));
    const headers = {
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": env.ANTHROPIC_API_KEY,
    };
    if (beta.length) headers["anthropic-beta"] = beta.join(",");

    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers, body: JSON.stringify(body) });
    return new Response(r.body, { status: r.status, headers: { ...cors, "content-type": "application/json" } });
  },
};
