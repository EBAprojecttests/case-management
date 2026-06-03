/**
 * MeetingAgendaPanel
 *
 * Full meeting lifecycle management:
 *  - Create meetings with agenda items
 *  - Add post-meeting notes (notes-taker only, or any authorised staff)
 *  - Generate to-do lists from notes; assign each item/sub-item to staff
 *  - Google Doc auto-syncs on every save: newest agenda at top, reverse-chron below
 *  - Director / manager can import a historical file (plain text or JSON) to
 *    populate all previous agendas in one step
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar, Plus, Trash2, ChevronDown, ChevronUp, CheckSquare, Square,
  Upload, FileText, User, Send, Pencil, Save, RefreshCw, X, ListChecks,
  ClipboardList, ArrowUpDown, ExternalLink
} from 'lucide-react';
import { useToast, ConfirmDialog } from './Toast';

// ── Types ─────────────────────────────────────────────────────────────────────
interface AgendaItem { id: string; text: string; order: number; intakeId?: string; driveFolderId?: string; subEntries?: string[]; }
interface TemplateSuggestion { id: string; name: string; category: string; instructionFolderLink: string; googleDriveFileLink: string; usageCount: number; }

interface TodoSubItem { id: string; text: string; assignedTo: string; assignedToName: string; completed: boolean; templateId?: string; templateName?: string; instructionFileLink?: string; }
interface TodoItem {
  id: string; text: string; assignedTo: string; assignedToName: string;
  assignedBy: string; completed: boolean; dueDate: string; subItems: TodoSubItem[];
  templateId?: string; templateName?: string; instructionFileLink?: string;
}
interface TodoList { id: string; title: string; createdAt: string; createdBy: string; items: TodoItem[]; }

interface Meeting {
  id: string; title: string; date: string;
  agendaItems: AgendaItem[]; meetingNotes: string;
  todoLists: TodoList[];
  notesTakerEmail: string; notesTakerName: string;         // legacy single-taker
  notesTakers: { email: string; name: string }[];           // multi-taker (v10+)
  status: 'upcoming' | 'in-progress' | 'completed';
  createdAt: string; updatedAt: string;
  importedFrom?: string;
  lastEmailBlastAt?: string;
}

interface StaffUser { email: string; name: string; role: string; }

interface Props {
  userRole: string;
  userEmail: string;
  staffUsers: StaffUser[];
  onTriggerBlast?: (meetingId: string, content: string) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_BADGE: Record<string, string> = {
  upcoming:    'badge badge-info',
  'in-progress':'badge badge-warning',
  completed:   'badge badge-success',
};

// ── Component ─────────────────────────────────────────────────────────────────
export function MeetingAgendaPanel({ userRole, userEmail, staffUsers, onTriggerBlast }: Props) {
  const { success, error: toastError, info } = useToast();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [editNotesText, setEditNotesText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // New meeting form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newNotesTakers, setNewNotesTakers] = useState<{ email: string; name: string }[]>([]);
  const [newAgendaItems, setNewAgendaItems] = useState<string[]>(['']);

  // To-do form per meeting
  const [showTodoForm, setShowTodoForm] = useState<string | null>(null);
  const [todoTitle, setTodoTitle] = useState('');
  const [todoItems, setTodoItems] = useState<{
    text: string; assignedTo: string; assignedToName: string; dueDate: string;
    templateId: string; templateName: string; instructionFileLink: string;
    subItems: { text: string; assignedTo: string; assignedToName: string; templateId: string; templateName: string; instructionFileLink: string }[];
  }[]>([
    { text: '', assignedTo: '', assignedToName: '', dueDate: '', templateId: '', templateName: '', instructionFileLink: '', subItems: [] }
  ]);

  // Template suggestions (fetched once on mount)
  const [templateSuggestions, setTemplateSuggestions] = useState<TemplateSuggestion[]>([]);

  // Import form
  const [showImport, setShowImport] = useState(false);
  const [importContent, setImportContent] = useState('');
  const [importFilename, setImportFilename] = useState('');
  const [importing, setImporting] = useState(false);

  // New agenda file (director only)
  const [showNewFileForm, setShowNewFileForm] = useState(false);
  const [newFileReason, setNewFileReason] = useState('');
  const [creatingNewFile, setCreatingNewFile] = useState(false);
  const [newFileUrl, setNewFileUrl] = useState<string | null>(null);

  // Who can manage meetings (create, delete, import)
  const isManager = ['director', 'manager', 'administrator'].includes(userRole);
  // Who can create to-do lists and assign items:
  //   - The assigned notes taker for this meeting
  //   - Directors, managers, administrators, content-managers
  const canAssignForMeeting = (meeting: Meeting): boolean => {
    if (isManager || userRole === 'content-manager') return true;
    if (meeting.notesTakerEmail === userEmail) return true;
    // Check the notesTakers array (v10+ multi-taker meetings)
    return Array.isArray(meeting.notesTakers) && meeting.notesTakers.some(t => t.email === userEmail);
  };

  // ── Data ──────────────────────────────────────────────────────────────────
  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/meetings');
      if (res.ok) setMeetings(await res.json());
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchMeetings();
    fetch('/api/meetings/template-suggestions')
      .then(r => r.ok ? r.json() : [])
      .then(data => setTemplateSuggestions(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  // ── Create meeting ────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!newTitle.trim() || !newDate) { toastError('Title and date are required.'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          date: newDate,
          agendaItems: newAgendaItems.filter(t => t.trim()).map((t, i) => ({ text: t.trim(), order: i })),
          notesTakers: newNotesTakers,
          notesTakerEmail: newNotesTakers[0]?.email || userEmail,
          notesTakerName: newNotesTakers[0]?.name || userEmail,
        }),
      });
      if (res.ok) {
        const m = await res.json();
        setMeetings(prev => [m, ...prev]);
        success('Meeting agenda created. The agenda Google Doc has been queued for update.');
        setShowNewForm(false);
        setNewTitle(''); setNewDate(new Date().toISOString().split('T')[0]);
        setNewAgendaItems(['']); setNewNotesTaker(userEmail);
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Failed to create meeting.');
      }
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  // ── Save meeting notes ────────────────────────────────────────────────────
  const handleSaveNotes = async (meetingId: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingNotes: editNotesText, status: 'completed' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMeetings(prev => prev.map(m => m.id === meetingId ? updated : m));
        success('Meeting notes saved. Google Doc updated.');
        setEditingNotesId(null);
      } else toastError('Failed to save notes.');
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  // ── Delete meeting ────────────────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    setConfirmDelete(null);
    try {
      const res = await fetch(`/api/meetings/${id}`, { method: 'DELETE' });
      if (res.ok) { setMeetings(prev => prev.filter(m => m.id !== id)); success('Meeting removed.'); }
      else toastError('Failed to delete meeting.');
    } catch { toastError('Network error.'); }
  };

  // ── Create to-do list ─────────────────────────────────────────────────────
  const handleCreateTodo = async (meetingId: string) => {
    if (!todoTitle.trim()) { toastError('To-do list title is required.'); return; }
    const validItems = todoItems.filter(i => i.text.trim());
    if (validItems.length === 0) { toastError('Add at least one to-do item.'); return; }
    setSaving(true);
    try {
      const res = await fetch(`/api/meetings/${meetingId}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: todoTitle, notesTakerEmail: userEmail, items: validItems }),
      });
      if (res.ok) {
        await fetchMeetings();
        success('To-do list added.');
        setShowTodoForm(null);
        setTodoTitle('');
        setTodoItems([{ text: '', assignedTo: '', assignedToName: '', dueDate: '', templateId: '', templateName: '', instructionFileLink: '', subItems: [] }]);
      } else toastError('Failed to save to-do list.');
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  // ── Toggle to-do item ─────────────────────────────────────────────────────
  const toggleTodoItem = async (meetingId: string, todoId: string, itemId: string, current: boolean) => {
    try {
      await fetch(`/api/meetings/${meetingId}/todos/${todoId}/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !current }),
      });
      setMeetings(prev => prev.map(m => {
        if (m.id !== meetingId) return m;
        return {
          ...m,
          todoLists: m.todoLists.map(tl => {
            if (tl.id !== todoId) return tl;
            return { ...tl, items: tl.items.map(i => i.id === itemId ? { ...i, completed: !current } : i) };
          })
        };
      }));
    } catch { toastError('Could not update item.'); }
  };

  // ── Create new agenda file (director only) ───────────────────────────────
  const handleCreateNewFile = async () => {
    setCreatingNewFile(true);
    try {
      const res = await fetch('/api/meetings/new-agenda-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: newFileReason.trim() || 'New period' }),
      });
      if (res.ok) {
        const r = await res.json();
        setNewFileUrl(r.url || null);
        success('New agenda file created in Google Drive. All future meetings will be written there.');
        setShowNewFileForm(false);
        setNewFileReason('');
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Failed to create new agenda file.');
      }
    } catch { toastError('Network error.'); }
    finally { setCreatingNewFile(false); }
  };

  // ── Import file ───────────────────────────────────────────────────────────
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFilename(file.name);
    setImportContent(await file.text());
    e.target.value = '';
  };

  const handleImport = async () => {
    if (!importContent.trim()) { toastError('No content to import.'); return; }
    setImporting(true);
    try {
      const res = await fetch('/api/meetings/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: importContent, filename: importFilename, format: importFilename.endsWith('.json') ? 'json' : 'text' }),
      });
      if (res.ok) {
        const r = await res.json();
        success(`Imported ${r.imported} meeting(s). Total on file: ${r.total}.`);
        setShowImport(false); setImportContent(''); setImportFilename('');
        fetchMeetings();
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Import failed.');
      }
    } catch { toastError('Network error during import.'); }
    finally { setImporting(false); }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <section aria-label="Meeting agendas" className="space-y-5">
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete meeting"
        message="Permanently delete this meeting, its notes, and all to-do lists? This cannot be undone."
        destructive
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="section-title">Meeting agendas</h3>
          <p className="text-xs text-[var(--ink-faint)] mt-0.5">
            Agendas, post-meeting notes, and to-do lists. All synced to a Google Doc in reverse chronological order.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={fetchMeetings} className="btn btn-secondary btn-sm" aria-label="Refresh">
            <RefreshCw size={13} />
          </button>
          {isManager && (
            <button onClick={() => setShowImport(!showImport)} className="btn btn-secondary btn-sm">
              <Upload size={13} /> Import history
            </button>
          )}
          {isManager && (
            <button onClick={() => setShowNewFileForm(!showNewFileForm)} className="btn btn-secondary btn-sm" title="Create a new Google Doc for future meeting agendas">
              <FileText size={13} /> New agenda file
            </button>
          )}
          <button onClick={() => setShowNewForm(!showNewForm)} className="btn btn-primary btn-sm">
            <Plus size={13} /> New meeting
          </button>
        </div>
      </div>

      {/* Import panel — director / manager only */}
      {showImport && isManager && (
        <div className="card border-[var(--brand)] border-2 space-y-4 animate-fade-in">
          <h4 className="section-label flex items-center gap-2">
            <Upload size={13} /> Import previous meeting history
          </h4>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            Paste or upload a file containing past meeting agendas and notes. Accepted formats:
            <strong> plain text</strong> (with date headers like <code>## 2026-05-15</code> or <code>Meeting: May 15</code>)
            or <strong>JSON</strong> (array of meeting objects).
            Duplicate meetings (same date + title) are skipped automatically.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <input ref={fileRef} type="file" accept=".txt,.md,.json,.csv" className="hidden" onChange={handleFileImport} />
              <button onClick={() => fileRef.current?.click()} className="btn btn-secondary btn-sm">
                <Upload size={12} /> Choose file
              </button>
              {importFilename && <span className="text-xs text-[var(--ink-muted)] font-mono">{importFilename}</span>}
            </div>
            <label htmlFor="import-paste" className="label">Or paste content directly</label>
            <textarea
              id="import-paste"
              value={importContent}
              onChange={e => setImportContent(e.target.value)}
              rows={8}
              placeholder={"## 2026-05-08 — Weekly Staff Meeting\n- Review pending asylum cases\n- Volunteer schedule update\n- English class attendance\n\nNotes: Discussed ICE check-in support for 3 neighbors..."}
              className="input font-mono text-xs resize-y"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={handleImport} disabled={importing || !importContent.trim()} className="btn btn-primary" aria-busy={importing}>
              <FileText size={13} /> {importing ? 'Importing…' : 'Import meetings'}
            </button>
            <button onClick={() => { setShowImport(false); setImportContent(''); setImportFilename(''); }} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* New agenda file form — director only */}
      {showNewFileForm && isManager && (
        <div className="card border-amber-400 border-2 space-y-4 animate-fade-in bg-amber-50/30">
          <div className="flex items-start gap-3">
            <FileText size={18} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="section-label text-amber-800">Create new agenda file</h4>
              <p className="text-xs text-amber-700 leading-relaxed mt-1">
                This creates a brand-new Google Doc for future meeting agendas in your Drive folder.
                The existing agenda file is <strong>kept as an archive</strong> in Drive — nothing is deleted.
                All new meetings will be written to the new file going forward.
              </p>
            </div>
          </div>
          {newFileUrl && (
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckSquare size={15} className="text-green-600 shrink-0" />
              <p className="text-sm text-green-800 flex-1">New agenda file created.</p>
              <a href={newFileUrl} target="_blank" rel="noopener noreferrer"
                className="btn btn-success btn-sm" aria-label="Open new agenda file in Google Drive">
                <ExternalLink size={12} /> Open in Drive
              </a>
            </div>
          )}
          <div>
            <label htmlFor="new-file-reason" className="label">Reason for new file (optional)</label>
            <input
              id="new-file-reason"
              type="text"
              value={newFileReason}
              onChange={e => setNewFileReason(e.target.value)}
              placeholder="e.g. New program year, new fiscal quarter, new team..."
              className="input"
            />
            <p className="text-xs text-[var(--ink-faint)] mt-1.5">
              This reason will be recorded in the new doc's header and in the app's audit log.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreateNewFile} disabled={creatingNewFile} className="btn btn-primary" aria-busy={creatingNewFile}>
              <FileText size={13} aria-hidden="true" />
              {creatingNewFile ? 'Creating…' : 'Create new agenda file'}
            </button>
            <button onClick={() => { setShowNewFileForm(false); setNewFileReason(''); }} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* New meeting form */}
      {showNewForm && (
        <div className="card border-[var(--brand)] border-2 space-y-4 animate-fade-in">
          <h4 className="section-label">New meeting agenda</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mtg-title" className="label">Meeting title <span className="text-[var(--danger)]">*</span></label>
              <input id="mtg-title" type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Weekly staff meeting" className="input" />
            </div>
            <div>
              <label htmlFor="mtg-date" className="label">Date <span className="text-[var(--danger)]">*</span></label>
              <input id="mtg-date" type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="input" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="label mb-0">Notes takers</label>
              <span className="text-xs text-[var(--ink-faint)]">Add one or more people taking notes</span>
            </div>
            {/* Multi-taker add row */}
            <div className="flex gap-2 items-center">
              <select
                id="mtg-notestaker-add"
                aria-label="Add notes taker"
                defaultValue=""
                onChange={e => {
                  const staff = staffUsers.find(s => s.email === e.target.value);
                  if (!staff) return;
                  if (newNotesTakers.some(t => t.email === staff.email)) return;
                  setNewNotesTakers(t => [...t, { email: staff.email, name: staff.name || staff.email }]);
                  e.target.value = '';
                }}
                className="input flex-1"
              >
                <option value="">— add a notes taker —</option>
                {staffUsers.filter(s => !newNotesTakers.some(t => t.email === s.email)).map(s => (
                  <option key={s.email} value={s.email}>{s.name || s.email} ({s.role})</option>
                ))}
              </select>
            </div>
            {/* Current notes takers list */}
            {newNotesTakers.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {newNotesTakers.map((t, i) => (
                  <li key={t.email} className="flex items-center gap-2 text-sm">
                    <User size={12} className="text-[var(--brand)] shrink-0" aria-hidden="true" />
                    <span className="flex-1 text-[var(--ink)]">{t.name}</span>
                    {i === 0 && <span className="badge badge-brand text-[10px]">primary</span>}
                    <button
                      type="button"
                      onClick={() => setNewNotesTakers(ts => ts.filter(x => x.email !== t.email))}
                      className="btn btn-ghost btn-sm p-1 text-[var(--danger)]"
                      aria-label={`Remove ${t.name} from notes takers`}
                    >
                      <X size={11} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--ink-faint)] mt-1.5 italic">No notes taker assigned yet.</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Agenda items</label>
              <button type="button" onClick={() => setNewAgendaItems(a => [...a, ''])} className="btn btn-ghost btn-sm">
                <Plus size={12} /> Add item
              </button>
            </div>
            <div className="space-y-2">
              {newAgendaItems.map((item, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className="text-xs text-[var(--ink-faint)] font-mono w-5 shrink-0">{i+1}.</span>
                  <input
                    type="text" value={item}
                    onChange={e => setNewAgendaItems(a => a.map((x, j) => j === i ? e.target.value : x))}
                    placeholder={`Agenda item ${i+1}`}
                    aria-label={`Agenda item ${i+1}`}
                    className="input flex-1"
                  />
                  {newAgendaItems.length > 1 && (
                    <button onClick={() => setNewAgendaItems(a => a.filter((_, j) => j !== i))}
                      className="btn btn-ghost btn-sm p-1.5 text-[var(--danger)]" aria-label="Remove item">
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleCreate} disabled={saving} className="btn btn-primary" aria-busy={saving}>
              <Calendar size={13} /> {saving ? 'Saving…' : 'Create agenda'}
            </button>
            <button onClick={() => setShowNewForm(false)} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Meeting list */}
      {loading ? (
        <p className="text-sm text-center text-[var(--ink-faint)] py-8" aria-live="polite" aria-busy="true">Loading meetings…</p>
      ) : meetings.length === 0 ? (
        <div className="card text-center py-10 text-[var(--ink-faint)]">
          <Calendar size={28} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm italic">No meetings on file. Create one or import previous meeting history.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting, idx) => {
            const isExpanded = expandedId === meeting.id;
            const isEditingNotes = editingNotesId === meeting.id;
            const canTakeNotes = isManager || meeting.notesTakerEmail === userEmail;
            const isFirst = idx === 0;

            return (
              <article key={meeting.id} className={`card space-y-0 overflow-hidden ${isFirst ? 'border-[var(--brand)] border-2' : ''}`}
                aria-label={`Meeting: ${meeting.title}`}>

                {/* Meeting header row */}
                <div className="flex items-start justify-between gap-3 p-4 sm:p-5 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isFirst && <span className="badge badge-brand text-[10px]">Latest</span>}
                      <span className={STATUS_BADGE[meeting.status] || 'badge badge-neutral'}>{meeting.status}</span>
                      {meeting.importedFrom && <span className="badge badge-neutral text-[10px]">imported</span>}
                    </div>
                    <h4 className="font-bold text-sm text-[var(--ink)] mt-1">{meeting.title}</h4>
                    <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                      {new Date(meeting.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    {/* Notes takers — show array (v10+) or fallback to legacy single taker */}
                    {(meeting.notesTakers?.length > 0 || meeting.notesTakerName) && (
                      <p className="text-xs mt-1 flex items-center gap-1.5 flex-wrap">
                        <User size={11} className="text-[var(--ink-faint)]" aria-hidden="true" />
                        <span className="text-[var(--ink-muted)] shrink-0">Notes:</span>
                        {(meeting.notesTakers?.length > 0
                          ? meeting.notesTakers
                          : [{ email: meeting.notesTakerEmail, name: meeting.notesTakerName }]
                        ).map((t, i) => (
                          <span key={t.email} className={`font-medium ${t.email === userEmail ? 'text-[var(--brand)]' : 'text-[var(--ink)]'}`}>
                            {t.name || t.email}{t.email === userEmail ? ' (you)' : ''}{i < (meeting.notesTakers?.length || 1) - 1 ? ',' : ''}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onTriggerBlast && isManager && (
                      <button
                        onClick={() => onTriggerBlast(meeting.id, buildAgendaText(meeting))}
                        className="btn btn-secondary btn-sm"
                        aria-label="Send as email blast"
                        title="Send this agenda as the weekly email blast"
                      >
                        <Send size={12} />
                      </button>
                    )}
                    {isManager && (
                      <button onClick={() => setConfirmDelete(meeting.id)} className="btn btn-ghost btn-sm p-2 text-[var(--danger)]" aria-label="Delete meeting">
                        <Trash2 size={13} />
                      </button>
                    )}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : meeting.id)}
                      className="btn btn-ghost btn-sm p-2"
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? 'Collapse meeting' : 'Expand meeting'}
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-[var(--line)] divide-y divide-[var(--line)] animate-fade-in">

                    {/* Agenda items */}
                    {meeting.agendaItems.length > 0 && (
                      <div className="p-4 sm:p-5 space-y-2">
                        <h5 className="section-label flex items-center gap-2">
                          <ClipboardList size={13} /> Agenda ({meeting.agendaItems.length} items)
                        </h5>
                        <ol className="space-y-3 list-none">
                          {meeting.agendaItems.sort((a, b) => a.order - b.order).map((item, i) => (
                            <li key={item.id} className="space-y-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs text-[var(--ink-faint)] font-mono shrink-0 w-5">{i+1}.</span>
                                {item.intakeId ? (
                                  <span className="flex items-center gap-1.5 flex-wrap">
                                    <User size={12} className="text-[var(--brand)]" aria-hidden="true" />
                                    {item.driveFolderId && !item.driveFolderId.startsWith('mock') && !item.driveFolderId.startsWith('drive-folder') ? (
                                      <a
                                        href={`https://drive.google.com/drive/folders/${item.driveFolderId}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-bold text-sm text-[var(--brand)] underline hover:text-[var(--brand-hover)] flex items-center gap-1"
                                        aria-label={`Open ${item.text}'s Drive folder`}
                                      >
                                        {item.text}
                                        <ExternalLink size={10} aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <span className="font-bold text-sm text-[var(--brand)]">{item.text}</span>
                                    )}
                                    <span className="badge badge-brand text-[10px]">neighbor file</span>
                                  </span>
                                ) : (
                                  <span className="font-medium text-sm text-[var(--ink)]">{item.text}</span>
                                )}
                              </div>
                              {item.subEntries && item.subEntries.length > 0 && (
                                <ul className="ml-7 space-y-1 border-l-2 border-[var(--line)] pl-3">
                                  {item.subEntries.map((entry, si) => (
                                    <li key={si} className="text-xs text-[var(--ink-muted)] flex items-start gap-1.5">
                                      <span className="shrink-0 text-[var(--ink-faint)] mt-0.5">›</span>
                                      {entry}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Meeting notes */}
                    <div className="p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <h5 className="section-label flex items-center gap-2">
                          <FileText size={13} /> Meeting notes
                        </h5>
                        {canTakeNotes && !isEditingNotes && (
                          <button
                            onClick={() => { setEditingNotesId(meeting.id); setEditNotesText(meeting.meetingNotes || ''); }}
                            className="btn btn-ghost btn-sm p-2"
                            aria-label="Edit meeting notes"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                      </div>
                      {isEditingNotes ? (
                        <div className="space-y-3">
                          <textarea
                            value={editNotesText}
                            onChange={e => setEditNotesText(e.target.value)}
                            rows={8}
                            placeholder="Record what was discussed, decisions made, and action items arising from this meeting…"
                            className="input font-mono text-sm resize-y"
                            aria-label="Meeting notes"
                          />
                          <div className="flex gap-3">
                            <button onClick={() => handleSaveNotes(meeting.id)} disabled={saving} className="btn btn-primary btn-sm" aria-busy={saving}>
                              <Save size={12} /> {saving ? 'Saving…' : 'Save notes'}
                            </button>
                            <button onClick={() => setEditingNotesId(null)} className="btn btn-secondary btn-sm">Cancel</button>
                          </div>
                        </div>
                      ) : meeting.meetingNotes ? (
                        <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap bg-[var(--bg-sunken)] rounded-lg p-3">
                          {meeting.meetingNotes}
                        </p>
                      ) : (
                        <p className="text-xs text-[var(--ink-faint)] italic">
                          {canTakeNotes ? 'No notes yet — click the pencil icon to add post-meeting notes.' : 'No notes recorded yet.'}
                        </p>
                      )}
                    </div>

                    {/* To-do lists */}
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h5 className="section-label flex items-center gap-2">
                          <ListChecks size={13} /> To-do lists ({meeting.todoLists?.length || 0})
                        </h5>
                        {canAssign && (
                          <button
                            onClick={() => setShowTodoForm(showTodoForm === meeting.id ? null : meeting.id)}
                            className="btn btn-secondary btn-sm"
                          >
                            <Plus size={12} /> Add to-do list
                          </button>
                        )}
                      </div>

                      {/* New to-do form */}
                      {showTodoForm === meeting.id && canAssign && (
                        <div className="card card-sm border-[var(--brand)] border space-y-4 animate-fade-in">
                          <h6 className="section-label">New to-do list from this meeting</h6>
                          <div>
                            <label htmlFor={`todo-title-${meeting.id}`} className="label">List title</label>
                            <input id={`todo-title-${meeting.id}`} type="text" value={todoTitle} onChange={e => setTodoTitle(e.target.value)}
                              placeholder="e.g. Action items from May 8 meeting" className="input" />
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="label mb-0">Items</label>
                              <button type="button" onClick={() => setTodoItems(t => [...t, { text: '', assignedTo: '', assignedToName: '', dueDate: '', templateId: '', templateName: '', instructionFileLink: '', subItems: [] }])}
                                className="btn btn-ghost btn-sm text-xs">
                                <Plus size={11} /> Add item
                              </button>
                            </div>
                            {todoItems.map((item, i) => (
                              <div key={i} className="border border-[var(--line)] rounded-lg p-3 space-y-3">
                                <div className="flex gap-2">
                                  <span className="text-xs text-[var(--ink-faint)] font-mono mt-2 shrink-0">{i+1}.</span>
                                  <div className="flex-1 space-y-2">
                                    <input type="text" value={item.text}
                                      onChange={e => setTodoItems(t => t.map((x, j) => j === i ? { ...x, text: e.target.value } : x))}
                                      placeholder="To-do item" aria-label={`Item ${i+1} text`} className="input text-sm" />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      <div>
                                        <label className="label text-[10px]">Assign to</label>
                                        <select
                                          value={item.assignedTo}
                                          onChange={e => {
                                            const staff = staffUsers.find(s => s.email === e.target.value);
                                            setTodoItems(t => t.map((x, j) => j === i ? { ...x, assignedTo: e.target.value, assignedToName: staff?.name || e.target.value } : x));
                                          }}
                                          className="input text-xs"
                                          aria-label={`Assign item ${i+1} to`}
                                        >
                                          <option value="">— unassigned —</option>
                                          {staffUsers.map(s => <option key={s.email} value={s.email}>{s.name || s.email}</option>)}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="label text-[10px]">Due date</label>
                                        <input type="date" value={item.dueDate}
                                          onChange={e => setTodoItems(t => t.map((x, j) => j === i ? { ...x, dueDate: e.target.value } : x))}
                                          className="input text-xs" aria-label={`Due date for item ${i+1}`} />
                                      </div>
                                    </div>
                                    {/* Sub-items */}
                                    {item.subItems.map((sub, si) => (
                                      <div key={si} className="flex gap-2 items-center ml-4">
                                        <span className="text-[10px] text-[var(--ink-faint)] shrink-0">{i+1}.{si+1}</span>
                                        <input type="text" value={sub.text}
                                          onChange={e => setTodoItems(t => t.map((x, j) => j === i ? { ...x, subItems: x.subItems.map((s, k) => k === si ? { ...s, text: e.target.value } : s) } : x))}
                                          placeholder={`Sub-item ${si+1}`} className="input flex-1 text-xs" />
                                        <select
                                          value={sub.assignedTo}
                                          onChange={e => {
                                            const staff = staffUsers.find(s => s.email === e.target.value);
                                            setTodoItems(t => t.map((x, j) => j === i ? { ...x, subItems: x.subItems.map((s, k) => k === si ? { ...s, assignedTo: e.target.value, assignedToName: staff?.name || '' } : s) } : x));
                                          }}
                                          className="input text-xs w-28 shrink-0"
                                        >
                                          <option value="">—</option>
                                          {staffUsers.map(s => <option key={s.email} value={s.email}>{s.name || s.email}</option>)}
                                        </select>
                                        <select
                                          value={sub.templateId || ''}
                                          onChange={e => {
                                            const tmpl = templateSuggestions.find(t => t.id === e.target.value);
                                            setTodoItems(t => t.map((x, j) => j !== i ? x : {
                                              ...x,
                                              subItems: x.subItems.map((s, k) => k !== si ? s : {
                                                ...s,
                                                templateId: e.target.value,
                                                templateName: tmpl?.name || '',
                                                instructionFileLink: tmpl?.instructionFolderLink || s.instructionFileLink
                                              })
                                            }));
                                          }}
                                          className="input text-xs w-32 shrink-0"
                                          aria-label={`Template for sub-item ${i+1}.${si+1}`}
                                        >
                                          <option value="">—</option>
                                          {templateSuggestions.map(t => (
                                            <option key={t.id} value={t.id}>{t.usageCount > 0 ? '★ ' : ''}{t.name.slice(0, 28)}</option>
                                          ))}
                                        </select>
                                        <button onClick={() => setTodoItems(t => t.map((x, j) => j === i ? { ...x, subItems: x.subItems.filter((_, k) => k !== si) } : x))}
                                          className="btn btn-ghost btn-sm p-1 text-[var(--danger)]"><X size={11} /></button>
                                      </div>
                                    ))}
                                    {/* Template + instruction link for this item */}
                                    <div className="space-y-2 mt-1">
                                      <div>
                                        <label className="label text-[10px]">Link template (optional)</label>
                                        <select
                                          value={item.templateId}
                                          onChange={e => {
                                            const tmpl = templateSuggestions.find(t => t.id === e.target.value);
                                            setTodoItems(t => t.map((x, j) => j !== i ? x : {
                                              ...x,
                                              templateId: e.target.value,
                                              templateName: tmpl?.name || '',
                                              instructionFileLink: tmpl?.instructionFolderLink || x.instructionFileLink
                                            }));
                                          }}
                                          className="input text-xs"
                                          aria-label={`Link template to item ${i+1}`}
                                        >
                                          <option value="">— no template —</option>
                                          {templateSuggestions.map(t => (
                                            <option key={t.id} value={t.id}>
                                              {t.usageCount > 0 ? '★ ' : ''}{t.name} [{t.category}]
                                            </option>
                                          ))}
                                        </select>
                                        {item.templateId && templateSuggestions.find(t => t.id === item.templateId)?.instructionFolderLink && (
                                          <p className="text-[10px] text-[var(--info)] mt-1 leading-snug px-1">
                                            💡 {templateSuggestions.find(t => t.id === item.templateId)?.instructionFolderLink.slice(0, 120)}
                                          </p>
                                        )}
                                      </div>
                                      <div>
                                        <label className="label text-[10px]">Instruction file URL (optional)</label>
                                        <input
                                          type="url"
                                          value={item.instructionFileLink}
                                          onChange={e => setTodoItems(t => t.map((x, j) => j !== i ? x : { ...x, instructionFileLink: e.target.value }))}
                                          placeholder="https://docs.google.com/... or Drive link"
                                          className="input text-xs"
                                          aria-label={`Instruction file URL for item ${i+1}`}
                                        />
                                      </div>
                                    </div>
                                    <button type="button" onClick={() => setTodoItems(t => t.map((x, j) => j === i ? { ...x, subItems: [...x.subItems, { text: '', assignedTo: '', assignedToName: '', templateId: '', templateName: '', instructionFileLink: '' }] } : x))}
                                      className="btn btn-ghost btn-sm text-xs ml-4">
                                      <Plus size={10} /> Add sub-item
                                    </button>
                                  </div>
                                  {todoItems.length > 1 && (
                                    <button onClick={() => setTodoItems(t => t.filter((_, j) => j !== i))}
                                      className="btn btn-ghost btn-sm p-1 text-[var(--danger)] self-start mt-2"><X size={12} /></button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-3">
                            <button onClick={() => handleCreateTodo(meeting.id)} disabled={saving} className="btn btn-primary btn-sm">
                              <ListChecks size={12} /> {saving ? 'Saving…' : 'Save to-do list'}
                            </button>
                            <button onClick={() => setShowTodoForm(null)} className="btn btn-secondary btn-sm">Cancel</button>
                          </div>
                        </div>
                      )}

                      {/* Render existing to-do lists */}
                      {(meeting.todoLists || []).map(tdList => (
                        <div key={tdList.id} className="card card-sm space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h6 className="font-bold text-sm text-[var(--ink)] flex items-center gap-2">
                              <ListChecks size={13} className="text-[var(--brand)]" /> {tdList.title}
                            </h6>
                            <span className="text-xs text-[var(--ink-faint)]">
                              {tdList.items.filter(i => i.completed).length}/{tdList.items.length} done
                            </span>
                          </div>
                          <ul className="space-y-2" role="list">
                            {tdList.items.map(item => (
                              <li key={item.id} className="space-y-1.5">
                                <div className="flex items-start gap-2">
                                  <button
                                    onClick={() => toggleTodoItem(meeting.id, tdList.id, item.id, item.completed)}
                                    className={`shrink-0 mt-0.5 transition-colors ${item.completed ? 'text-[var(--success)]' : 'text-[var(--ink-faint)]'}`}
                                    aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
                                    aria-pressed={item.completed}
                                  >
                                    {item.completed ? <CheckSquare size={16} /> : <Square size={16} />}
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${item.completed ? 'line-through text-[var(--ink-faint)]' : 'text-[var(--ink)]'}`}>
                                      {item.text}
                                    </p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                      {item.assignedToName && (
                                        <span className="flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                                          <User size={10} /> {item.assignedToName}
                                        </span>
                                      )}
                                      {item.dueDate && (
                                        <span className="text-xs text-[var(--ink-faint)]">Due: {item.dueDate}</span>
                                      )}
                                      {item.templateName && (
                                        <span className="badge badge-brand text-[10px] flex items-center gap-1">
                                          <FileText size={9} aria-hidden="true" />{item.templateName}
                                        </span>
                                      )}
                                      {item.instructionFileLink && (
                                        <a
                                          href={item.instructionFileLink}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-[10px] text-[var(--info)] underline flex items-center gap-0.5"
                                          aria-label={`Instruction file for: ${item.text}`}
                                        >
                                          <ExternalLink size={9} aria-hidden="true" /> Instructions
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                {/* Sub-items */}
                                {item.subItems?.length > 0 && (
                                  <ul className="ml-6 space-y-1.5" role="list">
                                    {item.subItems.map(sub => (
                                      <li key={sub.id} className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
                                        <span aria-hidden="true" className={`shrink-0 mt-0.5 ${sub.completed ? 'text-[var(--success)]' : 'text-[var(--ink-faint)]'}`}>
                                          {sub.completed ? '☑' : '☐'}
                                        </span>
                                        <span className={sub.completed ? 'line-through' : ''}>{sub.text}</span>
                                        {sub.assignedToName && <span className="text-[var(--ink-faint)] ml-1">→ {sub.assignedToName}</span>}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ── Text representation of a meeting (for email blast) ────────────────────────
export function buildAgendaText(meeting: Meeting): string {
  let out = `${meeting.title.toUpperCase()}\n`;
  out += `${new Date(meeting.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n`;
  out += '═'.repeat(60) + '\n\n';
  if (meeting.agendaItems.length > 0) {
    out += 'AGENDA\n' + '─'.repeat(40) + '\n';
    meeting.agendaItems.sort((a, b) => a.order - b.order).forEach((item, i) => {
      out += `${i + 1}. ${item.text}\n`;
    });
    out += '\n';
  }
  if (meeting.meetingNotes) {
    out += 'MEETING NOTES\n' + '─'.repeat(40) + '\n' + meeting.meetingNotes + '\n\n';
  }
  (meeting.todoLists || []).forEach(tl => {
    out += `TO-DO LIST: ${tl.title}\n` + '─'.repeat(40) + '\n';
    tl.items.forEach((item, i) => {
      out += `${item.completed ? '☑' : '☐'} ${i + 1}. ${item.text}`;
      if (item.assignedToName) out += ` → ${item.assignedToName}`;
      if (item.dueDate) out += ` (due: ${item.dueDate})`;
      out += '\n';
      (item.subItems || []).forEach((sub, si) => {
        out += `   ${sub.completed ? '☑' : '☐'} ${i + 1}.${si + 1}. ${sub.text}`;
        if (sub.assignedToName) out += ` → ${sub.assignedToName}`;
        out += '\n';
      });
    });
    out += '\n';
  });
  return out;
}

interface Meeting {
  id: string; title: string; date: string;
  agendaItems: AgendaItem[]; meetingNotes: string;
  todoLists: TodoList[]; notesTakerEmail: string; notesTakerName: string;
  status: 'upcoming' | 'in-progress' | 'completed';
  createdAt: string; updatedAt: string;
  importedFrom?: string; lastEmailBlastAt?: string;
}
