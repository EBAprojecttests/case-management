import React, { useState, useEffect, useRef } from 'react';
import { Users, Plus, Trash2, CheckSquare, Upload, Camera, RefreshCw, BookOpen, Heart, Scale } from 'lucide-react';
import { useToast } from './Toast';

type SessionType = 'english_class' | 'social_services' | 'legal_aid';

interface Attendee { name: string; aNumber?: string; phone?: string; notes?: string; present: boolean; }
interface Session {
  id: string; sessionType: SessionType; sessionDate: string; sessionLabel?: string;
  instructor?: string; notes?: string; attendees: Attendee[]; createdAt: string;
}

interface Props { userRole: string; }

const SESSION_LABELS: Record<SessionType, { label: string; icon: React.ReactNode; colour: string }> = {
  english_class:    { label: 'English class',    icon: <BookOpen size={14} />, colour: 'badge-info'    },
  social_services:  { label: 'Social services',  icon: <Heart size={14} />,    colour: 'badge-success' },
  legal_aid:        { label: 'Legal aid session', icon: <Scale size={14} />,   colour: 'badge-warning' },
};

export function AttendanceTracker({ userRole }: Props) {
  const { success, error: toastError } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeType, setActiveType] = useState<SessionType>('english_class');
  const [showNew, setShowNew] = useState(false);
  const [selected, setSelected] = useState<Session | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // New session form
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionLabel, setSessionLabel] = useState('');
  const [instructor, setInstructor] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [attendees, setAttendees] = useState<Attendee[]>([{ name: '', aNumber: '', phone: '', notes: '', present: true }]);

  const canEdit = !['viewer'].includes(userRole);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/attendance?type=${activeType}`);
      if (res.ok) setSessions(await res.json());
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSessions(); }, [activeType]);

  const addAttendeeRow = () => setAttendees(a => [...a, { name: '', aNumber: '', phone: '', notes: '', present: true }]);
  const removeAttendee = (i: number) => setAttendees(a => a.filter((_, idx) => idx !== i));
  const updateAttendee = (i: number, field: keyof Attendee, val: any) =>
    setAttendees(a => a.map((att, idx) => idx === i ? { ...att, [field]: val } : att));

  // Parse a hand-written attendance sheet uploaded as text/CSV
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split('\n').filter(l => l.trim());
    const parsed: Attendee[] = lines.slice(1).map(line => {
      const cols = line.split(',').map(c => c.replace(/"/g, '').trim());
      return { name: cols[0] || '', aNumber: cols[1] || '', phone: cols[2] || '', notes: cols[3] || '', present: true };
    }).filter(a => a.name);
    if (parsed.length > 0) {
      setAttendees(parsed);
      success(`${parsed.length} attendees loaded from file.`);
    } else {
      toastError('No names found. Expected CSV: Name, A-Number, Phone, Notes');
    }
    e.target.value = '';
  };

  const handleSave = async () => {
    const valid = attendees.filter(a => a.name.trim());
    if (valid.length === 0) { toastError('Add at least one attendee name.'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionType: activeType, sessionDate, sessionLabel, instructor, notes: sessionNotes, attendees: valid })
      });
      if (res.ok) {
        const session = await res.json();
        success(`Session saved — ${valid.length} attendees recorded.`);
        setSessions(prev => [session, ...prev]);
        setShowNew(false);
        setAttendees([{ name: '', aNumber: '', phone: '', notes: '', present: true }]);
        setSessionLabel(''); setInstructor(''); setSessionNotes('');
      } else {
        toastError('Failed to save session.');
      }
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  const typeInfo = SESSION_LABELS[activeType];

  return (
    <section aria-label="Attendance tracker" className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="section-title">Attendance sheets</h2>
          <p className="text-xs text-[var(--ink-faint)] mt-1">
            Record session attendance for English classes, social services, and legal aid clinics.
            Hand-written sheets can be uploaded as CSV.
          </p>
        </div>
        {canEdit && (
          <button onClick={() => setShowNew(!showNew)} className="btn btn-primary btn-sm">
            <Plus size={13} /> New session
          </button>
        )}
      </div>

      {/* Type tabs */}
      <div className="subtab-bar" role="tablist" aria-label="Session type">
        {(Object.entries(SESSION_LABELS) as [SessionType, typeof SESSION_LABELS[SessionType]][]).map(([t, info]) => (
          <button
            key={t}
            role="tab"
            aria-selected={activeType === t}
            onClick={() => { setActiveType(t); setSelected(null); setShowNew(false); }}
            className={`subtab-pill flex items-center gap-1.5 ${activeType === t ? 'active' : ''}`}
          >
            {info.icon}
            {info.label}
          </button>
        ))}
      </div>

      {/* New session form */}
      {showNew && canEdit && (
        <div className="card border-[var(--brand)] border-2 space-y-5 animate-fade-in">
          <h3 className="section-label">New {typeInfo.label} session</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="att-date" className="label">Session date</label>
              <input id="att-date" type="date" value={sessionDate} onChange={e => setSessionDate(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="att-label" className="label">Session name / topic</label>
              <input id="att-label" type="text" value={sessionLabel} onChange={e => setSessionLabel(e.target.value)}
                placeholder="e.g. Conversation practice B2" className="input" />
            </div>
            <div>
              <label htmlFor="att-instructor" className="label">Volunteer / instructor</label>
              <input id="att-instructor" type="text" value={instructor} onChange={e => setInstructor(e.target.value)}
                placeholder="Name" className="input" />
            </div>
          </div>

          {/* Attendee list */}
          <div>
            <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
              <label className="label">Attendees ({attendees.length})</label>
              <div className="flex gap-2">
                <input ref={fileRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} />
                <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-secondary btn-sm">
                  <Upload size={12} aria-hidden="true" />
                  Import CSV
                </button>
                <button type="button" onClick={addAttendeeRow} className="btn btn-secondary btn-sm">
                  <Plus size={12} aria-hidden="true" />
                  Add row
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-faint)] mb-3">
              CSV format for import: Name, A-Number (optional), Phone (optional), Notes
            </p>
            <div className="border border-[var(--line)] rounded-lg overflow-hidden">
              <div className="grid grid-cols-[2fr_1fr_1fr_2fr_auto] gap-0 bg-[var(--bg-sunken)] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                <span>Name *</span><span>A-Number</span><span>Phone</span><span>Notes</span><span>✓</span>
              </div>
              {attendees.map((att, i) => (
                <div key={i} className="grid grid-cols-[2fr_1fr_1fr_2fr_auto] gap-0 border-t border-[var(--line)] px-2 py-1 items-center">
                  <input value={att.name} onChange={e => updateAttendee(i, 'name', e.target.value)}
                    placeholder="Full name" aria-label={`Attendee ${i + 1} name`}
                    className="input border-0 rounded-none text-xs py-1 px-2 bg-transparent" />
                  <input value={att.aNumber || ''} onChange={e => updateAttendee(i, 'aNumber', e.target.value)}
                    placeholder="Optional" aria-label={`Attendee ${i + 1} A-Number`}
                    className="input border-0 rounded-none text-xs py-1 px-2 bg-transparent font-mono" />
                  <input value={att.phone || ''} onChange={e => updateAttendee(i, 'phone', e.target.value)}
                    placeholder="Optional" aria-label={`Attendee ${i + 1} phone`}
                    className="input border-0 rounded-none text-xs py-1 px-2 bg-transparent" />
                  <input value={att.notes || ''} onChange={e => updateAttendee(i, 'notes', e.target.value)}
                    placeholder="Notes" aria-label={`Attendee ${i + 1} notes`}
                    className="input border-0 rounded-none text-xs py-1 px-2 bg-transparent" />
                  <button onClick={() => removeAttendee(i)} aria-label={`Remove attendee ${i + 1}`}
                    className="btn btn-ghost btn-sm p-1.5 text-[var(--danger)]">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="att-notes" className="label">Session notes (optional)</label>
            <textarea id="att-notes" value={sessionNotes} onChange={e => setSessionNotes(e.target.value)}
              rows={2} placeholder="Topics covered, observations, follow-up needed…"
              className="input resize-none" />
          </div>

          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="btn btn-primary" aria-busy={saving}>
              <CheckSquare size={13} aria-hidden="true" />
              {saving ? 'Saving…' : 'Save session'}
            </button>
            <button onClick={() => setShowNew(false)} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Session list */}
      {loading ? (
        <p className="text-sm text-center text-[var(--ink-faint)] py-8" aria-live="polite" aria-busy="true">Loading sessions…</p>
      ) : sessions.length === 0 ? (
        <div className="card text-center py-10 text-[var(--ink-faint)]">
          <Users size={28} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm italic">No {typeInfo.label} sessions recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <div key={s.id} className="card card-sm cursor-pointer hover:border-[var(--brand)] transition-all"
              onClick={() => setSelected(sel => sel?.id === s.id ? null : s)}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`badge ${SESSION_LABELS[s.sessionType as SessionType]?.colour || 'badge-neutral'}`}>
                    {SESSION_LABELS[s.sessionType as SessionType]?.label || s.sessionType}
                  </span>
                  <span className="font-bold text-sm text-[var(--ink)] truncate">
                    {s.sessionLabel || s.sessionDate}
                  </span>
                  {s.sessionLabel && <span className="text-xs text-[var(--ink-faint)]">{s.sessionDate}</span>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {s.instructor && <span className="text-xs text-[var(--ink-muted)]">{s.instructor}</span>}
                  <span className="badge badge-neutral">{s.attendees.length} present</span>
                </div>
              </div>
              {selected?.id === s.id && (
                <div className="mt-3 pt-3 border-t border-[var(--line)] space-y-2 animate-fade-in">
                  {s.notes && <p className="text-xs text-[var(--ink-muted)] italic">{s.notes}</p>}
                  <ul className="divide-y divide-[var(--line)]">
                    {s.attendees.map((a, i) => (
                      <li key={i} className="py-1.5 flex items-center gap-3 text-sm">
                        <CheckSquare size={12} className="text-[var(--success)] shrink-0" aria-hidden="true" />
                        <span className="font-medium">{a.name}</span>
                        {a.aNumber && <span className="text-xs text-[var(--ink-faint)] font-mono">{a.aNumber}</span>}
                        {a.phone && <span className="text-xs text-[var(--ink-faint)]">{a.phone}</span>}
                        {a.notes && <span className="text-xs text-[var(--ink-muted)] italic ml-auto">{a.notes}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
