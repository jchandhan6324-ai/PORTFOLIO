const ALLOWED_METHODS = 'POST, GET, OPTIONS';

function setCorsHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', ALLOWED_METHODS);
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function respond(response, status, payload) {
  return response.status(status).json(payload);
}

module.exports = async function handler(request, response) {
  setCorsHeaders(response);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method === 'GET') {
    return respond(response, 200, { ok: true, message: 'Contact endpoint is ready.' });
  }

  if (request.method !== 'POST') {
    response.setHeader('Allow', ALLOWED_METHODS);
    return respond(response, 405, { ok: false, message: 'Method not allowed.' });
  }

  const gasWebAppUrl = process.env.GAS_WEB_APP_URL;
  if (!gasWebAppUrl) {
    console.error('GAS_WEB_APP_URL is not configured.');
    return respond(response, 500, { ok: false, message: 'The contact service is not configured.' });
  }

  const body = request.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const role = String(body.Role || '').trim();
  const message = String(body.Message || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !role || message.length < 6) {
    return respond(response, 400, { ok: false, message: 'Please provide valid contact form details.' });
  }

  try {
    const upstreamResponse = await fetch(gasWebAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ name, email, Role: role, Message: message })
    });
    const upstreamResult = await upstreamResponse.json();

    if (!upstreamResponse.ok || !upstreamResult.ok) {
      console.error('Apps Script rejected the contact submission:', upstreamResult);
      return respond(response, 502, {
        ok: false,
        message: 'We could not complete saving and emailing your message. Please try again.'
      });
    }

    return respond(response, 200, {
      ok: true,
      message: 'Your message was logged and emailed successfully.'
    });
  } catch (error) {
    console.error('Unable to forward contact submission to Apps Script:', error);
    return respond(response, 502, {
      ok: false,
      message: 'The contact service is temporarily unavailable. Please try again.'
    });
  }
};
