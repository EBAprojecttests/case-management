# El Barrio Angels — Legal Aid & Social Services Case Management System

A full-stack case management application built for immigration legal aid and social services work at **El Barrio Angels / Church of St. Edward the Martyr**, East Harlem, New York City.

The app runs as an Express + React application deployed on any Node.js host and launched from a **Google Shared Drive** via a Google Apps Script Web App. It provides a multilingual kiosk for neighbor check-in, a full case management portal for staff and volunteers, social services case notes, grant reporting, and attendance tracking — all integrated with Google Drive, Google Docs, and Google Sheets.

---

## Repository structure

```
el-barrio-angels/
│
├── server.ts                   ← Express server (all API endpoints, auth, migrations)
├── db.json                     ← Local JSON database (auto-migrated, auto-backed-up)
├── Code.gs                     ← Google Apps Script — serves the app, writes to Sheets/Docs
├── Index.html                  ← Apps Script HTML template (iframe wrapper)
├── .env.example                ← All required environment variables with explanations
├── package.json                ← Node dependencies and scripts
├── vite.config.ts              ← Vite bundler config
├── tsconfig.json               ← TypeScript config
│
├── src/
│   ├── main.tsx                ← React entry point (wraps app in ErrorBoundary + ToastProvider)
│   ├── App.tsx                 ← Root component (mounts Dashboard)
│   ├── index.css               ← Design system (CSS variables, component classes, responsive)
│   │
│   └── components/
│       ├── Dashboard.tsx           ← Main shell: sidebar, header, tab routing, kiosk
│       ├── ClientList.tsx          ← Neighbor case list with search and filter
│       ├── ClientDetails.tsx       ← Case record: documents, notes, tasks, relationships
│       ├── IntakeForm.tsx          ← Legal aid intake (multi-step, 5 languages)
│       ├── MergedIntakeForm.tsx    ← Combined legal + social services intake
│       ├── SocialServicesPanel.tsx ← Social work case notes and client management
│       ├── NeighborRelationships.tsx ← Link related neighbors (family, co-applicants)
│       ├── GrantReportPanel.tsx    ← Grant application reports (director/manager)
│       ├── AttendanceTracker.tsx   ← Session attendance for classes and clinics
│       ├── UpdateManager.tsx       ← Safe in-place app updates with backup/restore
│       ├── CollaborationHub.tsx    ← Team calendar, schedules, reimbursements
│       ├── BookmarksTab.tsx        ← Reference sources and citation management
│       ├── FolderIndexTab.tsx      ← Google Drive folder index and review queue
│       ├── AuditLog.tsx            ← Security and action audit log
│       ├── DocumentViewer.tsx      ← Document preview and OCR
│       ├── EmailSyncModal.tsx      ← Import attachments from Gmail
│       ├── IntegrationsPanel.tsx   ← Slack, Drive, and external integrations
│       ├── Toast.tsx               ← Toast notification system + ConfirmDialog
│       └── ErrorBoundary.tsx       ← React error boundary (prevents blank crashes)
│
├── backups/                    ← Auto-created; timestamped db.json backups (git-ignored)
│
├── DEPLOYMENT.md               ← Step-by-step deployment guide
├── IMPLEMENTATION_GUIDE.md     ← Developer reference: file map, where to make changes
├── CHANGELOG.md                ← Version history (create this as you deploy updates)
└── security_spec.md            ← Security model documentation
```

---

## Quick start (local development)

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment variable template and fill in your values
cp .env.example .env
# Edit .env — at minimum set SESSION_SECRET and NODE_ENV=development

# 3. Start the development server (frontend + backend together)
npm run dev

# App runs at http://localhost:3000
# In sandbox/development mode (no GOOGLE_CLIENT_ID set), login is simulated
# and the role selector in the sidebar lets you test any role
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Tailwind CSS v4 |
| Backend | Node.js, Express, TypeScript (tsx) |
| Database | `db.json` (JSON file, auto-migrated) |
| Build tool | Vite |
| Google integration | googleapis, Google Apps Script |
| AI features | Google Gemini API (`@google/genai`) |
| Icons | lucide-react |
| PDF processing | pdf-lib |
| Date handling | date-fns |

---

## Key features

| Feature | Where |
|---|---|
| Multilingual kiosk (EN/SP/FR/HT/AR) | `Dashboard.tsx` → kiosk subtabs |
| Legal aid intake (5 languages, multi-step) | `IntakeForm.tsx` |
| Social services intake | `Dashboard.tsx` → social_intake subtab |
| Merged legal + social intake | `MergedIntakeForm.tsx` |
| Case notes and process notes | `ClientDetails.tsx`, `SocialServicesPanel.tsx` |
| Neighbor relationships | `NeighborRelationships.tsx` |
| Grant reports (CSV + Google Sheets) | `GrantReportPanel.tsx` |
| Attendance tracking (CSV import) | `AttendanceTracker.tsx` |
| Auto Case Summary Google Doc | `Code.gs` → `syncNeighborCaseDoc()` |
| Legacy Drive import scan | `Code.gs` → `scanDriveForLegacyNeighbors()` |
| Safe versioned updates | `UpdateManager.tsx` + `server.ts` |
| Role-based access (14 roles) | `server.ts` → `resolveUserRole()` |
| A-Number masked by role at API level | `server.ts` → `maskANumber()` |
| Undo/redo (50-state history) | `server.ts` → `/api/undo`, `/api/redo` |
| Slack notifications | `server.ts` → `postSlackNotification()` |
| Email attachment import | `EmailSyncModal.tsx` |

---

## Environment variables

See `.env.example` for all variables with inline documentation. The minimum required set:

```
SESSION_SECRET         — random 32+ char string (generate: openssl rand -hex 32)
NODE_ENV               — "development" or "production"
```

In production, also set:
```
GOOGLE_CLIENT_ID       — enables real OAuth (disables sandbox mode)
GOOGLE_CLIENT_SECRET
APP_URL                — your deployed domain
APP_SCRIPT_TOKEN       — shared secret for Apps Script communication
GAS_WEBAPP_URL         — your Apps Script /exec URL
DEFAULT_DIRECTOR_EMAIL — fallback director email for initial DB seed
```

Full deployment instructions: see `DEPLOYMENT.md`

---

## Scripts

```bash
npm run dev      # Start Vite dev server + Express server (concurrent)
npm run build    # Compile TypeScript and bundle React for production
npm start        # Start production server (requires npm run build first)
npm run lint     # Run TypeScript type checking
npm run clean    # Delete dist/ and node_modules/
```

---

## Database

The app stores all data in `db.json` at the project root. It is:

- **Auto-created** on first run from `INITIAL_DB` in `server.ts`
- **Auto-migrated** every startup — new schema fields are added, nothing is deleted
- **Auto-backed-up** before every migration to `backups/db-backup-v[N]-[timestamp].json`
- **Not committed to git** — add `db.json` to `.gitignore` in production

The current schema version is **7**. To add fields or collections, add a migration entry to `UPDATE_MANIFEST` in `server.ts` — see `IMPLEMENTATION_GUIDE.md` for the full pattern.

---

## Security model

- Roles are **always resolved server-side** from the `staffUsers` roster
- The `x-user-role` header from the client is ignored in production (when `GOOGLE_CLIENT_ID` is set)
- A-Numbers are **masked at the API layer** for viewer/kiosk roles — the unmasked value never leaves the server for unauthorised callers
- Sensitive data (phone numbers, A-Numbers) are **stripped from Slack notifications**
- All auth endpoints are **rate-limited** (20 requests/minute/IP)
- Input is **sanitised and length-capped** on every write endpoint
- Sessions use **cryptographically random tokens** (`crypto.randomBytes(32)`)

Full security documentation: see `security_spec.md`
