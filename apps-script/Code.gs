const CONTACT_EMAIL_TO = 'jchandhan6324@gmail.com';
const CONTACT_SPREADSHEET_ID_PROPERTY = 'CONTACT_SPREADSHEET_ID';

function doGet() {
  return jsonResponse({ ok: true, message: 'Contact service is ready.' });
}

function doPost(e) {
  let parameters = e && e.parameter ? e.parameter : {};
  try {
    if (Object.keys(parameters).length === 0 && e && e.postData && e.postData.contents) {
      parameters = JSON.parse(e.postData.contents);
    }
  } catch (error) {
    console.error('Unable to parse contact submission:', error);
    return jsonResponse({ ok: false, logged: false, emailSent: false, message: 'Invalid submission data.' });
  }

  const name = String(parameters.name || '').trim();
  const email = String(parameters.email || '').trim();
  const role = String(parameters.role || parameters.Role || parameters.scope || '').trim();
  const message = String(parameters.message || parameters.Message || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !role || message.length < 6) {
    return jsonResponse({
      ok: false,
      logged: false,
      emailSent: false,
      message: 'Please provide a name, valid email, role, and message of at least 6 characters.'
    });
  }

  const errors = [];
  let logged = false;
  let emailSent = false;
  const submittedAt = new Date();

  try {
    const spreadsheet = getContactSpreadsheet();
    if (!spreadsheet) {
      throw new Error('No active spreadsheet is available to receive the submission.');
    }
    const sheet = spreadsheet.getActiveSheet();
    sheet.appendRow([submittedAt, name, email, role, message]);
    logged = true;
  } catch (error) {
    console.error('Unable to log contact submission:', error);
    errors.push('Sheet logging failed: ' + (error && error.message ? error.message : error));
  }

  try {
    const submittedAtText = Utilities.formatDate(
      submittedAt,
      Session.getScriptTimeZone(),
      'yyyy-MM-dd HH:mm:ss z'
    );
    const body = [
      'Name: ' + name,
      'Email: ' + email,
      'Role: ' + role,
      'Submitted: ' + submittedAtText,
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
    emailSent = true;
  } catch (error) {
    console.error('Unable to send contact email:', error);
    errors.push('Email sending failed: ' + (error && error.message ? error.message : error));
  }

  return jsonResponse({
    ok: errors.length === 0,
    logged: logged,
    emailSent: emailSent,
    message: errors.length
      ? errors.join(' ')
      : 'Submission logged and MailApp accepted the notification email request.'
  });
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function authorizeContactServices() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Open this script from the Google Sheet before authorizing it.');
  }
  PropertiesService.getScriptProperties().setProperty(
    CONTACT_SPREADSHEET_ID_PROPERTY,
    spreadsheet.getId()
  );
  MailApp.getRemainingDailyQuota();
}

function getContactSpreadsheet() {
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(CONTACT_SPREADSHEET_ID_PROPERTY);
  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}
