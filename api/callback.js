export default async function handler(req, res) {
  const code = req.query.code;
  const r = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const data = await r.json();
  const payload = data.access_token
    ? `success:${JSON.stringify({ token: data.access_token, provider: "github" })}`
    : `error:${JSON.stringify(data)}`;
  res.setHeader("Content-Type", "text/html");
  res.end(`<script>
    (function() {
      function receiveMessage(e) {
        window.opener.postMessage("authorization:github:${payload}", e.origin);
      }
      window.addEventListener("message", receiveMessage, false);
      window.opener.postMessage("authorizing:github", "*");
    })();
  </script>`);
}
