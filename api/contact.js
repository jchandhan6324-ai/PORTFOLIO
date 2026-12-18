const GOOGLE_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwn_EqlWHzP8YR9HeMQpSac7rDozRlcY5pZmKyPmNMrMNoOF3gXMERPZjqMWFZ1mlB-/exec';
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

  const body = request.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const role = String(body.role || '').trim();
  const message = String(body.message || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !role || message.length < 6) {
    return respond(response, 400, { ok: false, message: 'Please provide valid contact form details.' });
  }

  try {
    const upstreamResponse = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ name, email, role, message })
    });
    const upstreamBody = await upstreamResponse.text();
    let upstreamResult;
    try {
      upstreamResult = JSON.parse(upstreamBody);
    } catch (error) {
      console.error('Apps Script returned a non-JSON response:', error);
      return respond(response, 502, {
        ok: false,
        logged: false,
        emailSent: false,
        message: 'The Google Apps Script deployment did not return a valid response. Redeploy the Apps Script web app and try again.'
      });
    }

    const logged = upstreamResult && upstreamResult.logged === true;
    const emailSent = upstreamResult && upstreamResult.emailSent === true;

    if (!upstreamResponse.ok || !upstreamResult || upstreamResult.ok !== true || !logged || !emailSent) {
      console.error('Apps Script did not complete both contact actions:', upstreamResult);
      return respond(response, 502, {
        ok: false,
        logged: Boolean(logged),
        emailSent: Boolean(emailSent),
        message: upstreamResult && upstreamResult.message
          ? upstreamResult.message
          : 'The submission could not be saved and emailed successfully.'
      });
    }

    return respond(response, 200, {
      ok: true,
      logged: true,
      emailSent: true,
      message: upstreamResult.message || 'Your message was saved and the notification email was accepted for sending.'
    });
  } catch (error) {
    console.error('Unable to forward contact submission to Apps Script:', error);
    return respond(response, 502, {
      ok: false,
      logged: false,
      emailSent: false,
      message: 'The contact service is temporarily unavailable. Please try again.'
    });
  }
};
