export default async function handler(req, res) {
  const pathSegments = req.query.path || [];
  const targetPath = '/api/v9/' + pathSegments.join('/');

  // Only allow Discord OAuth token and user endpoints
  const allowedPaths = ['/api/v9/oauth2/token', '/api/v9/users/@me'];
  if (!allowedPaths.includes(targetPath)) {
    return res.status(404).json({ error: 'Not Found' });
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