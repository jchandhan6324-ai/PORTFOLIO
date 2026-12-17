const CONTACT_SPREADSHEET_ID = 'REPLACE_WITH_SPREADSHEET_ID';
const CONTACT_SHEET_NAME = 'Contact Submissions';
const CONTACT_EMAIL_TO = 'jchandhan6324@gmail.com';

function doPost(e) {
  try {
    const parameters = e && e.parameter ? e.parameter : {};
    const name = String(parameters.name || '').trim();
    const email = String(parameters.email || '').trim();
    const role = String(parameters.Role || '').trim();
    const message = String(parameters.Message || '').trim();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !role || message.length < 6) {
      return jsonResponse({ ok: false, message: 'Invalid contact form details.' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const spreadsheet = SpreadsheetApp.openById(CONTACT_SPREADSHEET_ID);
      const sheet = spreadsheet.getSheetByName(CONTACT_SHEET_NAME) ||
        spreadsheet.insertSheet(CONTACT_SHEET_NAME);

      if (sheet.getLastRow() === 0) {
        sheet.appendRow(['Timestamp', 'Name', 'Email', 'Role', 'Message']);
      }
      sheet.appendRow([new Date(), name, email, role, message]);
    } finally {
      lock.releaseLock();
    }

    MailApp.sendEmail({
      to: CONTACT_EMAIL_TO,
      replyTo: email,
      subject: `[Portfolio Inquiry — ${role}] from ${name}`,
      body: `Name: ${name}\nEmail: ${email}\nRole: ${role}\n\nMessage:\n${message}`
    });

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error('Contact submission failed:', error);
    return jsonResponse({ ok: false, message: 'Unable to process the submission.' });
  }
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
