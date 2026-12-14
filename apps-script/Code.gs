/**
 * Adds a payment from the dashboard's "Add payment" page to the All Transactions tab.
 *
 * Setup (once, in the Google Sheet): Extensions > Apps Script, paste this file,
 * then Project Settings > Script properties > Add property:  PASSCODE = <a long passcode you choose>.
 * Then Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 * The passcode is never in this code and never in the dashboard files: only the person who adds payments types it.
 *
 * It only ever adds one row at a time, into the first empty row under your data.
 * The rupee column and the Month column are filled by the formulas already in the sheet.
 */

var SHEET_NAME = 'All Transactions';
var FIRST_DATA_ROW = 3; // row 1 is the title, row 2 the column names

function doGet() {
  return reply_({ ok: true, service: 'AI Spend Dashboard: add payment' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    var passcode = PropertiesService.getScriptProperties().getProperty('PASSCODE');
    if (!passcode) return reply_({ ok: false, error: 'No passcode is set in the script yet.' });
    if (String(body.passcode || '') !== passcode) {
      Utilities.sleep(1500); // slows down anyone guessing
      return reply_({ ok: false, error: 'Wrong passcode.' });
    }

    var problem = check_(body);
    if (problem) return reply_({ ok: false, error: problem });

    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) return reply_({ ok: false, error: 'The tab "' + SHEET_NAME + '" was not found.' });

    // First empty row after the last filled row in column A.
    var colA = sheet.getRange(FIRST_DATA_ROW, 1, Math.max(sheet.getMaxRows() - FIRST_DATA_ROW + 1, 1), 1).getValues();
    var last = 0;
    for (var i = 0; i < colA.length; i++) if (String(colA[i][0]).trim() !== '') last = i + 1;
    var row = FIRST_DATA_ROW + last;
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);

    var date = Utilities.parseDate(body.date, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    sheet.getRange(row, 1, 1, 6).setValues([[text_(body.tool), body.type, body.plan, body.currency, Number(body.amount), date]]);
    sheet.getRange(row, 8).setValue(text_(body.account)); // column H: Email / Account
    if (body.note) sheet.getRange(row, 10).setValue(text_(body.note)); // column J: Notes
    SpreadsheetApp.flush();

    return reply_({ ok: true, row: row });
  } catch (err) {
    return reply_({ ok: false, error: 'Something went wrong: ' + err });
  } finally {
    try { lock.releaseLock(); } catch (x) { /* not held */ }
  }
}

function check_(b) {
  if (!b.tool || String(b.tool).length > 80) return 'Tool is missing.';
  if (!b.account || String(b.account).length > 120) return 'Account is missing.';
  if (b.type !== 'Subscription' && b.type !== 'Top-up') return 'Type must be Subscription or Top-up.';
  if (b.type === 'Subscription' && b.plan !== 'Monthly' && b.plan !== 'Yearly') return 'Plan must be Monthly or Yearly.';
  if (b.type === 'Top-up' && b.plan !== '') return 'A top-up has no plan.';
  if (b.currency !== 'USD' && b.currency !== 'INR') return 'Currency must be USD or INR.';
  var amount = Number(b.amount);
  if (!isFinite(amount) || amount <= 0 || amount > 100000000) return 'Amount is not valid.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.date))) return 'Date is not valid.';
  if (b.note && String(b.note).length > 300) return 'Notes are too long.';
  return '';
}

// Keep anything that starts like a formula as plain text.
function text_(s) {
  s = String(s).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
