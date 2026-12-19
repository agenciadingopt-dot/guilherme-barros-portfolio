export default async function handler(req, res) {
const code = req.query.code;
let payload, ok = false, msg, userJson = "null";
try {
const r = await fetch("https://github.com/login/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code }) });
const data = await r.json();
if (data.access_token) {
ok = true;
payload = "success:" + JSON.stringify({ token: data.access_token, provider: "github" });
msg = "Autenticado, pode fechar esta janela.";
let profile = {};
try { const u = await fetch("https://api.github.com/user", { headers: { Authorization: "Bearer " + data.access_token, Accept: "application/vnd.github+json" } }); profile = await u.json(); } catch (e) {}
userJson = JSON.stringify({ name: profile.name || profile.login || "", login: profile.login || "", avatar_url: profile.avatar_url || "", token: data.access_token, backendName: "github", provider: "github" });
} else { payload = "error:" + JSON.stringify(data); msg = "Erro na autenticação: " + (data.error_description || data.error || "sem token"); }
} catch (e) { payload = "error:" + JSON.stringify({ error: String(e) }); msg = "Erro na autenticação: " + String(e); }
res.setHeader("Content-Type", "text/html; charset=utf-8");
const script = "try{var message=\"authorization:github:" + payload + "\";var user=" + userJson + ";if(user){try{localStorage.setItem(\"decap-cms-user\",JSON.stringify(user));localStorage.setItem(\"netlify-cms-user\",JSON.stringify(user));}catch(e){}}function send(origin){if(window.opener){try{window.opener.postMessage(message,origin);}catch(e){}}}window.addEventListener(\"message\",function(e){send(e.origin);},false);if(window.opener){try{window.opener.postMessage(\"authorizing:github\",\"*\");}catch(e){}}send(\"*\");setTimeout(function(){send(\"*\");},500);setTimeout(function(){send(\"*\");},1500);}catch(e){}";
res.end("<!doctype html><html lang=pt><head><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><title>Painel</title></head><body style=\"font-family:system-ui,sans-serif;padding:2rem\"><p>" + msg + "</p><p>Se o painel não abrir sozinho, toque no botão:</p><p><a href=\"/admin/\" style=\"display:inline-block;padding:1rem 1.5rem;background:#111;color:#fff;border-radius:.5rem;text-decoration:none;font-size:1.1rem\">Abrir o painel</a></p><script>" + script + "</" + "script></body></html>");
}
