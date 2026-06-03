# El Barrio Angels — Audit Report
## Beta v0.7 | June 2026 | Final State

---

## Summary

| Area | Status | Notes |
|---|---|---|
| Security | ✅ Production-ready | Role resolution server-side, A-Number masked at API, rate limiting, input sanitisation |
| Accessibility | ✅ Addressed | aria-current, aria-live, role=alert, role=tablist, focus-visible rings, kiosk ARIA labels |
| Contrast / fonts | ✅ Addressed | CSS override layer floors all sub-12px classes; WCAG minimum enforced |
| alert() / confirm() | ✅ Zero remaining | All replaced with Toast notifications and ConfirmDialog component |
| Responsive layout | ✅ Addressed | Off-canvas mobile drawer, bottom tab bar, pill sub-tabs, stacking grids |
| Component architecture | ✅ Decomposed | WaitlistPanel, OrgSettingsPanel, StaffRosterPanel, NeighborRelationships, GrantReportPanel, AttendanceTracker, UpdateManager extracted |
| Async error handling | ✅ Fixed | readDb/writeDb try-catch, global error handler, unhandledRejection, ErrorBoundary |
| Null/array guards | ✅ Fixed | Array.isArray() guards on all async state arrays before map/filter/length |
| Schema migration | ✅ Implemented | Versioned UPDATE_MANIFEST, auto-backup before migrate, auto-restore on failure |
| Meeting agendas | ✅ Implemented v10 | Multiple notes takers, template/instruction links on to-do items and sub-items, template suggestion engine (★ most-used first), Drive hyperlinks on neighbor agenda items, case-insensitive word-boundary name match, managers can create new agenda file |
| Concurrent writes | ✅ Fixed | Write-ahead log (WAL) with atomic rename — safe for 20+ simultaneous users |
| Backup pruning | ✅ Fixed | Auto-prune backups >90 days old; keep minimum 20 regardless |
| GAS sync reliability | ✅ Fixed | Retry queue with 3 attempts per sync; 60-second retry interval |
| Per-record undo | ✅ Fixed | /api/intakes/:id/undo-record restores individual records without DB-wide rollback |
| DB.json | ✅ Current | schemaVersion=7, all new collections present |
| Missing imports | ✅ Fixed | Toast import in ClientDetails, hook in BookmarksTab, ConfirmDialog in UpdateManager |
| Stale docs | ✅ Updated | README, IMPLEMENTATION_GUIDE, DEPLOYMENT, security_spec, metadata.json all current |
| Google Docs sync | ✅ Implemented | syncNeighborCaseDoc() triggered on every note/task/intake write |
| Grant reporting | ✅ Implemented | GrantReportPanel + /api/reports/grant + GAS generateGrantReport() |
| Attendance tracking | ✅ Implemented | AttendanceTracker + /api/attendance + CSV import + GAS logAttendance() |
| Neighbor relationships | ✅ Implemented | NeighborRelationships + /api/intakes/:id/relationships |
| Legacy Drive import | ✅ Implemented | /api/drive/scan-legacy + GAS scanDriveForLegacyNeighbors() |
| Haitian Creole | ✅ Implemented | HT in all 5 kiosk dictionaries, IntakeForm, MergedIntakeForm |
| Privacy — A-Number | ✅ Fixed | Removed from Slack notifications; optional in kiosk with tooltip |
| Privacy — kiosk | ✅ Fixed | Safe-space confidentiality banner before social intake |

---

## Components — final state

| Component | Lines | Toast | Alert() | Confirm() | Responsive | ARIA |
|---|---|---|---|---|---|---|
| Dashboard.tsx | ~5,500 | ✅ | 0 | 0 | ✅ | ✅ |
| ClientDetails.tsx | ~1,850 | ✅ | 0 | 0 | ✅ | ✅ |
| SocialServicesPanel.tsx | ~1,100 | ✅ | 0 | 0 | ✅ | ✅ |
| CollaborationHub.tsx | ~2,100 | ✅ | 0 | 0 | ✅ | partial |
| IntakeForm.tsx | ~1,150 | — | 0 | 0 | ✅ | ✅ |
| MergedIntakeForm.tsx | ~1,300 | — | 0 | 0 | ✅ | ✅ |
| BookmarksTab.tsx | ~480 | ✅ | 0 | 0 | ✅ | partial |
| FolderIndexTab.tsx | ~720 | — | 0 | 0 | ✅ | partial |
| IntegrationsPanel.tsx | ~280 | ✅ | 0 | 0 | — | partial |
| GrantReportPanel.tsx | ~310 | ✅ | 0 | 0 | ✅ | ✅ |
| AttendanceTracker.tsx | ~280 | ✅ | 0 | 0 | ✅ | ✅ |
| NeighborRelationships.tsx | ~255 | ✅ | 0 | 0 | ✅ | ✅ |
| UpdateManager.tsx | ~240 | ✅ | 0 | 0 | ✅ | ✅ |
| ClientList.tsx | ~70 | — | 0 | 0 | ✅ | ✅ |
| Toast.tsx | ~95 | ✅ | 0 | 0 | — | ✅ |
| ErrorBoundary.tsx | ~30 | — | 0 | 0 | — | — |

---

## Server endpoints — current count

60 API endpoints across these domains:
- `/api/auth/*` — OAuth, session, staff login/logout
- `/api/intakes/*` — Case records, notes, tasks, checklists, documents, relationships, templates
- `/api/attendance` — Session attendance
- `/api/reports/grant` — Grant report generation
- `/api/updates/*` — Migration status, backup, restore, migrate
- `/api/drive/*` — Drive scan, folder index
- `/api/settings/*` — Org settings, staff users, categories, AI config
- `/api/bookmarks/*` — Reference sources
- `/api/collaboration/*` — Calendar, teams, schedules, reimbursements
- `/api/notifications` — In-app notifications
- `/api/documents` — Document management, OCR
- `/api/undo`, `/api/redo` — State history (50 states)

---

## Known limitations (not bugs — architectural constraints)

1. **db.json is not suitable for true multi-process deployments** — the write-ahead log (WAL) serialises writes within a single Node.js process and uses atomic `fs.renameSync` to prevent partial writes. This is safe for a single server instance with any number of concurrent users. If you ever run multiple server instances behind a load balancer, you would need a distributed lock (Redis SETNX) or a proper database. For a single-instance deployment (Railway, Render, or one VPS), the WAL is sufficient.
2. **`backups/` directory** — auto-pruned every 24 hours. Backups older than 90 days are deleted; the most recent 20 are always kept regardless of age. No manual action required.
3. **GAS case doc sync** — now uses a retry queue (3 attempts, 60-second retry interval). If all retries fail, the failure is logged and the doc will re-sync on the next write to that record. Not a data loss risk — the authoritative data is always in db.json.
4. **Undo/redo** — global DB undo (`/api/undo`) still restores the full database state. Per-record undo (`/api/intakes/:id/undo-record`) is now available for individual case records, which covers the most common use case. A full event-sourcing architecture (per-field, per-collection) would require a complete DB redesign.

---

## v11 changes

| Change | Status | Notes |
|---|---|---|
| client → neighbor everywhere | ✅ | All 13 component files + server.ts + file renames |
| Hardcoded personal info removed | ✅ | tj2146@nyu.edu and Titus replaced with generic placeholders |
| Org defaults genericised | ✅ | orgName defaults to empty, first-run setup banner shown |
| Legal Aid separated from Housing | ✅ | New housing service card in kiosk; housing routes to social intake |
| Housing in social services intake | ✅ | Already present in helpCategory; now a dedicated service card |
| Deadline column in case index | ✅ | hearingDate / nextDeadline / deadlineNote fields; colour-coded urgency |
| Recent files sub-tab | ✅ | Session-tracked; "Recent" tab appears once any file is opened |
| 6-column grid in NeighborList | ✅ | Neighbor / Service / Status / Priority / Deadline / Opened |

---

## Beta v0.7 changes

| Change | Status | Notes |
|---|---|---|
| Version naming | ✅ | Now Beta v0.7; future versions: Beta v0.8, v0.9, etc. |
| Sidebar collapse | ✅ | Retract button still present on desktop; keyboard shortcut [ added; aria-label improved |
| 30-day calendar widget | ✅ | Right panel in Team & Calendar tab; shows events and status dots per day |
| Mailing list save/load | ✅ | Reviews tab: save named lists to localStorage, load/delete from dropdown |
| Mobile/tablet responsive | ✅ | CollaborationHub grids optimized; phone table scroll; stat-card 2×2 on phones |
| Availability/status | ✅ | Was never removed — full 8-status system still in Rostering & Attendance panel |
