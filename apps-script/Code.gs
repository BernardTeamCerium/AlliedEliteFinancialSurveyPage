/**
 * Allied Elite Financial: Agent Information Survey → Google Sheet
 *
 * Every submission from the survey page is added as one row in the
 * "Agent Directory" tab of the spreadsheet this script is attached to.
 * Setup steps are in README.md.
 */

var SHEET_NAME = 'Agent Directory';

// Optional: an address to email whenever a new response arrives. Leave '' to turn off.
var NOTIFY_EMAIL = '';

// [form field name, column header]. Order here is column order in the sheet.
var COLUMNS = [
  ['submittedAt',        'Submitted At'],
  ['firstName',          'First Name'],
  ['lastName',           'Last Name'],
  ['mainPhone',          'Main Phone'],
  ['secondaryPhone',     'Secondary Phone'],
  ['email',              'Primary Email'],
  ['homeAddress',        'Home Address'],
  ['homeCity',           'Home City'],
  ['homeState',          'Home State'],
  ['homeZip',            'Home ZIP'],
  ['businessSameAsHome', 'Business Same As Home'],
  ['businessAddress',    'Business Address'],
  ['businessCity',       'Business City'],
  ['businessState',      'Business State'],
  ['businessZip',        'Business ZIP'],
  ['assistantName',      'Assistant / Receptionist'],
  ['birthday',           'Birthday'],
  ['birthMonth',         'Birth Month'],
  ['birthDay',           'Birth Day'],
  ['maritalStatus',      'Marital Status'],
  ['spouseName',         'Spouse / Partner Name'],
  ['spouseBirthday',     'Spouse / Partner Birthday'],
  ['anniversary',        'Anniversary'],
  ['hasChildren',        'Has Children'],
  ['numberOfChildren',   'Number of Children'],
  ['children',           'Children (Name & Birthday)'],
  ['childrenJson',       'Children (JSON)'],
  ['familyNotes',        'Family Notes'],
  ['specialInterests',   'Special Interests'],
  ['sportsTeams',        'Sports Teams'],
  ['favoriteRestaurant', 'Favorite Restaurant'],
  ['musicType',          'Type of Music'],
  ['cigar',              'Cigar'],
  ['wine',               'Wine'],
  ['beer',               'Beer'],
  ['cocktail',           'Cocktail'],
  ['dessert',            'Dessert'],
  ['coffee',             'Coffee'],
  ['travelDestination',  'Travel Destination'],
  ['foodPreferences',    'Food Preferences'],
  ['shirtSize',          'Shirt Size'],
  ['otherUpdates',       'Other Updates']
];

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Honeypot field: real people never fill it in.
  if (p.website) return json_({ ok: true });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_();
    var row = COLUMNS.map(function (c) {
      var v = p[c[0]] == null ? '' : String(p[c[0]]);
      // Stop spreadsheet formula injection from user-typed text.
      if (/^[=+\-@]/.test(v) && c[0] !== 'mainPhone' && c[0] !== 'secondaryPhone') v = "'" + v;
      return v;
    });
    row[0] = new Date(); // trust the server clock for "Submitted At"
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail(
        NOTIFY_EMAIL,
        'New agent information update: ' + (p.firstName || '') + ' ' + (p.lastName || ''),
        COLUMNS.map(function (c) { return c[1] + ': ' + (p[c[0]] || ''); }).join('\n')
      );
    } catch (err) {
      console.error(err);
    }
  }

  return json_({ ok: true });
}

// Opening the web app URL in a browser shows this, which confirms the deploy worked.
function doGet() {
  return json_({ ok: true, message: 'Allied Elite agent survey endpoint is running.' });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    var headers = COLUMNS.map(function (c) { return c[1]; });
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0b1b38')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
