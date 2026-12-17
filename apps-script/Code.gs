const CONTACT_EMAIL_TO = 'jchandhan6324@gmail.com';

function doPost(e) {
  try {
    let parameters = e && e.parameter ? e.parameter : {};
    if (Object.keys(parameters).length === 0 && e && e.postData && e.postData.contents) {
      parameters = JSON.parse(e.postData.contents);
    }

    const name = String(parameters.name || '').trim();
    const email = String(parameters.email || '').trim();
    const role = String(parameters.role || parameters.Role || parameters.scope || '').trim();
    const message = String(parameters.message || parameters.Message || '').trim();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !role || message.length < 6) {
      throw new Error('Please provide a name, valid email, role, and message of at least 6 characters.');
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      throw new Error('No active spreadsheet is available to receive the submission.');
    }
    const sheet = spreadsheet.getActiveSheet();
    sheet.appendRow([new Date(), name, email, role, message]);

    const body = [
      'Name: ' + name,
      'Email: ' + email,
      'Role: ' + role,
      '',
      'Message:',
      message
    ].join('\n');
    MailApp.sendEmail({
      to: CONTACT_EMAIL_TO,
      replyTo: email,
      subject: 'New Portfolio Submission from ' + name,
      body: body
    });

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error('Contact submission failed:', error);
    return jsonResponse({
      ok: false,
      message: error && error.message ? error.message : 'Unable to process the submission.'
    });
  }
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
