# El Barrio Angels — Deployment Guide
## Google Apps Script + Shared Drive + Express Server

This guide covers everything from first-time deployment to updating a live instance. Read it fully before starting.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  Google Workspace — Shared Drive                              │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  Apps Script Web App  (Code.gs + Index.html)         │     │
│  │  • doGet():  reads user email via Session API         │     │
│  │  •           serves app as secure iframe              │     │
│  │  • doPost(): writes to Sheets, Docs, Drive            │     │
│  │  • Actions:  sync_case_doc | grant_report |           │     │
│  │              log_attendance | log_intake |             │     │
│  │              log_waitlist  | scan_legacy_drive         │     │
│  └──────────────────┬──────────────────────────────────┘     │
│                     │  iframe (email forwarded in URL)        │
│                     ▼                                         │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  Express Server  (Railway / Render / VPS)            │     │
│  │  server.ts  —  all API endpoints                     │     │
│  │  • Resolves roles server-side from staffUsers roster  │     │
│  │  • Masks A-Numbers by role at API layer               │     │
│  │  • Backs up db.json before every migration            │     │
│  │  • Triggers GAS for Sheets/Docs writes                │     │
│  └──────────────────┬──────────────────────────────────┘     │
│                     │                                         │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  db.json  (local JSON database)                      │     │
│  │  • intakes, processNotes, socialCaseNotes, tasks      │     │
│  │  • relationships, attendance, grantReports            │     │
│  │  • staffUsers, staffSessions, logs, settings          │     │
│  │  • schemaVersion (auto-migrated on startup)           │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  Google Sheets  (Live Database)                      │     │
│  │  • Legal Intakes         (one row per intake)         │     │
│  │  • Social Services Intakes                           │     │
│  │  • Waitlist Check-Ins                                │     │
│  │  • English Class Attendance                          │     │
│  │  • Social Services Sessions                          │     │
│  │  • Legal Aid Sessions                                │     │
│  │  • Grant Report   (generated on demand)              │     │
│  │  • Legacy Drive Import  (from Drive scan)            │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  Google Drive — Neighbor folders                     │     │
│  │  Each neighbor's folder contains:                    │     │
│  │  • [Name] — Case Summary (Auto-Updated).gdoc         │     │
│  │    (created/updated by syncNeighborCaseDoc in Code.gs│     │
│  │     every time notes, tasks, or intake data changes) │     │
│  │  • Uploaded documents (PDF, image scans)             │     │
│  │  • Legal templates filled for this neighbor          │     │
│  └─────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

---

## Part 1 — Before you start

### 1.1 What you need

- A **Google Workspace account** (or personal Gmail — Workspace strongly preferred for domain-wide access control)
- A **Shared Drive** already set up in Google Drive
- A **Node.js hosting account**: Railway (free tier available), Render (free tier available), or any Linux VPS
- A **GitHub account** to connect your hosting service to the code (recommended)

### 1.2 Create a `.env` file

Copy `.env.example` to `.env` at the project root. Fill in these values before deploying:

```env
# ── Required for all environments ────────────────────────────────────────────
SESSION_SECRET=<generate: openssl rand -hex 32>
NODE_ENV=production

# ── Required for production (enables real OAuth; disables sandbox mode) ───────
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
GOOGLE_DRIVE_CLIENT_ID=<same as GOOGLE_CLIENT_ID>
GOOGLE_DRIVE_CLIENT_SECRET=<same as GOOGLE_CLIENT_SECRET>

# ── Your deployed server URL (no trailing slash) ──────────────────────────────
APP_URL=https://your-app.railway.app

# ── Shared secret — must match SECURITY_TOKEN Script Property in Code.gs ──────
APP_SCRIPT_TOKEN=<generate: openssl rand -hex 32>

# ── Your Apps Script /exec URL (paste after completing Part 3) ────────────────
GAS_WEBAPP_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec

# ── Google Drive root folder ID (from the URL of your Shared Drive root folder)
ROOT_FOLDER_ID=your_root_folder_id_here

# ── Default director email — used only for the initial db.json seed ───────────
DEFAULT_DIRECTOR_EMAIL=director@yourdomain.org

# ── Gemini AI — optional, for citation suggestions ────────────────────────────
GEMINI_API_KEY=your-gemini-api-key
```

> **Security rule:** Never commit `.env` to git. Add it to `.gitignore`.

---

## Part 2 — Deploy the Express server

### 2.1 Google Cloud OAuth credentials

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create or select a project
3. **APIs & Services → Library** — enable:
   - Google Drive API
   - Google Docs API
   - Gmail API (for email attachment import)
4. **APIs & Services → OAuth Consent Screen**:
   - User type: **Internal** (if Google Workspace org) or **External**
   - Add scopes: `drive.file`, `drive.metadata.readonly`, `userinfo.email`, `userinfo.profile`
5. **APIs & Services → Credentials → Create Credentials → OAuth Client ID**:
   - Application type: **Web application**
   - Authorized redirect URIs: `https://your-app.railway.app/auth/staff-callback`
   - Save the **Client ID** and **Client Secret** → add to `.env`

### 2.2 Deploy to Railway (recommended)

```bash
npm install -g @railway/cli
railway login
railway init          # in the project root
railway up            # first deploy
```

Then in the Railway dashboard → your project → **Variables** → add every variable from your `.env` file.

### 2.3 Deploy to Render

1. Push the project to a GitHub repository
2. Go to [render.com](https://render.com) → New → Web Service → connect your repo
3. Set:
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
4. Under **Environment** → add all variables from `.env`

### 2.4 Deploy to a Linux VPS

```bash
# On the server:
git clone your-repo
cd el-barrio-angels
npm install
npm run build

# Create /etc/systemd/system/el-barrio.service
# Or use PM2:
npm install -g pm2
pm2 start "npm start" --name el-barrio
pm2 startup && pm2 save
```

Use nginx as a reverse proxy with Let's Encrypt SSL (`certbot --nginx`).

### 2.5 Verify

Visit `https://your-app.com/api/health` — should return `{"status":"ok"}`.

---

## Part 3 — Google Apps Script deployment

### 3.1 Create the Google Sheet (live database)

1. Open your **Shared Drive** — not My Drive
2. **New → Google Sheets** → name it: `El Barrio Angels — Live Database`
3. Note the **Spreadsheet ID** from the URL (the long string between `/d/` and `/edit`)

### 3.2 Open Apps Script

1. With the Sheet open: **Extensions → Apps Script**
2. The Apps Script editor opens in a new tab, bound to your Sheet

### 3.3 Add Code.gs

1. In the editor's left panel, click **Code.gs**
2. **Select all → Delete**
3. Open `Code.gs` from this project and **paste the entire file contents**
4. **Ctrl+S** to save

### 3.4 Add Index.html

1. Click the **+** next to Files → **HTML**
2. Name it **exactly** `Index` (no extension — Apps Script adds `.html`)
3. **Select all → Delete** the default content
4. Open `Index.html` from this project and **paste the entire file contents**
5. **Ctrl+S** to save

### 3.5 Configure Script Properties

> ⚠️ Script Properties are the secure equivalent of `.env` for Apps Script. Never put secrets directly in `Code.gs`.

1. Click the **⚙ gear icon** → **Project Settings**
2. Scroll to **Script Properties** → **Add script property**
3. Add all of these:

| Property key | Value |
|---|---|
| `SERVER_BASE_URL` | `https://your-app.railway.app` (no trailing slash) |
| `SECURITY_TOKEN` | Same random string as `APP_SCRIPT_TOKEN` in your `.env` |
| `NOTIFICATION_EMAIL` | Director's email address |
| `ROOT_FOLDER_ID` | Google Drive folder ID of your Shared Drive root |

4. **Save script properties**

### 3.6 Add required OAuth scopes to `appsscript.json`

In the Apps Script editor: **Project Settings → Show "appsscript.json" manifest file**. Click `appsscript.json` and replace the content with:

```json
{
  "timeZone": "America/New_York",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/userinfo.email"
  ],
  "webapp": {
    "executeAs": "USER_ACCESSING",
    "access": "DOMAIN"
  }
}
```

### 3.7 Deploy as Web App

1. Click **Deploy → New deployment**
2. Click the **gear icon ⚙** → **Web app**
3. Fill in:

| Setting | Value |
|---|---|
| Description | `El Barrio Angels Resources Center v1` |
| Execute as | **Me** (your Google account email) |
| Who has access | **Anyone in [your org]** — or **Anyone** if volunteers use personal Gmail |

4. Click **Deploy**
5. **Authorize access** — approve all requested permissions
6. **Copy the Web App URL** (`https://script.google.com/macros/s/AKfycb.../exec`)

> 🔑 This URL is permanent — bookmarks and shortcuts keep working after redeployments.

### 3.8 Update your server `.env`

Paste the `/exec` URL into `.env`:

```env
GAS_WEBAPP_URL=https://script.google.com/macros/s/YOUR_ID/exec
```

Redeploy the server after this change.

### 3.9 Add to Shared Drive

1. In your Shared Drive root: **New → More → Shortcut**
2. Paste the `/exec` URL as the shortcut target
3. Name it: `El Barrio Angels — Resources Center`

Drive members click the shortcut → the app opens, fully authenticated with their Google account.

---

## Part 4 — First-run configuration

After the server is running and the GAS is deployed:

1. Open the app as the director (your Google account email)
2. Go to **Settings → Staff roster**
3. Add all staff and volunteers with their Google account emails and roles
4. Go to **Settings → Google Drive Integration** → **Connect Shared Drive**
5. Complete the OAuth flow
6. In **Settings → Organization profile**: set your org name, logo URL, and folder IDs
7. Set up **Slack** in Settings → Integrations if you use it (paste the incoming webhook URL)
8. Configure the **NOTIFICATION_EMAIL** Script Property to the director's email

---

## Part 5 — Role reference

Add users in **Settings → Staff roster**. The role controls what they can see and do in the app and which A-Number masking applies.

| Role | Who it is for | A-Number | Can write |
|---|---|---|---|
| Director | Executive director | Full | Yes |
| Manager | Program managers | Full | Yes |
| Administrator | System administrators | Full | Yes |
| Staff Attorney | Staff lawyers | Full | Yes |
| Content Manager | Communications staff | Full | Yes |
| Contributor | General staff | Full | Yes |
| Legal Aid Volunteer | Legal aid volunteers | Full | Yes |
| Social Services Volunteer | MSW interns | Full | Yes |
| English Language Volunteer | ESOL teachers | Full | Yes |
| Interpreter / Translator | Language access volunteers | Full | Yes |
| Operations Volunteer | Admin volunteers | Full | Yes |
| General Volunteer | Drop-in volunteers | Full | Yes |
| Viewer | Read-only access | Masked | No |
| Kiosk / unauthenticated | Lobby tablet | Masked | Intake only |

### Notification routing

| Kiosk service selected | Who gets notified |
|---|---|
| Legal aid | Director, managers, administrators, staff attorneys |
| Social services | Director, managers, administrators, social worker interns |
| English classes | Director, managers, administrators, English language volunteers |

---

## Part 6 — Applying updates

The update system backs up `db.json` before making any change. No data is ever deleted by a migration.

### When a new version of the app is deployed:

1. Deploy the new `server.ts` to your hosting service
2. The server logs how many migrations are pending
3. Log into the app as a director or manager
4. Go to **Settings → App updates**
5. Review the listed updates (title, description, whether it requires a restart)
6. Click **Back up & apply**
7. The system creates a timestamped backup (`backups/db-backup-v[N]-[timestamp].json`)
8. Migrations run in order — if any fails, the backup is auto-restored
9. A success message shows the backup filename

### If something goes wrong:

- Go to **Settings → App updates → Available backups** and click **Restore**
- Or POST to `/api/updates/restore` with `{ "filename": "db-backup-v7-TIMESTAMP.json" }`
- Or manually: `cp backups/db-backup-vN-TIMESTAMP.json db.json` then restart the server

### After updating Code.gs or Index.html:

1. Make changes in the Apps Script editor
2. **Deploy → Manage deployments → pencil ✏ → Version: New version → Deploy**
3. The `/exec` URL stays the same — nothing else to change

---

## Part 7 — Google Drive: Case Summary Documents

Every time a process note, social case note, or task is added or changed through the app, `triggerCaseDocSync()` in `server.ts` posts to the GAS `sync_case_doc` action. This calls `syncNeighborCaseDoc()` in `Code.gs`, which:

1. Finds or creates a Google Doc named `[Neighbor Full Name] — Case Summary (Auto-Updated)` inside the neighbor's Drive folder
2. Clears the document and rewrites it with:
   - Section 1: Demographic and intake information
   - Section 2: Legal details (asylum categories, case status, legal issue)
   - Section 3: All process notes (with author, date, actions, pending items, guidance)
   - Section 4: All social services case notes
   - Section 5: All tasks (pending and completed)
   - Section 6: Related neighbors (if any relationships are on file)
   - Footer: Auto-generated disclaimer
3. Returns the Google Doc URL (stored in the app as `caseSummaryDocId`)

**This means:** if the app is ever unavailable, staff can open the neighbor's Drive folder and read the Case Summary Doc as a complete human-readable record of everything in the case.

**To activate this feature:**
- Set `GAS_WEBAPP_URL` in `.env` to your Apps Script `/exec` URL
- Set `APP_SCRIPT_TOKEN` in `.env` to match `SECURITY_TOKEN` in Script Properties
- Set `ROOT_FOLDER_ID` in Script Properties to your Shared Drive root folder ID

---

## Part 7b — Meeting Agendas Google Doc

Every time a meeting is created, notes are saved, or a to-do list is changed, `triggerAgendaDocSync()` in `server.ts` posts to the GAS `sync_agenda_doc` action. `syncAgendaDoc()` in `Code.gs`:

1. Finds or creates a Google Doc named `El Barrio Angels — Meeting Agendas & Notes` in the folder set by `AGENDA_FOLDER_ID` (env var) or `ROOT_FOLDER_ID`
2. Stores the Doc ID in Script Properties as `AGENDA_DOC_ID` for reuse
3. Rewrites the document with **newest meeting at the top**, in reverse chronological order
4. Each meeting shows: meeting notes first (above the agenda, for easy historical reading), then agenda items, then to-do lists with assignees and completion status

**To activate:**
- Set `AGENDA_FOLDER_ID` in `.env` (or omit to use the root Drive folder)
- Ensure `GAS_WEBAPP_URL` and `APP_SCRIPT_TOKEN` are set

**Importing historical meeting records:**
Directors and managers can go to **Team & calendar → Meetings & Agendas → Import history**.
Upload or paste:
- Plain text with date headers (`## 2026-05-08` or `Meeting: May 8, 2026`)
  - Lines matching a neighbor name, A-Number, or prefixed with `Neighbor: / File: / Case: / Re:` become agenda items
  - Indented or bullet-pointed lines directly below a neighbor reference become sub-entries of that agenda item
  - All other lines become meeting notes
- JSON array of meeting objects
Duplicate meetings (same date + title) are skipped.

**Creating a new agenda file (director only):**
The director can go to **Team & calendar → Meetings & Agendas → New agenda file**.
This creates a brand-new Google Doc for future meetings. The old doc is archived in Drive — nothing is deleted.
A reason can be recorded (e.g. "New fiscal year", "New program period"). The reason appears in the new doc's header and the audit log.

**Who can assign to-do items:**
- The assigned notes taker(s) for that specific meeting (any taker in the list)
- Directors, managers, administrators, and content-managers

**Multiple notes takers per meeting:**
When creating or editing a meeting, use the "Add a notes taker" dropdown to add as many people
as needed. The first taker is marked "primary". All listed takers can create to-do lists and
assign items. Legacy meetings with a single taker continue to work without any changes needed.

**Template and instruction links on to-do items:**
When creating a to-do item, a "Link template" dropdown shows all available templates sorted by
how often they have been used in previous meeting to-dos and case tasks. Templates already in
active use are marked with ★. Selecting a template auto-fills the instruction URL field with
that template's guidance text. Both the template name and instruction link are written to the
Meeting Agendas Google Doc.

**Creating a new agenda file — managers and directors:**
Both directors and managers can go to **Meetings & Agendas → New agenda file** to start a fresh
Google Doc for a new period. The previous doc is archived in Drive and never deleted.

---

## Part 8 — Legacy Drive import

If you had neighbor folders in your Shared Drive before this app existed:

1. Set `ROOT_FOLDER_ID` in Apps Script Script Properties
2. In the app: **Settings → Drive folders → Scan for legacy folders**
   (Or POST to `/api/drive/scan-legacy` with manager auth)
3. A "Legacy Drive Import" Sheet tab is created listing all found folders
4. Review the sheet and manually link folder IDs to new case records in the app

---

## Part 9 — Troubleshooting

| Problem | Solution |
|---|---|
| App shows "Unauthorized" on all requests | Check `SECURITY_TOKEN` in Script Properties matches `APP_SCRIPT_TOKEN` in `.env`. Check `SERVER_BASE_URL` has no trailing slash. |
| Iframe shows blank page | Check `SERVER_BASE_URL` in Script Properties. Check the server is running (`/api/health`). |
| "Cannot be embedded" / CSP error | The Express server must have `Content-Security-Policy: frame-ancestors 'self' https://script.google.com ...`. This is in `server.ts` — confirm the deployment includes the latest `server.ts`. |
| Users get wrong role | Check their Google account email matches exactly what is in **Settings → Staff roster** (case-insensitive, but no extra spaces). |
| Case Summary Doc not updating | Check `GAS_WEBAPP_URL` and `APP_SCRIPT_TOKEN` in `.env`. Check the GAS is deployed and authorized. Check `ROOT_FOLDER_ID` in Script Properties. |
| Grant report shows 0 for all metrics | Set a `startDate` earlier than the oldest intake in the database. Check the date column format in "Legal Intakes" Sheet. |
| Attendance CSV import fails | Expected format: `Name, A-Number (optional), Phone (optional), Notes (optional)` — one row per person, first row is header. |
| Kiosk language wrong | Language is selected on the first kiosk screen. If the wrong strings show, check that the language code is in `queueDictionary` in `Dashboard.tsx`. |
| Migration failed / data missing | Go to **Settings → App updates → restore** and select the most recent backup. All backups are in the `backups/` directory. |
| Email notifications not arriving | Check `NOTIFICATION_EMAIL` Script Property. Verify Gmail API scope is authorized in the GAS deployment. |
| Slack not posting | Check `db.slack.webhookUrl` is set and `db.slack.enabled` is `true` in **Settings → Integrations**. Test with the "Send test message" button. |
| `db.json` corrupt on startup | The server resets it to `INITIAL_DB` automatically and logs `[readDb] db.json is corrupt`. Restore the most recent backup from `backups/`. |

---

## Part 10 — Security checklist before going live

- [ ] `SESSION_SECRET` is a random 32+ character string (not the example value)
- [ ] `APP_SCRIPT_TOKEN` is a random 32+ character string (not the example value)
- [ ] `SECURITY_TOKEN` in Script Properties matches `APP_SCRIPT_TOKEN` in `.env`
- [ ] `GOOGLE_CLIENT_ID` is set (switches off sandbox mode, enforces real OAuth)
- [ ] `.env` is in `.gitignore` and has never been committed to git
- [ ] `db.json` is in `.gitignore` (it contains real neighbor data in production)
- [ ] `backups/` directory is in `.gitignore` (backups contain full db snapshots)
- [ ] Staff roster is populated with real emails and correct roles
- [ ] Director and manager roles are assigned to the right people
- [ ] Kiosk mode tested on a physical tablet in the lobby
- [ ] Notifications tested — email and Slack arrive for each service category
- [ ] Test drive: log in as Viewer and confirm A-Numbers are masked
- [ ] Test drive: log in as a volunteer and confirm write access works
- [ ] Confirm Google Doc auto-sync creates a doc in a test neighbor's folder
- [ ] Confirm grant report generates correct numbers for a test date range
