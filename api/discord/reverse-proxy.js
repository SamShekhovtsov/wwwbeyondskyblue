export default async function handler(req, res) {
  // Extract the path after /api/discord (e.g., /oauth2/token or /users/@me)
  const url = new URL(req.url, `https://${req.headers.host}`);
  const subPath = url.pathname.replace(/^\/api\/discord/, '');
  const targetPath = '/api/v9' + subPath;

  const allowedPaths = ['/api/v9/oauth2/token', '/api/v9/users/@me'];
  if (!allowedPaths.includes(targetPath)) {
    return res.status(404).json({ error: 'Not Found', path: targetPath });
  }

  const targetUrl = 'https://discord.com' + targetPath;
  const headers = { ...req.headers };
  delete headers.host;
  delete headers['content-length'];

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
    body = typeof req.body === 'string'
      ? req.body
      : new URLSearchParams(req.body).toString();
  }

  try {
    const discordRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
    });

    const responseText = await discordRes.text();
    res.status(discordRes.status);
    res.setHeader('Content-Type', discordRes.headers.get('content-type') || 'application/json');
    return res.send(responseText);
  } catch (err) {
    return res.status(502).json({ error: 'Proxy fetch failed', details: err.message });
  }
}