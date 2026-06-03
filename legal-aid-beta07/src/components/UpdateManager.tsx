/**
 * UpdateManager — Safe in-place updates for El Barrio Angels
 *
 * Architecture:
 *   - The app tracks a schemaVersion in db.json
 *   - Each update ships a version bump + migration function that runs once
 *   - Neighbor-side component shows available updates and progress
 *   - Server runs all pending migrations at startup (auto) and on demand (manual)
 *   - A backup of db.json is written before every migration
 *   - Google Drive folder structure is preserved; only the app database changes
 *   - All existing case data, notes, tasks, documents, and relationships survive
 */
import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, AlertCircle, Shield, Download, Upload, ArrowRight, Clock, Zap, Database } from 'lucide-react';
import { useToast, ConfirmDialog } from './Toast';

interface UpdateStatus {
  currentVersion: number;
  latestVersion: number;
  pending: UpdateSpec[];
  applied: UpdateSpec[];
  lastChecked: string;
  lastBackup?: string;
}

interface UpdateSpec {
  version: number;
  title: string;
  description: string;
  breaking: boolean;
  requiresRestart: boolean;
  appliedAt?: string;
}

interface MigrationResult {
  success: boolean;
  version: number;
  backupPath?: string;
  error?: string;
}

interface Props { userRole: string; }

export function UpdateManager({ userRole }: Props) {
  const { success, error: toastError, info } = useToast();
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<MigrationResult[]>([]);
  const [showBackupWarning, setShowBackupWarning] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState<string | null>(null);

  const isDirector = ['director', 'manager', 'administrator'].includes(userRole);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/updates/status');
      if (res.ok) setStatus(await res.json());
      else toastError('Could not reach update service.');
    } catch { toastError('Network error checking updates.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStatus(); }, []);

  const handleBackupAndUpdate = async () => {
    if (!status?.pending.length) { info('No updates pending.'); return; }
    setShowBackupWarning(false);
    setRunning(true);
    setResults([]);
    try {
      // Step 1: backup
      const backupRes = await fetch('/api/updates/backup', { method: 'POST' });
      if (!backupRes.ok) { toastError('Backup failed — update cancelled for safety.'); setRunning(false); return; }
      const backup = await backupRes.json();
      info(`Backup created: ${backup.filename}`);

      // Step 2: run migrations
      const migrateRes = await fetch('/api/updates/migrate', { method: 'POST' });
      if (!migrateRes.ok) { toastError('Migration failed. Your backup is intact.'); setRunning(false); return; }
      const result = await migrateRes.json();
      setResults(result.results || []);

      const failed = (result.results || []).filter((r: MigrationResult) => !r.success);
      if (failed.length > 0) {
        toastError(`${failed.length} migration(s) failed. Rolled back to backup automatically.`);
      } else {
        success(`Update complete. ${result.results.length} migration(s) applied. No data was lost.`);
      }
      fetchStatus();
    } catch { toastError('Update process encountered an unexpected error. Check logs.'); }
    finally { setRunning(false); }
  };

  const handleRestoreBackup = async (filename: string) => {
    setConfirmRestore(filename);
  };

  const doRestore = async (filename: string) => {
    setConfirmRestore(null);
    try {
      const res = await fetch('/api/updates/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename }) });
      if (res.ok) { success('Backup restored successfully. Reload the page.'); fetchStatus(); }
      else toastError('Restore failed.');
    } catch { toastError('Network error.'); }
  };

  const hasPending = (status?.pending.length ?? 0) > 0;

  return (
    <>
    <ConfirmDialog
      open={confirmRestore !== null}
      title="Restore backup"
      message={`Restore backup "${confirmRestore}"? All current data will be replaced with this backup. This cannot be undone.`}
      confirmLabel="Restore backup"
      destructive
      onConfirm={() => confirmRestore && doRestore(confirmRestore)}
      onCancel={() => setConfirmRestore(null)}
    />
    <section aria-label="App updates" className="p-4 sm:p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="section-title">App updates</h2>
          <p className="text-xs text-[var(--ink-faint)] mt-1">
            Updates are applied safely — a full backup is created before any change.
            All case data, notes, tasks, and files are preserved.
          </p>
        </div>
        <button onClick={fetchStatus} disabled={loading} className="btn btn-secondary btn-sm" aria-label="Check for updates">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          {loading ? 'Checking…' : 'Check now'}
        </button>
      </div>

      {/* Current version card */}
      {status && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card card-sm text-center">
            <Database size={20} className="mx-auto mb-1 text-[var(--brand)]" />
            <div className="text-xl font-bold font-serif text-[var(--ink)]">v{status.currentVersion}</div>
            <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-wider">Installed</div>
          </div>
          <div className="card card-sm text-center">
            <Zap size={20} className="mx-auto mb-1 text-[var(--success)]" />
            <div className="text-xl font-bold font-serif text-[var(--ink)]">v{status.latestVersion}</div>
            <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-wider">Latest available</div>
          </div>
          <div className={`card card-sm text-center ${hasPending ? 'border-[var(--warning)] bg-[var(--warning-bg)]' : 'border-[var(--success)] bg-[var(--success-bg)]'}`}>
            {hasPending
              ? <AlertCircle size={20} className="mx-auto mb-1 text-[var(--warning)]" />
              : <CheckCircle size={20} className="mx-auto mb-1 text-[var(--success)]" />}
            <div className="text-xl font-bold font-serif text-[var(--ink)]">{status.pending.length}</div>
            <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-wider">
              {hasPending ? 'Updates pending' : 'Up to date'}
            </div>
          </div>
        </div>
      )}

      {/* Safety info */}
      <div className="card card-sm bg-[var(--info-bg)] border-[var(--info)] flex gap-3">
        <Shield size={18} className="text-[var(--info)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-[var(--info)] space-y-1">
          <p className="font-bold">How updates work</p>
          <ul className="list-disc pl-4 space-y-0.5 text-xs">
            <li>A timestamped backup of <code>db.json</code> is created before anything changes</li>
            <li>Migrations add new fields and collections — they never delete existing data</li>
            <li>If any migration fails, the backup is restored automatically</li>
            <li>Google Drive folders and files are untouched by migrations</li>
            <li>The app continues running during updates; no downtime for staff</li>
          </ul>
        </div>
      </div>

      {/* Pending updates */}
      {status && status.pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="section-label">Pending updates ({status.pending.length})</h3>
          {status.pending.map(upd => (
            <div key={upd.version} className="card card-sm flex gap-4">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center font-bold text-sm shrink-0">
                v{upd.version}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-[var(--ink)]">{upd.title}</span>
                  {upd.breaking && <span className="badge badge-warning">schema change</span>}
                  {upd.requiresRestart && <span className="badge badge-neutral">needs restart</span>}
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">{upd.description}</p>
              </div>
            </div>
          ))}

          {isDirector && !showBackupWarning && (
            <button
              onClick={() => setShowBackupWarning(true)}
              disabled={running}
              className="btn btn-primary w-full sm:w-auto"
            >
              <Download size={13} aria-hidden="true" />
              Back up & apply {status.pending.length} update{status.pending.length > 1 ? 's' : ''}
            </button>
          )}

          {isDirector && showBackupWarning && (
            <div className="card border-[var(--warning)] bg-[var(--warning-bg)] space-y-3 animate-fade-in">
              <p className="font-bold text-sm text-[var(--warning)]">Confirm update</p>
              <p className="text-xs text-[var(--warning)]">
                A backup will be created at <code>backups/db-backup-[timestamp].json</code> before any changes.
                Updates add new functionality and data fields — no existing case data is removed.
              </p>
              <div className="flex gap-3">
                <button onClick={handleBackupAndUpdate} disabled={running} className="btn btn-primary btn-sm" aria-busy={running}>
                  <ArrowRight size={13} aria-hidden="true" />
                  {running ? 'Updating…' : 'Yes, back up and update'}
                </button>
                <button onClick={() => setShowBackupWarning(false)} className="btn btn-secondary btn-sm">Cancel</button>
              </div>
            </div>
          )}

          {!isDirector && (
            <p className="text-xs text-[var(--ink-faint)] italic">Director or manager access required to apply updates.</p>
          )}
        </div>
      )}

      {/* Migration results */}
      {results.length > 0 && (
        <div className="space-y-2">
          <h3 className="section-label">Update results</h3>
          {results.map(r => (
            <div key={r.version} className={`card card-sm flex items-center gap-3 ${r.success ? 'border-[var(--success)]' : 'border-[var(--danger)]'}`}>
              {r.success
                ? <CheckCircle size={16} className="text-[var(--success)] shrink-0" />
                : <AlertCircle size={16} className="text-[var(--danger)] shrink-0" />}
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sm">v{r.version}</span>
                <span className="text-xs text-[var(--ink-faint)] ml-2">{r.success ? 'Applied' : `Failed: ${r.error}`}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Applied history */}
      {status && status.applied.length > 0 && (
        <div className="space-y-2">
          <h3 className="section-label">Installed updates</h3>
          {status.applied.map(upd => (
            <div key={upd.version} className="card card-sm flex items-center gap-3 opacity-70">
              <CheckCircle size={14} className="text-[var(--success)] shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sm text-[var(--ink)]">v{upd.version} — {upd.title}</span>
                {upd.appliedAt && (
                  <span className="text-xs text-[var(--ink-faint)] ml-2">
                    {new Date(upd.appliedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
