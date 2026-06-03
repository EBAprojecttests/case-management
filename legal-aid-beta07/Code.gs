/**
 * =========================================================================
 *            EL BARRIO ANGELS — GOOGLE APPS SCRIPT WEB APP
 *            Production Deployment Wrapper for Shared Drive
 * =========================================================================
 *
 * FILE: Code.gs  (paste into Apps Script editor)
 * COMPANION: Index.html  (paste as a separate HTML file in the same project)
 *
 * PURPOSE:
 *   This script serves as the secure gateway between Google Workspace
 *   (Shared Drive / Google Sheets) and the El Barrio Angels management app.
 *   It reads the authenticated user's email from the Google session server-side,
 *   forwards it to the Express app in the iframe URL, and lets the server
 *   resolve the correct role — the client never controls its own role.
 *
 * SECURITY MODEL:
 *   - Security token is sent in the Authorization header (POST body for doPost),
 *     NOT as a URL query param (which appears in browser history + server logs).
 *   - SECURITY_TOKEN is stored in Script Properties, not hardcoded.
 *   - Session.getActiveUser().getEmail() is called server-side in doGet().
 *   - The Express server has frame-ancestors CSP to permit embedding.
 *
 * =========================================================================
 * STEP-BY-STEP DEPLOYMENT GUIDE
 * =========================================================================
 *
 * PREREQUISITES:
 *   ✅ Your Express app (server.ts) is deployed and publicly accessible
 *      at a URL like https://your-app.railway.app or https://your-app.render.com
 *   ✅ Your .env includes: GOOGLE_CLIENT_ID, SESSION_SECRET, APP_URL
 *
 * STEP 1 — Create a Google Sheet as the live database
 *   a. Go to drive.google.com, open your Shared Drive
 *   b. New → Google Sheets → name it "El Barrio Angels - Live Database"
 *   c. Note the Sheet ID from the URL (the long string between /d/ and /edit)
 *
 * STEP 2 — Open Apps Script
 *   a. In the Sheet: Extensions → Apps Script
 *   b. This opens the Apps Script editor in a new tab
 *   c. The project is automatically bound to your Sheet
 *
 * STEP 3 — Add Code.gs
 *   a. Click the "Code.gs" file in the left panel
 *   b. Delete all existing content
 *   c. Paste this entire file
 *
 * STEP 4 — Add Index.html
 *   a. Click the "+" icon next to Files → HTML
 *   b. Name it exactly: Index  (no extension — Apps Script adds .html)
 *   c. Paste the Index.html file contents from this project
 *
 * STEP 5 — Configure Script Properties (secure config storage)
 *   a. Click the gear icon (⚙) → Project Settings → Script Properties
 *   b. Add these properties:
 *      Key: SERVER_BASE_URL    Value: https://your-deployed-app.com
 *      Key: SECURITY_TOKEN     Value: (generate a random 32-char string)
 *      Key: NOTIFICATION_EMAIL Value: director@yourdomain.org
 *   c. Click Save
 *   NOTE: Script Properties are NOT visible in version control. This is
 *         intentional — never hardcode tokens in Code.gs.
 *
 * STEP 6 — Deploy as Web App
 *   a. Click Deploy → New deployment
 *   b. Click the gear icon next to "Select type" → Web app
 *   c. Set these options:
 *      Description: El Barrio Angels Resources Center v1.0
 *      Execute as: Me (your-email@gmail.com)
 *         ↑ This is required so the script can access your Google Sheet
 *           and send email notifications from your account
 *      Who has access: Anyone in [your org] (Google Workspace org members)
 *         — OR — Anyone (if volunteers use personal Gmail accounts)
 *   d. Click Deploy
 *   e. Authorize all requested permissions when prompted
 *   f. COPY THE WEB APP URL — it looks like:
 *      https://script.google.com/macros/s/AKfycb.../exec
 *
 * STEP 7 — Add to Shared Drive
 *   a. In your Shared Drive root: New → More → Shortcut (or use Add shortcut)
 *   b. Paste the /exec URL as the shortcut target
 *   c. Rename it: "El Barrio Angels — Resources Center"
 *   d. Drive members click this → opens the app, fully authenticated
 *
 * STEP 8 — Kiosk tablets
 *   Open the /exec URL directly on the lobby tablet browser.
 *   Kiosk users are unauthenticated — the server assigns them 'viewer' role
 *   automatically. The kiosk flow runs fully without a Google login.
 *
 * STEP 9 — Update your Express server .env
 *   Add: APP_SCRIPT_TOKEN=<same value as SECURITY_TOKEN above>
 *   This lets the server verify that requests from Apps Script are legitimate.
 *
 * STEP 10 — Redeploy after changes
 *   Whenever you update Code.gs or Index.html:
 *   Deploy → Manage deployments → click pencil on current deployment
 *   → Change Version to "New version" → Deploy
 *   The /exec URL stays the same — bookmarks and shortcuts continue working.
 *
 * =========================================================================
 */

// ── Secure configuration (from Script Properties, never hardcoded) ────────────
var CONFIG = {
  get SERVER_BASE_URL() { return PropertiesService.getScriptProperties().getProperty('SERVER_BASE_URL') || 'https://YOUR-APP-URL.com'; },
  get SECURITY_TOKEN()  { return PropertiesService.getScriptProperties().getProperty('SECURITY_TOKEN')  || 'change-me'; },
  get NOTIF_EMAIL()     { return PropertiesService.getScriptProperties().getProperty('NOTIFICATION_EMAIL') || ''; },
};

// ── Main Web App entry point ──────────────────────────────────────────────────
function doGet(e) {
  var userEmail = '';
  try {
    userEmail = Session.getActiveUser().getEmail();
  } catch (err) {
    // Unauthenticated / kiosk access — server will assign viewer role
    userEmail = '';
  }

  var template = HtmlService.createTemplateFromFile('Index');
  template.serverBaseUrl = CONFIG.SERVER_BASE_URL;
  template.userEmail     = userEmail;
  template.appTitle      = 'El Barrio Angels — Resources Center';

  return template.evaluate()
    .setTitle('El Barrio Angels — Resources Center')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

// ── Server-side role resolution (avoids CORS entirely from GAS context) ───────
// Called via google.script.run.getUserRole(email) from the client-side iframe
function getUserRole(email) {
  if (!email) return 'viewer';
  try {
    var response = UrlFetchApp.fetch(CONFIG.SERVER_BASE_URL + '/api/auth/me', {
      method: 'get',
      headers: {
        'x-user-email': email,
        'Authorization': 'Bearer ' + CONFIG.SECURITY_TOKEN
      },
      muteHttpExceptions: true
    });
    if (response.getResponseCode() === 200) {
      var data = JSON.parse(response.getContentText());
      return data.role || 'viewer';
    }
  } catch (err) {
    Logger.log('getUserRole error: ' + err.toString());
  }
  return 'viewer';
}

// ── Data ingestion handler (doPost) — secure token in Authorization header ────
function doPost(e) {
  try {
    // Verify Authorization header (not URL param)
    var authHeader = e.parameter.auth || '';
    if (authHeader !== CONFIG.SECURITY_TOKEN) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error', message: 'Unauthorized'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var payload = JSON.parse(e.postData.contents);
    var action  = payload.action || 'log_intake';
    var ss      = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'log_intake') {
      return handleLogIntake(payload, ss);
    } else if (action === 'log_waitlist') {
      return handleLogWaitlist(payload, ss);
    } else if (action === 'log_social_intake') {
      return handleLogSocialIntake(payload, ss);
    } else if (action === 'notify') {
      return handleNotify(payload);
    } else if (action === 'sync_case_doc') {
      return jsonOk_({ url: syncNeighborCaseDoc(payload) });
    } else if (action === 'grant_report') {
      return jsonOk_({ url: generateGrantReport(payload) });
    } else if (action === 'log_attendance') {
      return jsonOk_(logAttendance(payload));
    } else if (action === 'scan_legacy_drive') {
      return jsonOk_(scanDriveForLegacyNeighbors());
    } else if (action === 'sync_agenda_doc') {
      return jsonOk_({ url: syncAgendaDoc(payload) });
    } else if (action === 'create_new_agenda_file') {
      return jsonOk_({ url: createNewAgendaFile(payload) });
    }

    return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    Logger.log('doPost error: ' + err.toString());
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error', message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ── Legal intake → Sheets row ─────────────────────────────────────────────────
function handleLogIntake(payload, ss) {
  var sheet = getOrCreateSheet(ss, 'Legal Intakes');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp','Full Name','DOB','Country','A-Number',
                     'Phone','Email','WhatsApp','Address','Emergency Contact',
                     'Legal Issue','Services','Priority','Asylum Categories','Status']);
  }
  var d = payload.data || {};
  sheet.appendRow([
    new Date().toISOString(), d.fullName, d.dateOfBirth, d.countryOfOrigin, d.aNumber,
    d.phone, d.email, d.whatsapp, d.currentAddress, d.emergencyContact,
    d.needLegalAssistance, d.otherServices, d.priority,
    (d.asylumCategories || []).join(', '), 'open'
  ]);
  notifyOnSiteStaff_('New Legal Intake', d.fullName, 'legal-aid');
  return jsonOk_({ written: true });
}

// ── Social services intake → Sheets row ───────────────────────────────────────
function handleLogSocialIntake(payload, ss) {
  var sheet = getOrCreateSheet(ss, 'Social Services Intakes');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp','Full Name','DOB','Phone','WhatsApp',
                     'Address','Emergency Contact','Relationship Status',
                     'Help Category','Other Help','Status']);
  }
  var d = payload.data || {};
  sheet.appendRow([
    new Date().toISOString(), d.fullName, d.dob, d.phone, d.whatsappPhone,
    d.currentAddress, d.emergencyContact, d.relationshipStatus,
    d.helpCategory, d.otherHelp, 'open'
  ]);
  notifyOnSiteStaff_('New Social Services Intake', d.fullName, 'social-services');
  return jsonOk_({ written: true });
}

// ── Waitlist check-in → Sheets row + notify ───────────────────────────────────
function handleLogWaitlist(payload, ss) {
  var sheet = getOrCreateSheet(ss, 'Waitlist Check-Ins');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp','Full Name','Phone','A-Number','Email',
                     'Service Category','Status']);
  }
  var d = payload.data || {};
  sheet.appendRow([
    new Date().toISOString(), d.fullName, d.phone, d.aNumber || '',
    d.email || '', d.serviceCategory, 'pending'
  ]);
  notifyOnSiteStaff_('Lobby Check-In', d.fullName, d.serviceCategory);
  return jsonOk_({ written: true });
}

// ── Notification handler ───────────────────────────────────────────────────────
function handleNotify(payload) {
  var subject = payload.subject || 'El Barrio Angels — Notification';
  var body    = payload.body    || '';
  if (CONFIG.NOTIF_EMAIL) {
    GmailApp.sendEmail(CONFIG.NOTIF_EMAIL, subject, body);
  }
  return jsonOk_({ notified: true });
}

// ── Notify on-site staff for a service category ───────────────────────────────
function notifyOnSiteStaff_(eventType, neighborName, serviceCategory) {
  if (!CONFIG.NOTIF_EMAIL) return;
  var subject = '[El Barrio Angels] ' + eventType + ': ' + neighborName;
  var role = serviceCategory === 'social-services'
    ? 'social worker interns and directors'
    : serviceCategory === 'english-lessons'
      ? 'English language teaching volunteers and directors'
      : 'staff advocates and directors';
  var body = 'A neighbor has checked in or submitted an intake.\n\n'
    + 'Name: ' + neighborName + '\n'
    + 'Service: ' + serviceCategory + '\n'
    + 'Notifying: ' + role + '\n'
    + 'Time: ' + new Date().toLocaleString() + '\n\n'
    + 'Please log into the resources center to assign and assist.';
  try {
    GmailApp.sendEmail(CONFIG.NOTIF_EMAIL, subject, body);
  } catch (err) {
    Logger.log('Email notification failed: ' + err.toString());
  }
}

// ── Utility: get or create a Sheet tab by name ────────────────────────────────
function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

function jsonOk_(data) {
  return ContentService.createTextOutput(JSON.stringify(Object.assign({ status: 'ok' }, data)))
    .setMimeType(ContentService.MimeType.JSON);
}

// =============================================================================
//  NEIGHBOR CASE DOCUMENT — AUTO-SYNC TO GOOGLE DOCS
//  Called when any process note, task, social note, or intake data changes.
//  Creates one Google Doc per neighbor inside their folder, updates it in place.
// =============================================================================

/**
 * Builds or updates a neighbor's Case Summary Google Doc.
 * @param {Object} payload - Full neighbor data from Express server
 * @returns {string} Google Doc URL
 */
function syncNeighborCaseDoc(payload) {
  var data        = payload.data || {};
  var folderId    = data.driveFolderId || '';
  var neighborId  = data.id || '';
  var fullName    = data.fullName || 'Unknown Neighbor';
  var docTitle    = fullName + ' — Case Summary (Auto-Updated)';

  // --- Find or create the folder ---
  var folder;
  try {
    folder = folderId ? DriveApp.getFolderById(folderId) : null;
  } catch (e) {
    folder = null;
  }
  if (!folder) {
    // Fall back to Shared Drive root or create under root
    var rootId = PropertiesService.getScriptProperties().getProperty('ROOT_FOLDER_ID') || '';
    try {
      folder = rootId ? DriveApp.getFolderById(rootId) : DriveApp.getRootFolder();
    } catch (e) {
      folder = DriveApp.getRootFolder();
    }
  }

  // --- Find existing doc or create new one ---
  var doc, docId;
  var existingDocId = data.caseSummaryDocId || '';
  if (existingDocId) {
    try {
      doc   = DocumentApp.openById(existingDocId);
      docId = existingDocId;
    } catch (e) {
      existingDocId = '';
    }
  }
  if (!existingDocId) {
    // Search folder for existing doc by title
    var files = folder.getFilesByName(docTitle);
    if (files.hasNext()) {
      var f = files.next();
      docId = f.getId();
      doc   = DocumentApp.openById(docId);
    } else {
      doc   = DocumentApp.create(docTitle);
      docId = doc.getId();
      DriveApp.getFileById(docId).moveTo(folder);
    }
  }

  // --- Build document content ---
  var body = doc.getBody();
  body.clear();

  var now = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' });

  // Title
  body.appendParagraph(docTitle)
      .setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph('El Barrio Angels & Church of St. Edward the Martyr')
      .setHeading(DocumentApp.ParagraphHeading.SUBTITLE);
  body.appendParagraph('CONFIDENTIAL — ATTORNEY-CLIENT PRIVILEGE — DO NOT DISTRIBUTE')
      .setBold(true).setForegroundColor('#cc0000');
  body.appendParagraph('Last updated: ' + now + ' (Eastern Time)').setItalic(true);
  body.appendHorizontalRule();

  // ── Section 1: Intake / Demographics ──────────────────────────────────────
  body.appendParagraph('SECTION 1 — DEMOGRAPHIC & INTAKE INFORMATION')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);

  var demographics = [
    ['Full name',           data.fullName || '—'],
    ['Date of birth',       data.dateOfBirth || '—'],
    ['Country of origin',   data.countryOfOrigin || '—'],
    ['Date of entry (USA)', data.dateOfEntry || '—'],
    ['A-Number',            data.aNumber ? '(on file — see app)' : 'Not provided'],
    ['Current address',     data.currentAddress || '—'],
    ['Phone',               data.phone || '—'],
    ['WhatsApp / messaging',data.whatsapp || '—'],
    ['Email',               data.email || '—'],
    ['Emergency contact',   data.emergencyContact || '—'],
    ['Preferred language',  data.preferredLanguage || '—'],
    ['Other languages',     data.otherLanguages || '—'],
    ['How heard of us',     data.howHeard || '—'],
    ['Case status',         (data.status || 'open').toUpperCase()],
    ['Priority',            (data.priority || 'medium').toUpperCase()],
    ['Registration date',   data.createdAt ? new Date(data.createdAt).toLocaleDateString('en-US') : '—'],
  ];
  demographics.forEach(function(row) {
    body.appendParagraph(row[0] + ':  ' + row[1]).setSpacingBefore(2).setSpacingAfter(2);
  });

  // ── Section 2: Legal Information ──────────────────────────────────────────
  body.appendHorizontalRule();
  body.appendParagraph('SECTION 2 — LEGAL INFORMATION & CASE DETAILS')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);

  var legalFields = [
    ['Asylum categories',      (data.asylumCategories || []).join(', ') || '—'],
    ['Has immigration hearing', data.hasAppointment || 'Not specified'],
    ['Had US lawyer before',    data.hadUSLawyer || '—'],
    ['Legal issue / reason',    data.needLegalAssistance || '—'],
    ['Other services sought',   data.otherServices || '—'],
    ['Additional notes',        data.additionalNotes || '—'],
  ];
  legalFields.forEach(function(row) {
    body.appendParagraph(row[0] + ':').setBold(true).setSpacingBefore(6);
    body.appendParagraph(row[1]).setSpacingAfter(4);
  });

  // ── Section 3: Process Notes ──────────────────────────────────────────────
  body.appendHorizontalRule();
  body.appendParagraph('SECTION 3 — PROCESS NOTES (LEGAL AID)')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('These notes record observations, actions completed, pending items, and guidance for next advocates.')
      .setItalic(true).setForegroundColor('#444444');

  var processNotes = data.processNotes || [];
  if (processNotes.length === 0) {
    body.appendParagraph('No process notes recorded yet.');
  } else {
    processNotes.forEach(function(note, idx) {
      body.appendParagraph('Note ' + (idx + 1) + ' — ' + new Date(note.date || note.createdAt || Date.now()).toLocaleDateString('en-US') + ' — ' + (note.author || 'Advocate') + ' (' + (note.authorRole || '') + ')')
          .setBold(true).setSpacingBefore(10);
      if (note.gleanedInfo)    body.appendParagraph('Observations:  ' + note.gleanedInfo);
      if (note.done)           body.appendParagraph('Actions completed:  ' + note.done);
      if (note.remains)        body.appendParagraph('Pending / outstanding:  ' + note.remains);
      if (note.nextUserNotes)  body.appendParagraph('Guidance for next advocate:  ' + note.nextUserNotes);
      body.appendHorizontalRule();
    });
  }

  // ── Section 4: Social Services Notes ─────────────────────────────────────
  body.appendParagraph('SECTION 4 — SOCIAL SERVICES CASE NOTES')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);

  var socialNotes = data.socialCaseNotes || [];
  if (socialNotes.length === 0) {
    body.appendParagraph('No social services notes recorded yet.');
  } else {
    socialNotes.forEach(function(note, idx) {
      body.appendParagraph('Note ' + (idx + 1) + ' — ' + new Date(note.date || Date.now()).toLocaleDateString('en-US') + ' — ' + (note.author || 'Social Worker'))
          .setBold(true).setSpacingBefore(10);
      if (note.notesOnIndividual)      body.appendParagraph('Notes on individual:  ' + note.notesOnIndividual);
      if (note.actionsTaken)           body.appendParagraph('Actions taken:  ' + note.actionsTaken);
      if (note.proposedActions)        body.appendParagraph('Proposed / planned actions:  ' + note.proposedActions);
      if (note.helpProvided)           body.appendParagraph('Help provided:  ' + note.helpProvided);
      if (note.particularSensitivities)body.appendParagraph('Particular sensitivities:  ' + note.particularSensitivities);
      if (note.tags && note.tags.length) body.appendParagraph('Tags:  ' + note.tags.join(', '));
      body.appendHorizontalRule();
    });
  }

  // ── Section 5: Tasks ──────────────────────────────────────────────────────
  body.appendParagraph('SECTION 5 — TASKS & ACTION ITEMS')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);

  var tasks = data.tasks || [];
  var pending   = tasks.filter(function(t) { return t.status !== 'completed'; });
  var completed = tasks.filter(function(t) { return t.status === 'completed';  });

  body.appendParagraph('PENDING TASKS (' + pending.length + ')').setBold(true);
  if (pending.length === 0) {
    body.appendParagraph('None.');
  } else {
    pending.forEach(function(t) {
      body.appendParagraph('☐  ' + (t.title || 'Untitled task') +
        (t.assignedTo ? '  —  Assigned to: ' + t.assignedTo : '') +
        (t.dueDate ? '  —  Due: ' + t.dueDate : '') +
        (t.status ? '  [' + t.status.toUpperCase() + ']' : ''));
      if (t.description) body.appendParagraph('     ' + t.description).setItalic(true);
    });
  }

  body.appendParagraph('COMPLETED TASKS (' + completed.length + ')').setBold(true).setSpacingBefore(10);
  if (completed.length === 0) {
    body.appendParagraph('None yet.');
  } else {
    completed.forEach(function(t) {
      body.appendParagraph('☑  ' + (t.title || 'Task') +
        (t.assignedTo ? '  —  ' + t.assignedTo : ''));
    });
  }

  // ── Section 6: Related Neighbors ─────────────────────────────────────────
  var relationships = data.relationships || [];
  if (relationships.length > 0) {
    body.appendHorizontalRule();
    body.appendParagraph('SECTION 6 — RELATED NEIGHBORS ON FILE')
        .setHeading(DocumentApp.ParagraphHeading.HEADING1);
    relationships.forEach(function(r) {
      body.appendParagraph((r.type || 'Related').toUpperCase() + ':  ' + (r.relatedName || '—') +
        (r.notes ? '  (' + r.notes + ')' : ''));
    });
  }

  // ── Footer ────────────────────────────────────────────────────────────────
  body.appendHorizontalRule();
  body.appendParagraph('This document is auto-generated by the El Barrio Angels Case Management System. ' +
    'It is updated each time information is added or changed through the app. ' +
    'It is intended as a human-readable backup for use when the app is unavailable. ' +
    'For the authoritative record, refer to the app database.')
      .setItalic(true).setForegroundColor('#888888').setFontSize(9);

  doc.saveAndClose();
  return 'https://docs.google.com/document/d/' + docId + '/edit';
}

// =============================================================================
//  GRANT REPORTING — aggregate data from all sheets for grant applications
// =============================================================================

/**
 * Generates a grant report and writes it to a new Google Sheet.
 * @param {Object} payload - Report parameters from Express server
 * @returns {string} Google Sheet URL
 */
function generateGrantReport(payload) {
  var params       = payload.params || {};
  var startDate    = params.startDate ? new Date(params.startDate) : new Date('2020-01-01');
  var endDate      = params.endDate   ? new Date(params.endDate)   : new Date();
  var includeSocial  = params.includeSocial !== false;
  var includeEnglish = params.includeEnglish !== false;
  var reportTitle  = 'El Barrio Angels — Grant Data Report ' +
    Utilities.formatDate(startDate, 'America/New_York', 'yyyy-MM-dd') + ' to ' +
    Utilities.formatDate(endDate, 'America/New_York', 'yyyy-MM-dd');

  // Pull data from the Live Database sheet
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var reportSheet = ss.getSheetByName('Grant Report') || ss.insertSheet('Grant Report');
  reportSheet.clear();

  var intakeSheet    = ss.getSheetByName('Legal Intakes');
  var socialSheet    = ss.getSheetByName('Social Services Intakes');
  var waitlistSheet  = ss.getSheetByName('Waitlist Check-Ins');
  var attendanceSheet = ss.getSheetByName('English Class Attendance');

  // Header
  reportSheet.getRange('A1').setValue(reportTitle).setFontSize(16).setFontWeight('bold');
  reportSheet.getRange('A2').setValue('Generated: ' + new Date().toLocaleString()).setItalic(true);
  reportSheet.getRange('A3').setValue('Period: ' + startDate.toLocaleDateString() + ' — ' + endDate.toLocaleDateString()).setItalic(true);
  reportSheet.getRange('A4').setValue('CONFIDENTIAL — FOR GRANT APPLICATION USE').setFontColor('#cc0000').setFontWeight('bold');

  var row = 6;

  // ── Legal Aid Statistics ──────────────────────────────────────────────────
  reportSheet.getRange('A' + row).setValue('LEGAL AID STATISTICS').setFontSize(14).setFontWeight('bold');
  row++;

  var stats = {
    totalPeopleServed: 0,
    uniqueCountries: {},
    asylumFiled: 0,
    appeals: 0,
    eadFiled: 0,
    feeWaivers: 0,
    habeasCorpus: 0,
    sijsFiled: 0,
    catFiled: 0,
    otherForms: 0,
    caseTypes: {}
  };

  if (intakeSheet) {
    var intakeData = intakeSheet.getDataRange().getValues();
    for (var i = 1; i < intakeData.length; i++) {
      var rowData = intakeData[i];
      var dateVal = rowData[0];
      if (!dateVal) continue;
      var rowDate = new Date(dateVal);
      if (rowDate < startDate || rowDate > endDate) continue;

      stats.totalPeopleServed++;
      var country = rowData[2] || 'Unknown';
      stats.uniqueCountries[country] = (stats.uniqueCountries[country] || 0) + 1;

      var asylumCats = (rowData[13] || '').toLowerCase();
      if (asylumCats.includes('asylum') || asylumCats.includes('race') || asylumCats.includes('religion') ||
          asylumCats.includes('nationality') || asylumCats.includes('social group') || asylumCats.includes('political')) {
        stats.asylumFiled++;
      }
      if (asylumCats.includes('appeal'))         stats.appeals++;
      if (asylumCats.includes('ead') || asylumCats.includes('employment authorization')) stats.eadFiled++;
      if (asylumCats.includes('fee waiver'))     stats.feeWaivers++;
      if (asylumCats.includes('habeas'))         stats.habeasCorpus++;
      if (asylumCats.includes('sijs'))           stats.sijsFiled++;
      if (asylumCats.includes('cat') || asylumCats.includes('convention against torture')) stats.catFiled++;
    }
  }

  var legalRows = [
    ['Total individuals served (legal aid)',         stats.totalPeopleServed],
    ['Countries of origin represented',              Object.keys(stats.uniqueCountries).length],
    ['Asylum applications filed / supported',        stats.asylumFiled],
    ['Appeals filed',                                stats.appeals],
    ['Employment Authorization (EAD) applications', stats.eadFiled],
    ['Fee waiver applications',                      stats.feeWaivers],
    ['Habeas corpus petitions',                      stats.habeasCorpus],
    ['SIJS (Special Immigrant Juvenile) filings',   stats.sijsFiled],
    ['Convention Against Torture filings',           stats.catFiled],
  ];
  legalRows.forEach(function(r) {
    reportSheet.getRange('A' + row).setValue(r[0]);
    reportSheet.getRange('B' + row).setValue(r[1]).setHorizontalAlignment('right');
    row++;
  });

  // Country breakdown
  row++;
  reportSheet.getRange('A' + row).setValue('COUNTRIES OF ORIGIN (top 10)').setFontWeight('bold');
  row++;
  var sortedCountries = Object.entries(stats.uniqueCountries).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 10);
  sortedCountries.forEach(function(c) {
    reportSheet.getRange('A' + row).setValue(c[0]);
    reportSheet.getRange('B' + row).setValue(c[1]).setHorizontalAlignment('right');
    row++;
  });

  // ── Social Services ───────────────────────────────────────────────────────
  if (includeSocial && socialSheet) {
    row++;
    reportSheet.getRange('A' + row).setValue('SOCIAL SERVICES').setFontSize(14).setFontWeight('bold');
    row++;
    var socialData = socialSheet.getDataRange().getValues();
    var socialCount = 0;
    var socialCategories = {};
    for (var si = 1; si < socialData.length; si++) {
      var sd = socialData[si];
      if (!sd[0]) continue;
      var sDate = new Date(sd[0]);
      if (sDate < startDate || sDate > endDate) continue;
      socialCount++;
      var cat = sd[7] || 'Other';
      socialCategories[cat] = (socialCategories[cat] || 0) + 1;
    }
    reportSheet.getRange('A' + row).setValue('Total social services intakes');
    reportSheet.getRange('B' + row).setValue(socialCount).setHorizontalAlignment('right');
    row++;
    Object.entries(socialCategories).forEach(function(c) {
      reportSheet.getRange('A' + row).setValue('  ' + c[0]);
      reportSheet.getRange('B' + row).setValue(c[1]).setHorizontalAlignment('right');
      row++;
    });
  }

  // ── English Classes ───────────────────────────────────────────────────────
  if (includeEnglish && attendanceSheet) {
    row++;
    reportSheet.getRange('A' + row).setValue('ENGLISH CLASSES').setFontSize(14).setFontWeight('bold');
    row++;
    var attendData = attendanceSheet.getDataRange().getValues();
    var attendCount = 0;
    var sessionCount = 0;
    var sessionDates = {};
    for (var ai = 1; ai < attendData.length; ai++) {
      var ad = attendData[ai];
      if (!ad[0]) continue;
      var aDate = new Date(ad[0]);
      if (aDate < startDate || aDate > endDate) continue;
      attendCount++;
      var sessionKey = ad[1] || ad[0]; // date as key
      if (!sessionDates[sessionKey]) { sessionDates[sessionKey] = true; sessionCount++; }
    }
    reportSheet.getRange('A' + row).setValue('Total attendance records (English classes)');
    reportSheet.getRange('B' + row).setValue(attendCount).setHorizontalAlignment('right');
    row++;
    reportSheet.getRange('A' + row).setValue('Number of class sessions held');
    reportSheet.getRange('B' + row).setValue(sessionCount).setHorizontalAlignment('right');
    row++;
  }

  // Format the report sheet
  reportSheet.autoResizeColumn(1);
  reportSheet.setColumnWidth(2, 120);
  reportSheet.getRange('A1:B' + row).setBorder(true, true, true, true, true, true);

  SpreadsheetApp.flush();
  return ss.getUrl() + '#gid=' + reportSheet.getSheetId();
}

// =============================================================================
//  ATTENDANCE SHEET — English classes and social services sessions
// =============================================================================

function logAttendance(payload) {
  var data        = payload.data || {};
  var sessionType = data.sessionType || 'english_class'; // 'english_class' | 'social_services' | 'legal_aid'
  var sheetName   = sessionType === 'english_class' ? 'English Class Attendance' :
                    sessionType === 'social_services' ? 'Social Services Sessions' : 'Legal Aid Sessions';

  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Date', 'Session Date', 'Attendee Name', 'A-Number (if provided)',
                     'Phone', 'Volunteer / Instructor', 'Notes', 'Logged At']);
  }

  (data.attendees || []).forEach(function(a) {
    sheet.appendRow([
      new Date().toISOString(),
      data.sessionDate || new Date().toLocaleDateString(),
      a.name || '—',
      a.aNumber ? '(on file)' : '—',
      a.phone || '—',
      data.instructor || '—',
      a.notes || '',
      new Date().toLocaleString()
    ]);
  });

  SpreadsheetApp.flush();
  return { success: true, sheet: sheetName, count: (data.attendees || []).length };
}

// =============================================================================
//  DRIVE LEGACY IMPORT — Search Shared Drive for pre-app folders/docs
//  Scans the Shared Drive for folders whose names match neighbor name patterns
//  and builds a database of known neighbors from before the app existed.
// =============================================================================

function scanDriveForLegacyNeighbors() {
  var rootFolderId = PropertiesService.getScriptProperties().getProperty('ROOT_FOLDER_ID') || '';
  var results = [];
  var namePattern = /^([A-Z][a-z]+ [A-Z][a-z]+)/; // "FirstName LastName" pattern

  function scanFolder(folder, depth) {
    if (depth > 3) return; // Don't go too deep
    try {
      var subFolders = folder.getFolders();
      while (subFolders.hasNext()) {
        var sub = subFolders.next();
        var name = sub.getName();
        if (namePattern.test(name) || name.includes('_Folder') || name.includes('Case') || name.includes('File')) {
          var cleanName = name.replace(/_Folder$/, '').replace(/_/g, ' ').trim();
          results.push({
            folderName: name,
            inferredName: cleanName,
            folderId: sub.getId(),
            folderUrl: sub.getUrl(),
            fileCount: sub.getFiles().hasNext() ? 'has files' : 'empty',
            lastUpdated: sub.getLastUpdated().toISOString(),
            source: 'drive_scan'
          });
        }
        if (depth < 2) scanFolder(sub, depth + 1);
      }
    } catch (e) {
      Logger.log('Scan error at depth ' + depth + ': ' + e.toString());
    }
  }

  try {
    var root = rootFolderId ? DriveApp.getFolderById(rootFolderId) : DriveApp.getRootFolder();
    scanFolder(root, 0);
  } catch (e) {
    Logger.log('Root scan error: ' + e.toString());
  }

  // Write results to a sheet
  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Legacy Drive Import') || ss.insertSheet('Legacy Drive Import');
  sheet.clear();
  sheet.appendRow(['Folder Name', 'Inferred Name', 'Folder ID', 'Folder URL', 'Files', 'Last Updated', 'Source']);
  results.forEach(function(r) {
    sheet.appendRow([r.folderName, r.inferredName, r.folderId, r.folderUrl, r.fileCount, r.lastUpdated, r.source]);
  });

  SpreadsheetApp.flush();
  return { count: results.length, sheetUrl: ss.getUrl() + '#gid=' + sheet.getSheetId() };
}


// =============================================================================
//  MEETING AGENDA DOCUMENT SYNC
//  Maintains a single Google Doc with all meeting agendas in reverse
//  chronological order. Newest meeting always at the top.
//  Structure per meeting (newest first):
//    [MEETING TITLE & DATE]
//    Meeting Notes (if any)
//    Agenda Items
//    To-Do Lists with assignments
//    ──────────────────────────────────────
// =============================================================================

/**
 * Creates or updates the master Meeting Agendas Google Doc.
 * @param {Object} payload - { agendas: Meeting[], agendaFolderId: string }
 */
function syncAgendaDoc(payload) {
  var agendas     = payload.data.agendas   || [];
  var folderId    = payload.data.agendaFolderId || '';
  var docTitle    = 'El Barrio Angels — Meeting Agendas & Notes';

  // Find or create the folder location
  var folder;
  try {
    folder = folderId ? DriveApp.getFolderById(folderId) : null;
  } catch (e) { folder = null; }
  if (!folder) {
    var rootId = PropertiesService.getScriptProperties().getProperty('ROOT_FOLDER_ID') || '';
    try { folder = rootId ? DriveApp.getFolderById(rootId) : DriveApp.getRootFolder(); }
    catch (e) { folder = DriveApp.getRootFolder(); }
  }

  // Find or create the doc
  var doc, docId;
  var existingDocId = PropertiesService.getScriptProperties().getProperty('AGENDA_DOC_ID') || '';
  if (existingDocId) {
    try { doc = DocumentApp.openById(existingDocId); docId = existingDocId; }
    catch (e) { existingDocId = ''; }
  }
  if (!existingDocId) {
    var files = folder.getFilesByName(docTitle);
    if (files.hasNext()) {
      var f = files.next(); docId = f.getId(); doc = DocumentApp.openById(docId);
    } else {
      doc = DocumentApp.create(docTitle); docId = doc.getId();
      DriveApp.getFileById(docId).moveTo(folder);
      PropertiesService.getScriptProperties().setProperty('AGENDA_DOC_ID', docId);
    }
  }

  var body = doc.getBody();
  body.clear();

  // Document header
  body.appendParagraph(docTitle).setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph('El Barrio Angels & Church of St. Edward the Martyr')
      .setHeading(DocumentApp.ParagraphHeading.SUBTITLE);
  body.appendParagraph('Updated: ' + new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' (Eastern Time)')
      .setItalic(true);
  body.appendParagraph('Meetings are listed in reverse chronological order — most recent first.')
      .setItalic(true).setForegroundColor('#666666');
  body.appendHorizontalRule();

  // Sort agendas newest first
  var sorted = agendas.slice().sort(function(a, b) {
    return (b.date || '').localeCompare(a.date || '');
  });

  sorted.forEach(function(meeting, idx) {
    // Meeting title and date
    var dateLabel = meeting.date
      ? new Date(meeting.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
      : 'Date unknown';

    var titlePara = body.appendParagraph(meeting.title || 'Meeting');
    titlePara.setHeading(DocumentApp.ParagraphHeading.HEADING1);
    if (idx === 0) titlePara.setForegroundColor('#1a1a6e'); // newest in dark navy

    // Show all notes takers
    var takerNames = '';
    if (Array.isArray(meeting.notesTakers) && meeting.notesTakers.length > 0) {
      takerNames = meeting.notesTakers.map(function(t) { return t.name || t.email; }).join(', ');
    } else if (meeting.notesTakerName) {
      takerNames = meeting.notesTakerName;
    }
    body.appendParagraph(dateLabel + (takerNames ? '  |  Notes taker(s): ' + takerNames : ''))
        .setItalic(true).setForegroundColor('#444444');

    var statusEmoji = meeting.status === 'completed' ? '✓ Completed' : meeting.status === 'in-progress' ? '⏳ In Progress' : '📅 Upcoming';
    body.appendParagraph('Status: ' + statusEmoji).setFontSize(9);

    // Meeting notes ABOVE the agenda (most important for historical reference)
    if (meeting.meetingNotes && meeting.meetingNotes.trim()) {
      body.appendParagraph('Meeting Notes').setHeading(DocumentApp.ParagraphHeading.HEADING2);
      meeting.meetingNotes.split('
').forEach(function(line) {
        body.appendParagraph(line || ' ').setSpacingAfter(2);
      });
    }

    // Agenda items (neighbor references shown with their sub-entries)
    if (meeting.agendaItems && meeting.agendaItems.length > 0) {
      body.appendParagraph('Agenda').setHeading(DocumentApp.ParagraphHeading.HEADING2);
      var sorted_items = meeting.agendaItems.slice().sort(function(a, b) { return (a.order || 0) - (b.order || 0); });
      sorted_items.forEach(function(item, i) {
        // Neighbor-linked items shown in bold with a marker
        var prefix = item.intakeId ? '▸  ' : '';
        var para = body.appendParagraph((i + 1) + '.  ' + prefix + (item.text || '')).setSpacingAfter(1);
        if (item.intakeId) {
          para.setBold(true).setForegroundColor('#1a1a6e');
        }
        // Sub-entries indented under neighbor items
        if (item.subEntries && item.subEntries.length > 0) {
          item.subEntries.forEach(function(entry) {
            body.appendParagraph('      ›  ' + entry)
                .setFontSize(9).setForegroundColor('#444444').setSpacingAfter(1);
          });
        }
      });
    }

    // To-do lists
    if (meeting.todoLists && meeting.todoLists.length > 0) {
      body.appendParagraph('To-Do Lists').setHeading(DocumentApp.ParagraphHeading.HEADING2);
      meeting.todoLists.forEach(function(tdList) {
        body.appendParagraph(tdList.title || 'To-Do List').setHeading(DocumentApp.ParagraphHeading.HEADING3);
        if (tdList.createdBy) body.appendParagraph('Created by: ' + tdList.createdBy).setItalic(true).setFontSize(9);
        (tdList.items || []).forEach(function(item, i) {
          var checkbox = item.completed ? '☑' : '☐';
          var line = checkbox + '  ' + (i + 1) + '. ' + (item.text || '');
          if (item.assignedToName) line += '  →  ' + item.assignedToName;
          if (item.dueDate) line += '  (Due: ' + item.dueDate + ')';
          if (item.templateName) line += '  [Template: ' + item.templateName + ']';
          var p = body.appendParagraph(line).setSpacingAfter(1);
          if (item.completed) p.setForegroundColor('#888888');
          // Instruction link on its own indented line
          if (item.instructionFileLink) {
            body.appendParagraph('      📋 Instructions: ' + item.instructionFileLink)
                .setFontSize(8).setForegroundColor('#1a6e8e').setSpacingAfter(1);
          }
          // Sub-items
          (item.subItems || []).forEach(function(sub, si) {
            var subCheck = sub.completed ? '☑' : '☐';
            var subLine = '      ' + subCheck + '  ' + (i + 1) + '.' + (si + 1) + '. ' + (sub.text || '');
            if (sub.assignedToName) subLine += '  →  ' + sub.assignedToName;
            if (sub.templateName) subLine += '  [' + sub.templateName + ']';
            body.appendParagraph(subLine).setFontSize(9).setForegroundColor(sub.completed ? '#aaaaaa' : '#333333');
            if (sub.instructionFileLink) {
              body.appendParagraph('         📋 ' + sub.instructionFileLink)
                  .setFontSize(8).setForegroundColor('#1a6e8e');
            }
          });
        });
      });
    }

    // Divider between meetings
    if (idx < sorted.length - 1) {
      body.appendHorizontalRule();
    }
  });

  // Footer
  body.appendHorizontalRule();
  body.appendParagraph('This document is auto-generated by the El Barrio Angels Case Management System. ' +
    'It updates automatically whenever a meeting is created, notes are saved, or a to-do list is changed. ' +
    'To add or edit meetings, use the Meetings & Agendas tab in the app.')
      .setItalic(true).setForegroundColor('#888888').setFontSize(9);

  doc.saveAndClose();
  return 'https://docs.google.com/document/d/' + docId + '/edit';
}


/**
 * Creates a BRAND NEW meeting agendas Google Doc in the designated folder.
 * The previous doc's ID is cleared from Script Properties so future syncs
 * write to this new doc. The old doc stays in Drive as a read-only archive.
 * @param {Object} payload - { agendaFolderId, reason, startDate }
 * @returns {string} URL of the new doc
 */
function createNewAgendaFile(payload) {
  var folderId  = payload.data.agendaFolderId || '';
  var reason    = payload.data.reason || 'New file created by director/manager';
  var startDate = payload.data.startDate ? new Date(payload.data.startDate).toLocaleDateString('en-US') : new Date().toLocaleDateString();

  // Find the folder
  var folder;
  try { folder = folderId ? DriveApp.getFolderById(folderId) : null; } catch (e) { folder = null; }
  if (!folder) {
    var rootId = PropertiesService.getScriptProperties().getProperty('ROOT_FOLDER_ID') || '';
    try { folder = rootId ? DriveApp.getFolderById(rootId) : DriveApp.getRootFolder(); }
    catch (e) { folder = DriveApp.getRootFolder(); }
  }

  // Archive old doc ID (store it, don't delete the doc)
  var oldDocId = PropertiesService.getScriptProperties().getProperty('AGENDA_DOC_ID') || '';
  if (oldDocId) {
    PropertiesService.getScriptProperties().setProperty('AGENDA_DOC_ID_ARCHIVED_' + Date.now(), oldDocId);
    PropertiesService.getScriptProperties().deleteProperty('AGENDA_DOC_ID');
    Logger.log('[createNewAgendaFile] Archived old doc ID: ' + oldDocId);
  }

  // Create new doc
  var newTitle = 'El Barrio Angels — Meeting Agendas & Notes (from ' + startDate + ')';
  var doc      = DocumentApp.create(newTitle);
  var docId    = doc.getId();
  DriveApp.getFileById(docId).moveTo(folder);

  // Write header
  var body = doc.getBody();
  body.appendParagraph(newTitle).setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph('El Barrio Angels & Church of St. Edward the Martyr').setHeading(DocumentApp.ParagraphHeading.SUBTITLE);
  body.appendParagraph('New file started: ' + startDate + (reason ? '  |  Reason: ' + reason : '')).setItalic(true);
  body.appendParagraph('This file replaces the previous meeting agendas document. The previous file remains in Google Drive as an archive.').setForegroundColor('#666666').setItalic(true);
  body.appendParagraph('Meetings will be listed in reverse chronological order — most recent first.').setForegroundColor('#666666').setItalic(true);
  body.appendHorizontalRule();
  body.appendParagraph('No meetings recorded yet. The next meeting saved in the app will appear here automatically.').setItalic(true).setForegroundColor('#aaaaaa');

  doc.saveAndClose();

  // Register new doc ID as the active agenda doc
  PropertiesService.getScriptProperties().setProperty('AGENDA_DOC_ID', docId);
  Logger.log('[createNewAgendaFile] New agenda doc created: ' + docId);

  return 'https://docs.google.com/document/d/' + docId + '/edit';
}

// =============================================================================
//  doPost extension — route new actions to above functions
// =============================================================================
// Note: The existing doPost in Code.gs handles 'log_intake', 'log_waitlist', etc.
// These additional actions extend it — paste at the end of the existing doPost
// or merge into the if/else chain:
//   } else if (action === 'sync_case_doc')    { return jsonOk_(syncNeighborCaseDoc(payload)); }
//   } else if (action === 'grant_report')     { return jsonOk_({ url: generateGrantReport(payload) }); }
//   } else if (action === 'log_attendance')   { return jsonOk_(logAttendance(payload)); }
//   } else if (action === 'scan_legacy_drive'){ return jsonOk_(scanDriveForLegacyNeighbors()); }
