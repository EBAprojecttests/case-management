# El Barrio Angels — Implementation Guide
## Developer Reference: File Map, Where to Make Changes, How to Extend

This guide tells you **exactly which file to open and where in that file to make changes** for every common task. It is written for developers who are new to this codebase as well as for future maintainers who may not have been involved in the original build.

---

## Table of contents

1. [File map — what every file does](#1-file-map)
2. [Environment variables — where to set them](#2-environment-variables)
3. [Adding a new database field or collection](#3-adding-a-new-database-field-or-collection)
4. [Adding a new server API endpoint](#4-adding-a-new-server-api-endpoint)
5. [Adding a new UI tab or panel](#5-adding-a-new-ui-tab-or-panel)
6. [Adding a new kiosk language](#6-adding-a-new-kiosk-language)
7. [Adding a new user role](#7-adding-a-new-user-role)
8. [Shipping an app update (without data loss)](#8-shipping-an-app-update)
9. [Google Apps Script — adding new GAS functions](#9-google-apps-script)
10. [Notification routing — Slack and email](#10-notification-routing)
11. [Changing the intake form fields](#11-changing-the-intake-form-fields)
12. [Grant report — adding new metrics](#12-grant-report-metrics)
13. [Attendance and session types](#13-attendance-and-session-types)
14. [Relationship types between neighbors](#14-relationship-types)
15. [Troubleshooting common problems](#15-troubleshooting)

---

## 1. File map

### Root-level files

| File | What it does | When to edit it |
|---|---|---|
| `server.ts` | All Express API endpoints, auth, role resolution, DB read/write, schema migration, update engine | Adding/changing endpoints, roles, data, GAS integration |
| `db.json` | Live JSON database — auto-created and auto-migrated | Rarely by hand; use the migration system instead |
| `Code.gs` | Google Apps Script — serves the iframe, writes to Sheets/Docs, handles Drive operations | Adding GAS actions (e.g. new Sheets columns, new Doc sections) |
| `Index.html` | Apps Script HTML template — loading screen that frames the app | Changing the loading page appearance |
| `.env.example` | Template for all environment variables | Every time a new `process.env.X` is added to `server.ts` |
| `package.json` | Node dependencies and npm scripts | Adding a new npm package |
| `vite.config.ts` | Vite bundler configuration | Changing build output, adding Vite plugins |
| `tsconfig.json` | TypeScript compiler settings | Rarely |
| `index.html` | Root HTML file loaded by Vite (the React entry point) | Changing the page `<title>` or adding a `<meta>` tag |

### `src/` files

| File | What it does | When to edit it |
|---|---|---|
| `src/main.tsx` | React entry point; wraps app in `ErrorBoundary` and `ToastProvider` | Adding a new global provider |
| `src/App.tsx` | Mounts `<Dashboard />` | Rarely |
| `src/index.css` | All CSS custom properties (design tokens), component classes, responsive rules | Changing colours, spacing, typography, adding new CSS classes |
| `src/components/Dashboard.tsx` | Main shell: sidebar nav, header, bottom tab bar, mobile drawer, tab routing, kiosk flow (all subtabs), theme system | Adding a nav tab, changing nav labels, editing the kiosk flow |
| `src/components/ClientList.tsx` | Neighbour case list — table headers, row layout, status/priority badges | Changing which columns show, sorting, adding a new badge type |
| `src/components/ClientDetails.tsx` | Case record detail view — sub-tab pill bar, documents, templates, notes, tasks, checklist, info sheet, relationships | Adding a sub-tab to a case record, changing the case detail layout |
| `src/components/IntakeForm.tsx` | Legal aid intake form — 4 steps, multilingual, country autocomplete | Changing legal intake questions, step layout, translations |
| `src/components/MergedIntakeForm.tsx` | Combined legal + social services intake | Changing the merged intake (used when both services selected at kiosk) |
| `src/components/SocialServicesPanel.tsx` | Social services portal — client list, case notes, actions, help provided, tags, Drive folder, documents | Social services workflow changes |
| `src/components/NeighborRelationships.tsx` | Link neighbours to each other — relationship type, notes, linked record badge | Adding new relationship types, changing the link UI |
| `src/components/GrantReportPanel.tsx` | Grant reporting — date range, metrics, CSV download, Sheets link | Adding new grant metrics, changing report sections |
| `src/components/AttendanceTracker.tsx` | Session attendance — English classes, social services, legal aid clinics; CSV import | Adding new session types, changing attendance fields |
| `src/components/UpdateManager.tsx` | App update UI — shows pending/applied migrations, triggers backup + migrate | Rarely; changes to the update UI |
| `src/components/CollaborationHub.tsx` | Team calendar, volunteer schedules, reimbursements, review settings | Collaboration and scheduling changes |
| `src/components/BookmarksTab.tsx` | Reference source bookmarks, citation management | Bookmark and citation workflow changes |
| `src/components/FolderIndexTab.tsx` | Drive folder index, attorney review queue | Drive folder workflow changes |
| `src/components/AuditLog.tsx` | Displays security and action audit log from `db.logs` | Audit display changes |
| `src/components/DocumentViewer.tsx` | Document preview, OCR display, tagging | Document handling changes |
| `src/components/EmailSyncModal.tsx` | Gmail attachment import | Email integration changes |
| `src/components/IntegrationsPanel.tsx` | Slack config, Drive connect/disconnect, integration status | External integration settings |
| `src/components/Toast.tsx` | Toast notification stack + `ConfirmDialog` modal | Changing toast appearance or confirm dialog behaviour |
| `src/components/ErrorBoundary.tsx` | React error boundary — catches render errors, shows a retry screen | Changing the crash recovery screen |

---

## 2. Environment variables

**File:** `.env` (at project root — copy from `.env.example`, never commit to git)
**Reference file:** `.env.example` — every variable is documented inline

### Where each variable is consumed

| Variable | Used in file | Used where in that file |
|---|---|---|
| `GOOGLE_CLIENT_ID` | `server.ts` | `resolveUserRole()` — presence switches off sandbox mode; OAuth2 client setup around line 712 |
| `GOOGLE_CLIENT_SECRET` | `server.ts` | OAuth2 client setup, same area |
| `GOOGLE_DRIVE_CLIENT_ID` | `server.ts` | `getDriveClient()` function |
| `GOOGLE_DRIVE_CLIENT_SECRET` | `server.ts` | `getDriveClient()` function |
| `APP_URL` | `server.ts` | OAuth redirect URI, CORS allowed origins |
| `SESSION_SECRET` | `server.ts` | Session cookie signing |
| `APP_SCRIPT_TOKEN` | `server.ts` | Validates incoming POST requests from Apps Script |
| `GAS_WEBAPP_URL` | `server.ts` | `triggerCaseDocSync()`, `handleGrant()`, attendance GAS calls |
| `DEFAULT_DIRECTOR_EMAIL` | `server.ts` | Initial DB seed director email (used once on first run) |
| `GEMINI_API_KEY` | `server.ts` | Gemini AI citation suggestion endpoint |
| `NODE_ENV` | `server.ts`, `vite.config.ts` | Production mode switching |

**Apps Script variables** (set in Script Properties, not `.env`):

| Property | Where in `Code.gs` | What it does |
|---|---|---|
| `SERVER_BASE_URL` | `CONFIG.SERVER_BASE_URL` at top of `Code.gs` | URL of your deployed Express server |
| `SECURITY_TOKEN` | `CONFIG.SECURITY_TOKEN` | Shared secret — must match `APP_SCRIPT_TOKEN` in `.env` |
| `NOTIFICATION_EMAIL` | `CONFIG.NOTIF_EMAIL` | Director email for GAS-sent notifications |
| `ROOT_FOLDER_ID` | `syncNeighborCaseDoc()`, `scanDriveForLegacyNeighbors()` | Google Drive root folder ID for case docs and legacy scan |

---

## 3. Adding a new database field or collection

### Step 1 — Add to `INITIAL_DB` in `server.ts`

**File:** `server.ts`
**Where:** Search for `const INITIAL_DB = {` (around line 71). Add your new field or empty array to this object.

```typescript
// Example: adding a new collection called 'caseAlerts'
const INITIAL_DB = {
  intakes: [...],
  // ... existing collections ...
  caseAlerts: [],          // ← add here
};
```

### Step 2 — Add a schema migration

**File:** `server.ts`
**Where:** Search for `const UPDATE_MANIFEST`. Add a new entry to the array. The `version` number must be higher than the current `schemaVersion` in `db.json`.

```typescript
const UPDATE_MANIFEST = [
  // ... existing migrations ...
  {
    version: 8,                           // ← next sequential number
    title: 'Case alerts collection',
    description: 'Adds caseAlerts collection for time-sensitive flagging. No existing data changed.',
    breaking: false,
    requiresRestart: false,
    migrate: (db: any) => {
      // Always guard — never assume the key exists
      if (!Array.isArray(db.caseAlerts)) db.caseAlerts = [];
      // Add a new field to existing records safely:
      (db.intakes || []).forEach((intake: any) => {
        if (intake.alertLevel === undefined) intake.alertLevel = 'none';
      });
      return db;
    }
  },
];
```

### Step 3 — Add to the schema guard in `readDb()`

**File:** `server.ts`
**Where:** Search for `// ── Schema migration — runs on every startup`. Add a guard line:

```typescript
if (!Array.isArray(db.caseAlerts)) { db.caseAlerts = []; dirty = true; }
```

And update `CURRENT_VERSION` to match your new migration version number.

### Step 4 — Update `.env.example` if needed

If the new collection needs a new environment variable, add it to `.env.example` with an inline comment explaining what it is.

---

## 4. Adding a new server API endpoint

**File:** `server.ts`
**Where:** Add new endpoints before the global Express error handler. Search for `// Global Express error handler` and insert above it.

All protected endpoints need `requireAuth` middleware. Manager-only endpoints also need `requireManager`.

```typescript
// Pattern for a new authenticated endpoint
app.get('/api/case-alerts', requireAuth, (req: any, res: any) => {
  const db = readDb();
  if (!Array.isArray(db.caseAlerts)) db.caseAlerts = [];
  res.json(db.caseAlerts);
});

app.post('/api/case-alerts', requireAuth, checkWriteAccess, (req: any, res: any) => {
  const { intakeId, message, level } = req.body;
  const db = readDb();
  if (!Array.isArray(db.caseAlerts)) db.caseAlerts = [];
  const alert = {
    id: 'alert-' + Math.random().toString(36).substr(2, 9),
    intakeId,
    message: String(message || '').slice(0, 500),   // always sanitise
    level: ['low','medium','high'].includes(level) ? level : 'medium',
    createdAt: new Date().toISOString(),
  };
  db.caseAlerts.push(alert);
  writeDb(db);
  res.status(201).json(alert);
});
```

**Role middleware reference:**
- `requireAuth` — any logged-in staff member or GAS-authenticated user
- `checkWriteAccess` — viewer role is blocked; all others can write
- `requireManager` — only director, manager, lawyer, administrator

---

## 5. Adding a new UI tab or panel

There are three places you need to edit to add a new top-level tab:

### Step 1 — Add the component file

Create `src/components/YourNewPanel.tsx`. Export a named component that accepts `userRole` as a prop.

### Step 2 — Import it in `Dashboard.tsx`

**File:** `src/components/Dashboard.tsx`
**Where:** Near the top of the file, search for the block of component imports:

```typescript
import { GrantReportPanel } from './GrantReportPanel';
import { AttendanceTracker } from './AttendanceTracker';
import { UpdateManager } from './UpdateManager';
// ← add your import here
import { YourNewPanel } from './YourNewPanel';
```

### Step 3 — Add to the desktop sidebar nav

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `{/* Grant reports */}` in the sidebar nav section. Copy that button block and add yours after it:

```tsx
{/* Your new tab */}
<button
  onClick={() => { setActiveTab('your-tab-id' as any); setSelectedClientId(null); }}
  aria-current={(activeTab as any) === 'your-tab-id' ? 'page' : undefined}
  className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${(activeTab as any) === 'your-tab-id' ? 'nav-item-active' : ''}`}
  title="Your tab label"
>
  <YourIcon size={15} aria-hidden="true" />
  {!sidebarCollapsed && <span>Your tab label</span>}
</button>
```

### Step 4 — Add to the mobile bottom tab bar

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `{ id: 'attendance',`. Add your tab to the array:

```tsx
{ id: 'your-tab-id', icon: <YourIcon size={20} aria-hidden="true" />, label: 'Label' },
```

### Step 5 — Add to `MobileSidebarContents`

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `const NAV_ITEMS = [` inside the `MobileSidebarContents` function. Add your tab:

```tsx
{ id: 'your-tab-id', icon: <YourIcon size={16} />, label: 'Your tab label' },
```

### Step 6 — Add the content rendering

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `) : (activeTab as any) === 'attendance' ? (`. Add your case in the ternary chain:

```tsx
) : (activeTab as any) === 'your-tab-id' ? (
  <YourNewPanel userRole={userRole} />
) : activeTab === 'settings' ? (
```

---

## 6. Adding a new kiosk language

There are four places to update:

### Step 1 — Add the language button to the selector grid

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `{ code: 'HT', name: 'Kreyòl Ayisyen'`. Add your language object after it in the same array.

### Step 2 — Add to kiosk dictionary (`queueDictionary`)

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `const queueDictionary`. Add a new key with your language code and all translated strings.

### Step 3 — Add to `serviceSelectionTranslations`

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `const serviceSelectionTranslations`. Add a key block.

### Step 4 — Add to `socialIntakeTranslation`

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `const socialIntakeTranslation`. Add a key block.

### Step 5 — Add to IntakeForm and MergedIntakeForm

**File:** `src/components/IntakeForm.tsx`
**Where:** Search for `gLang?: 'EN' | 'SP' | 'FR' | 'AR' | 'HT'`. Add your code to the union type and to `useState<...>`. Then add your language key to the translation dictionary inside the component.

**File:** `src/components/MergedIntakeForm.tsx`
**Where:** Same pattern — search for the gLang type declaration and the translation object.

---

## 7. Adding a new user role

### Step 1 — Add to the role options list in `StaffRosterPanel`

If you have a `StaffRosterPanel.tsx` or equivalent, add the role to `ROLE_OPTIONS`:

```typescript
{ value: 'my-new-role', label: 'My New Role' },
```

### Step 2 — Add to role checks in `server.ts`

**File:** `server.ts`
**Where:** Search for `const canModifyIdentifier` and nearby role-checking functions. Add your role to whichever access tiers it belongs to:

```typescript
// Example: if your role should have write access
const checkWriteAccess = (req: any, res: any, next: any) => {
  const accessLevel = resolveUserAccessLevel(req);
  // 'my-new-role' maps to 'contributor' level — already handled if you add it there
  ...
};
```

**Where:** Search for `const isViewerOnly`. If your role is not viewer-only, ensure it is not in that list.

### Step 3 — Add to notification routing if needed

**File:** `server.ts`
**Where:** Search for `notifyOnSiteStaff_` and the `postSlackNotification` calls in the waitlist and intake endpoints. Add your role to whichever notification groups it should be part of.

---

## 8. Shipping an app update

The update system (`UpdateManager.tsx` + `server.ts`) handles safe, zero-data-loss updates. Here is the full release workflow:

### Adding a migration (developer side)

**File:** `server.ts`
**Where:** Search for `const UPDATE_MANIFEST`. Add a new entry at the **end** of the array:

```typescript
{
  version: 8,             // ← increment from current latest
  title: 'Short description',
  description: 'What this adds, what is preserved, what managers will see in the UI.',
  breaking: false,        // true if any existing data format changes
  requiresRestart: false, // true if server must restart after migration
  migrate: (db: any) => {
    // Only additive changes here:
    if (!Array.isArray(db.newCollection)) db.newCollection = [];
    (db.existingCollection || []).forEach((item: any) => {
      if (item.newField === undefined) item.newField = 'default';
    });
    return db;
  }
},
```

**Then update `CURRENT_VERSION`:**
**Where:** Search for `const CURRENT_VERSION = 7` in the schema migration block inside `readDb()`. Change the number to match your new migration version.

### Deploying the update (operations side)

1. Deploy the new `server.ts` to your host (Railway / Render / VPS)
2. The server starts, detects pending migrations, logs them — but does NOT auto-apply
3. A director or manager logs into the app
4. Goes to **Settings → App updates**
5. Sees "N updates pending" with the titles and descriptions from `UPDATE_MANIFEST`
6. Clicks **Back up & apply**
7. A timestamped backup is created at `backups/db-backup-v[N]-[timestamp].json`
8. Each migration runs in order; if any fails the backup is auto-restored
9. On success: `db.schemaVersion` is bumped, `db.migrationLog` records the timestamp

### Rolling back

**Via the UI:** Settings → App updates → scroll to "Installed updates" — a restore button lists available backups.

**Via the API directly:**
```
POST /api/updates/restore
Body: { "filename": "db-backup-v7-2026-06-01T12-00-00.json" }
```

**Via the filesystem (emergency):**
```bash
cp backups/db-backup-v7-TIMESTAMP.json db.json
# Then restart the server
```

---

## 9. Google Apps Script

**File:** `Code.gs`

### Existing GAS functions

| Function | Triggered by | What it does |
|---|---|---|
| `doGet(e)` | Browser opening the `/exec` URL | Reads user email, serves the app iframe |
| `doPost(e)` | Express server POST to GAS_WEBAPP_URL | Routes to action handlers below |
| `handleLogIntake(payload, ss)` | `action: 'log_intake'` | Writes legal intake row to "Legal Intakes" Sheet |
| `handleLogSocialIntake(payload, ss)` | `action: 'log_social_intake'` | Writes social intake row to "Social Services Intakes" Sheet |
| `handleLogWaitlist(payload, ss)` | `action: 'log_waitlist'` | Writes check-in row to "Waitlist Check-Ins" Sheet |
| `handleNotify(payload)` | `action: 'notify'` | Sends email via GmailApp |
| `syncNeighborCaseDoc(payload)` | `action: 'sync_case_doc'` | Creates/updates the Case Summary Google Doc in the neighbor's Drive folder |
| `generateGrantReport(payload)` | `action: 'grant_report'` | Generates a "Grant Report" Sheet tab with aggregate statistics |
| `logAttendance(payload)` | `action: 'log_attendance'` | Appends rows to attendance Sheet for English classes / social sessions |
| `scanDriveForLegacyNeighbors()` | `action: 'scan_legacy_drive'` | Scans Shared Drive for pre-app folders, writes "Legacy Drive Import" Sheet |

### Adding a new GAS action

**File:** `Code.gs`
**Where:** Find the `doPost` function. Inside the `if/else if` chain, add your new action:

```javascript
} else if (action === 'my_new_action') {
  return jsonOk_(myNewFunction(payload));
}
```

Then add the function below:

```javascript
function myNewFunction(payload) {
  var data = payload.data || {};
  // Use DriveApp, SpreadsheetApp, DocumentApp, GmailApp, etc.
  return { result: 'done' };
}
```

**File:** `server.ts`
**Where:** Add a new endpoint or extend an existing one that triggers the GAS action:

```typescript
// Inside your endpoint, after writing to db:
const gasUrl = process.env.GAS_WEBAPP_URL || '';
const token  = process.env.APP_SCRIPT_TOKEN || '';
if (gasUrl && token) {
  try {
    await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        auth: token,
        payload: JSON.stringify({ action: 'my_new_action', data: yourData })
      })
    });
  } catch (err) { console.error('[my_new_action GAS]', err); }
}
```

### Redeploying Apps Script after changes

1. Open [script.google.com](https://script.google.com) → your project
2. Make changes to `Code.gs` (or `Index.html`)
3. **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**
4. The `/exec` URL stays the same — no need to update any bookmarks or shortcuts

---

## 10. Notification routing

### Slack notifications

**File:** `server.ts`
**Where:** Search for `const postSlackNotification`. This function sends to the webhook URL stored in `db.slack.webhookUrl`.

To add a Slack notification to a new endpoint:
```typescript
await postSlackNotification('Your message here — do NOT include A-Numbers or phone numbers');
```

**Important:** Slack notifications must never contain A-Numbers, full names combined with legal status, or phone numbers. Use internal case IDs instead.

### Email notifications (via GAS)

**File:** `server.ts`
**Where:** Search for `handleNotify`. To trigger an email notification:
```typescript
await fetch(gasUrl, {
  method: 'POST',
  body: new URLSearchParams({ auth: token, payload: JSON.stringify({
    action: 'notify',
    subject: 'El Barrio Angels — New Notification',
    body: 'Plain text email body here'
  })})
});
```

**File:** `Code.gs`
**Where:** `handleNotify(payload)` and `notifyOnSiteStaff_()` — the email is sent to `CONFIG.NOTIF_EMAIL` (the `NOTIFICATION_EMAIL` Script Property).

---

## 11. Changing the intake form fields

### Legal intake fields (what neighbors fill in)

**File:** `server.ts`
**Where:** Search for `const INITIAL_INTAKE_FIELDS` or `intakeFields` in the initial DB. This array controls the dynamic intake field configuration.

**File:** `src/components/IntakeForm.tsx`
**Where:** The form steps are laid out in the JSX return. Each step corresponds to a `<section>` or conditional block. Step numbers are tracked in `currentStep` state.

To add a new field to Step 2 (immigration details), search for `{/* Step 2 */}` and add your `<input>` or `<select>` with a matching state variable and the `.input` CSS class.

### Social services intake fields

**File:** `src/components/Dashboard.tsx`
**Where:** Search for `kioskSubTab === "social_intake"` — the social intake form is rendered inline in Dashboard. Field additions go inside the `<form>` element in that section.

**File:** `src/components/SocialServicesPanel.tsx`
**Where:** The `noteForm` state object holds the fields for social case notes. Add new fields to the object initializer and to the POST body in `handleSaveNote()`.

### Merged intake fields

**File:** `src/components/MergedIntakeForm.tsx`
**Where:** The `formData` state object (search for `const [formData, setFormData]`) holds all fields. Add new ones there and in the JSX form sections.

---

## 12. Grant report metrics

**File:** `src/components/GrantReportPanel.tsx`
**Where:** The `GrantReport` interface at the top defines what data the report contains. The `caseTypes` and `asylumCategories` objects in the detail view are rendered generically from the report data.

**File:** `server.ts`
**Where:** Search for `app.post('/api/reports/grant'`. The `caseTypeStats` object is where new metrics are calculated:

```typescript
const caseTypeStats: Record<string, number> = {
  'Asylum applications':     legalIntakes.filter((i: any) => (i.asylumCategories || []).length > 0).length,
  'Legal aid cases (total)': legalIntakes.length,
  // ← add new metrics here:
  'SIJS filings':            legalIntakes.filter((i: any) =>
    (i.asylumCategories || []).some((c: string) => c.toLowerCase().includes('sijs'))
  ).length,
};
```

**File:** `Code.gs`
**Where:** `generateGrantReport(payload)` builds the Sheets output. Add new rows to the `legalRows` array or add new sections after the country breakdown.

---

## 13. Attendance and session types

### Adding a new session type

**File:** `src/components/AttendanceTracker.tsx`
**Where:** The `SESSION_LABELS` object at the top of the file maps session type IDs to labels, icons, and badge colours:

```typescript
const SESSION_LABELS: Record<SessionType, ...> = {
  english_class:    { label: 'English class',    icon: <BookOpen size={14} />, colour: 'badge-info'    },
  social_services:  { label: 'Social services',  icon: <Heart size={14} />,   colour: 'badge-success' },
  legal_aid:        { label: 'Legal aid session', icon: <Scale size={14} />,  colour: 'badge-warning' },
  // ← add your new type here:
  youth_program:    { label: 'Youth program',    icon: <Star size={14} />,    colour: 'badge-brand'   },
};
```

Also update the `SessionType` union type above it.

**File:** `Code.gs`
**Where:** `logAttendance(payload)` maps `sessionType` to a Sheet tab name:

```javascript
var sheetName = sessionType === 'english_class' ? 'English Class Attendance' :
                sessionType === 'social_services' ? 'Social Services Sessions' :
                sessionType === 'legal_aid' ? 'Legal Aid Sessions' :
                sessionType === 'youth_program' ? 'Youth Program Attendance' :  // ← add here
                'Attendance';
```

**File:** `server.ts`
**Where:** The `POST /api/attendance` endpoint accepts any `sessionType` value and stores it as-is. No changes needed in the endpoint itself.

---

## 14. Relationship types

**File:** `src/components/NeighborRelationships.tsx`
**Where:** The `RELATIONSHIP_TYPES` array at the top of the file:

```typescript
const RELATIONSHIP_TYPES = [
  { value: 'spouse',          label: 'Spouse / Partner',      icon: <Heart size={13} /> },
  { value: 'child',           label: 'Child',                 icon: <Baby size={13} /> },
  // ... existing types ...
  // ← add new type here:
  { value: 'guardian',        label: 'Legal guardian',        icon: <Shield size={13} /> },
];
```

The `TYPE_COLOURS` object directly below assigns a badge colour class to each type value.

---

## 15. Troubleshooting common problems

| Problem | Where to look | What to check |
|---|---|---|
| App starts but shows blank white screen | Browser console | Check for React render errors — `ErrorBoundary.tsx` should catch these |
| `db.json` is corrupt / server won't start | `server.ts` → `readDb()` | The corrupt-file handler resets to `INITIAL_DB` — check the server log for `[readDb] db.json is corrupt` |
| Migration failed, data missing | `backups/` directory | Find the most recent backup file; use Settings → App updates → restore, or copy manually |
| Kiosk shows English regardless of language selected | `Dashboard.tsx` → `kioskLang` state | Check that `setKioskLang` is wired to the language selector `onClick` |
| GAS case doc not updating | `server.ts` → `triggerCaseDocSync()` | Check `GAS_WEBAPP_URL` and `APP_SCRIPT_TOKEN` are set in `.env` and match Script Properties |
| "Unauthorized" on API calls | `server.ts` → `requireAuth` | In production, ensure `GOOGLE_CLIENT_ID` is set and the user's email is in `db.staffUsers` |
| A-Number visible for viewer role | `server.ts` → `maskANumber()` and `canViewFullANumber()` | Confirm these functions run in `GET /api/intakes` and `GET /api/intakes/:id` |
| Grant report shows 0 for everything | `server.ts` → `POST /api/reports/grant` | Check `startDate` is before the earliest intake `createdAt` in `db.json` |
| Slack notifications not arriving | `server.ts` → `postSlackNotification()` | Verify `db.slack.webhookUrl` is set and `db.slack.enabled` is `true` in Settings → Integrations |
| Toast messages not showing | `src/main.tsx` | Confirm `<ToastProvider>` wraps `<App />` and `ErrorBoundary` |
| Mobile sidebar does not open | `Dashboard.tsx` → `mobileSidebarOpen` state | Check the hamburger button calls `setMobileSidebarOpen(true)` |
| Bottom tab bar hidden on desktop | `src/index.css` → `@media (min-width: 1024px)` | `.bottom-tab-bar { display: none !important }` — if not working, check CSS load order |

---

## 16. Meeting agendas — where to make changes

### Component
**File:** `src/components/MeetingAgendaPanel.tsx`
All meeting UI — create, expand/collapse, edit notes, to-do lists, import — lives here.

### API endpoints (`server.ts`)
Search for `// MEETING AGENDAS` to find all seven endpoints:

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/meetings` | Return all agendas, newest first |
| `POST` | `/api/meetings` | Create a new meeting |
| `PUT` | `/api/meetings/:id` | Update notes, agenda items, or status |
| `DELETE` | `/api/meetings/:id` | Delete (manager only) |
| `POST` | `/api/meetings/:id/todos` | Add a to-do list from meeting notes |
| `PATCH` | `/api/meetings/:meetingId/todos/:todoId/items/:itemId` | Toggle/assign a to-do item |
| `POST` | `/api/meetings/import` | Import historical file (plain text or JSON) |
| `POST` | `/api/meetings/new-agenda-file` | Director-only: create a new Google Doc for future agendas |

### Import parsing rules (`server.ts`)
Search for `// Plain text parser` inside the `/api/meetings/import` endpoint.

The parser scans each line for neighbor references in this order:
1. **Explicit prefix**: `Neighbor: Maria Garcia`, `File: A-214-567-890`, `Case: Ahmed`, `Re: Name`
2. **A-Number pattern**: any `A-NNN-NNN-NNN` or `ANNNNNN` format anywhere in the line
3. **Name match**: any line that contains a known intake `fullName` (case-insensitive, ≥3 chars)

When a neighbor reference is detected → it becomes an **agenda item**.
Indented lines or bullet points immediately following a neighbor reference → become **sub-entries** of that agenda item.
Any other non-blank, non-indented line after a neighbor block → resets context and becomes meeting notes.

To add a new detection pattern:
- Find `const detectNeighborRef` inside the import endpoint
- Add a new `if` block before the `return { matched: false }` line

### Assignment permissions
To-do list creation and item assignment is restricted to:
- The meeting's assigned **notes taker** (`meeting.notesTakerEmail === userEmail`)
- **Directors**, **managers**, **administrators**
- **Content managers**

This is enforced in `MeetingAgendaPanel.tsx` via the `canAssignForMeeting(meeting)` function and in the server `POST /api/meetings/:id/todos` endpoint.

### New agenda file (director only)
**UI:** `MeetingAgendaPanel.tsx` — "New agenda file" button (visible to director only)
**Server:** `POST /api/meetings/new-agenda-file`
**GAS function:** `createNewAgendaFile(payload)` in `Code.gs`

When the director creates a new file:
1. The current `AGENDA_DOC_ID` Script Property is archived as `AGENDA_DOC_ID_ARCHIVED_[timestamp]`
2. A new Google Doc is created with a fresh header showing the start date and reason
3. The new doc ID is stored as `AGENDA_DOC_ID` — all future syncs write to this doc
4. The old doc stays in Drive untouched as a permanent archive

### Google Doc sync (`Code.gs`)
**Function:** `syncAgendaDoc(payload)` — search for `MEETING AGENDA DOCUMENT SYNC`.
Triggered automatically by every write endpoint. Rewrites the doc in full with newest meeting at top.
The doc ID is stored in **Script Properties** as `AGENDA_DOC_ID` after first creation.
The doc is placed in the folder set by `AGENDA_FOLDER_ID` env var (falls back to `ROOT_FOLDER_ID`).

### To add a new field to meeting records
1. Add to the `Meeting` interface in `MeetingAgendaPanel.tsx`
2. Add to the `POST /api/meetings` handler in `server.ts` (with `sanitizeString()` call)
3. Add to the `PUT /api/meetings/:id` handler
4. Add a new `version: 9` migration to `UPDATE_MANIFEST` in `server.ts`
5. Update `syncAgendaDoc()` in `Code.gs` to include the new field in the Google Doc

### Agenda folder location
**File:** `.env`
Set `AGENDA_FOLDER_ID` to the Google Drive folder ID where the Meeting Agendas doc should live.
If not set, falls back to `ROOT_FOLDER_ID`, then Drive root.

---

## 17. Architectural changes in v8 — where to find them

### Write-ahead log (concurrent write safety)
**File:** `server.ts`
Search for `WRITE-AHEAD LOG`. The `writeDbSafe()` function serialises all writes through a promise queue and uses `fs.renameSync` for atomic file replacement.

### Backup auto-pruning
**File:** `server.ts`
Search for `Auto-prune backups`. The `pruneOldBackups()` function runs at startup and every 24 hours. Keeps the 20 most recent backups; deletes any older than 90 days.

### GAS sync retry queue
**File:** `server.ts`
Search for `GAS Case Doc Sync — reliable delivery queue`. The `gasSyncQueue` array holds pending syncs; `processGasSyncQueue()` runs every 60 seconds. Max 3 retries per intake.

### Per-record undo
**File:** `server.ts`
Search for `Per-record undo`. The `pushRecordSnapshot()` function stores up to 20 previous JSON states for each intake record in `db.recordChanges`. The `/api/intakes/:id/undo-record` endpoint restores a specific snapshot without touching any other records.

---

### Template and instruction file links (v10)

**File:** `src/components/MeetingAgendaPanel.tsx`
**Types extended:** `TodoItem` and `TodoSubItem` now include `templateId`, `templateName`, `instructionFileLink`.

**Template suggestions** are fetched from `GET /api/meetings/template-suggestions` on mount.
They are sorted by usage frequency — templates already linked in existing meeting to-do lists
and case tasks appear first with a `★` prefix. When a template is selected in the dropdown,
its `instructionFolderLink` is auto-populated into the instruction URL field.

To add a new source of template usage data for the suggestions ranking:
**File:** `server.ts`
**Where:** Search for `// Count usage across all meeting to-do lists`. Add a new
`.forEach` block after the existing ones.

### Multiple notes takers (v10)

**File:** `src/components/MeetingAgendaPanel.tsx`
The `newNotesTakers` state is an array of `{ email, name }` objects. The add/remove
UI lets authorised users build this list before saving. The first taker is labelled "primary".

**File:** `server.ts`
- `POST /api/meetings` accepts `notesTakers: [{email, name}]`
- `PUT /api/meetings/:id` accepts `notesTakers` and keeps legacy `notesTakerEmail/Name` in sync with the first taker
- The schema guard backfills a `notesTakers` array on all legacy single-taker meetings

`canAssignForMeeting()` in `MeetingAgendaPanel.tsx` checks both the legacy
`notesTakerEmail` and the new `notesTakers` array, so old meetings work correctly.

### Drive hyperlinks on neighbor agenda items (v10)

**File:** `server.ts` → `detectNeighborRef()`
Now returns `driveFolderId` alongside `intakeId` when the matched intake has one.

**File:** `src/components/MeetingAgendaPanel.tsx`
`AgendaItem` type has `driveFolderId?`. In the agenda rendering block, if the folder ID
is a real Google Drive ID (not a mock/placeholder), the neighbor's name is rendered as a
clickable hyperlink opening their Drive folder. Otherwise falls back to bold plain text.

**File:** `Code.gs` → `syncAgendaDoc()`
Neighbor-linked agenda items are bold and marked with `▸`. Sub-entries are indented.
Template names appear in `[brackets]` on to-do items; instruction links appear on the line below.

### Case-insensitive word-boundary name match (v10)

**File:** `server.ts` → `detectNeighborRef()`
Name matching is now fully case-insensitive. The full name is lowercased before matching.
A word-boundary regex (`(?:^|\s)name(?:\s|$|[,;:])`) prevents "Garcia" matching "Garcia Lopez"
when only "Garcia" appears on the line. Exact full-name match is tried first, word-boundary
partial match second.

### Manager new agenda file permission (v10)

**File:** `server.ts` → `POST /api/meetings/new-agenda-file`
The inner `role !== 'director'` guard has been removed. `requireManager` middleware already
enforces manager-or-above access. Directors and managers can both create a new agenda file.

**File:** `src/components/MeetingAgendaPanel.tsx`
The "New agenda file" button and form are now gated by `isManager` (not `userRole === 'director'`).

**File:** `Code.gs` → `createNewAgendaFile()`
No change needed — the function accepts any caller; access control is at the server level.
