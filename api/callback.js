export default async function handler(req, res) {
const code = req.query.code;
let ok = false, msg, tokenJson = "null";
try {
const r = await fetch("https://github.com/login/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code }) });
const data = await r.json();
if (data.access_token) { ok = true; tokenJson = JSON.stringify(data.access_token); msg = "Autenticado, a abrir o painel..."; }
else { msg = "Erro na autenticação: " + (data.error_description || data.error || "sem token"); }
} catch (e) { msg = "Erro na autenticação: " + String(e); }
res.setHeader("Content-Type", "text/html; charset=utf-8");
const script = ok ? "try{localStorage.setItem(\"painel-token\"," + tokenJson + ");}catch(e){}location.replace(\"/admin/\");" : "";
res.end("<!doctype html><html lang=pt><head><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><title>Painel</title></head><body style=\"font-family:system-ui,sans-serif;padding:2rem\"><p>" + msg + "</p><p><a href=\"/admin/\" style=\"display:inline-block;padding:1rem 1.5rem;background:#f26a0a;color:#fff;border-radius:.5rem;text-decoration:none;font-size:1.1rem\">Abrir o painel</a></p><script>" + script + "</" + "script></body></html>");
}
