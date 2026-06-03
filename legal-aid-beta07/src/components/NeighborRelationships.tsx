import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Link, Search, Heart, User, Baby, UserCheck } from 'lucide-react';
import { useToast, ConfirmDialog } from './Toast';

interface Neighbor { id: string; fullName: string; aNumber?: string; countryOfOrigin?: string; status?: string; }
interface Relationship {
  id: string;
  intakeId: string;
  relatedIntakeId?: string;
  relatedName: string;
  type: string;
  notes?: string;
  createdAt: string;
  relatedANumber?: string;
}

const RELATIONSHIP_TYPES = [
  { value: 'spouse',           label: 'Spouse / Partner',       icon: <Heart size={13} /> },
  { value: 'child',            label: 'Child',                  icon: <Baby size={13} /> },
  { value: 'parent',           label: 'Parent',                 icon: <User size={13} /> },
  { value: 'sibling',          label: 'Sibling',                icon: <Users size={13} /> },
  { value: 'extended_family',  label: 'Extended family',        icon: <Users size={13} /> },
  { value: 'co_applicant',     label: 'Co-applicant',           icon: <Link size={13} /> },
  { value: 'witness',          label: 'Witness / Supporter',    icon: <UserCheck size={13} /> },
  { value: 'friend',           label: 'Friend',                 icon: <UserCheck size={13} /> },
  { value: 'legal_dependent',  label: 'Legal dependent',        icon: <User size={13} /> },
  { value: 'other',            label: 'Other / Associated',     icon: <Link size={13} /> },
];

const TYPE_COLOURS: Record<string, string> = {
  spouse:          'badge badge-danger',
  child:           'badge badge-success',
  parent:          'badge badge-info',
  sibling:         'badge badge-brand',
  extended_family: 'badge badge-neutral',
  co_applicant:    'badge badge-warning',
  witness:         'badge badge-neutral',
  friend:          'badge badge-neutral',
  legal_dependent: 'badge badge-info',
  other:           'badge badge-neutral',
};

interface Props {
  intakeId: string;
  intakeName: string;
  userRole: string;
  allNeighbors: Neighbor[];
}

export function NeighborRelationships({ intakeId, intakeName, userRole, allNeighbors }: Props) {
  const { success, error: toastError } = useToast();
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Form state
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [manualName, setManualName] = useState('');
  const [relType, setRelType] = useState('spouse');
  const [relNotes, setRelNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const isManager = ['director','manager','lawyer','administrator','attorney-lawyer','volunteer-manager'].includes(userRole);

  const fetchRelationships = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/intakes/${intakeId}/relationships`);
      if (res.ok) setRelationships(await res.json());
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRelationships(); }, [intakeId]);

  const filteredNeighbors = allNeighbors.filter(c =>
    c.id !== intakeId &&
    !relationships.some(r => r.relatedIntakeId === c.id || r.intakeId === c.id) &&
    (search.length < 2 || c.fullName.toLowerCase().includes(search.toLowerCase()) ||
     (c.aNumber || '').toLowerCase().includes(search.toLowerCase()))
  );

  const handleAdd = async () => {
    const name = selectedId
      ? allNeighbors.find(c => c.id === selectedId)?.fullName || manualName
      : manualName.trim();
    if (!name && !selectedId) { toastError('Enter a name or select a neighbor from the list.'); return; }
    setSaving(true);
    try {
      const res = await fetch(`/api/intakes/${intakeId}/relationships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ relatedIntakeId: selectedId || null, relatedName: name, type: relType, notes: relNotes }),
      });
      if (res.ok) {
        success('Relationship added.');
        setShowAdd(false); setSearch(''); setSelectedId(''); setManualName(''); setRelNotes('');
        fetchRelationships();
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Failed to add relationship.');
      }
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/relationships/${id}`, { method: 'DELETE' });
      if (res.ok) { success('Relationship removed.'); fetchRelationships(); }
      else toastError('Failed to remove relationship.');
    } catch { toastError('Network error.'); }
    finally { setDeleteTarget(null); }
  };

  const typeInfo = (t: string) => RELATIONSHIP_TYPES.find(r => r.value === t) || RELATIONSHIP_TYPES[RELATIONSHIP_TYPES.length - 1];

  return (
    <section aria-label="Neighbor relationships" className="space-y-4 p-4 sm:p-6">
      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove relationship"
        message="Remove this relationship link? This only removes the connection in the app — it does not affect either neighbor's case record."
        destructive
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="section-title text-base">Related neighbors</h3>
          <p className="text-xs text-[var(--ink-faint)] mt-0.5">
            Links between neighbors on file — family members, co-applicants, witnesses.
          </p>
        </div>
        {isManager && (
          <button onClick={() => setShowAdd(!showAdd)} className="btn btn-primary btn-sm">
            <Plus size={13} aria-hidden="true" />
            Add relationship
          </button>
        )}
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="card card-tight border-[var(--brand)] border-2 space-y-4 animate-fade-in">
          <h4 className="section-label">Link a neighbor to {intakeName}</h4>

          {/* Search existing neighbors */}
          <div>
            <label htmlFor="rel-search" className="label">Search neighbors on file</label>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" aria-hidden="true" />
              <input
                id="rel-search"
                type="search"
                value={search}
                onChange={e => { setSearch(e.target.value); setSelectedId(''); }}
                placeholder="Type name or A-Number…"
                className="input pl-8"
              />
            </div>
            {search.length >= 2 && filteredNeighbors.length > 0 && (
              <ul className="mt-1 border border-[var(--line)] rounded-lg overflow-hidden max-h-40 overflow-y-auto bg-[var(--bg-raised)]" role="listbox" aria-label="Matching neighbors">
                {filteredNeighbors.map(c => (
                  <li key={c.id} role="option" aria-selected={selectedId === c.id}>
                    <button
                      type="button"
                      onClick={() => { setSelectedId(c.id); setManualName(c.fullName); setSearch(c.fullName); }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--bg-sunken)] transition-colors flex items-center justify-between ${selectedId === c.id ? 'bg-[var(--brand-light)] text-[var(--brand)]' : ''}`}
                    >
                      <span className="font-medium">{c.fullName}</span>
                      {c.aNumber && <span className="text-xs text-[var(--ink-faint)] font-mono">{c.aNumber}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {search.length >= 2 && filteredNeighbors.length === 0 && (
              <p className="text-xs text-[var(--ink-faint)] mt-1.5 px-1">No matches — enter a name manually below.</p>
            )}
          </div>

          {/* Manual name (if not on file) */}
          {!selectedId && (
            <div>
              <label htmlFor="rel-manual" className="label">Or enter name if not yet on file</label>
              <input id="rel-manual" type="text" value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Full name" className="input" />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rel-type" className="label">Relationship type</label>
              <select id="rel-type" value={relType} onChange={e => setRelType(e.target.value)} className="input">
                {RELATIONSHIP_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rel-notes" className="label">Notes (optional)</label>
              <input id="rel-notes" type="text" value={relNotes} onChange={e => setRelNotes(e.target.value)} placeholder="e.g. same household, pending joint filing" className="input" />
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={saving} className="btn btn-primary btn-sm" aria-busy={saving}>
              {saving ? 'Saving…' : 'Save relationship'}
            </button>
            <button onClick={() => { setShowAdd(false); setSearch(''); setSelectedId(''); setManualName(''); }} className="btn btn-secondary btn-sm">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Relationship list */}
      {loading ? (
        <p className="text-sm text-[var(--ink-faint)] py-4 text-center" aria-live="polite" aria-busy="true">Loading…</p>
      ) : relationships.length === 0 ? (
        <div className="py-8 text-center text-[var(--ink-faint)] space-y-1">
          <Users size={28} strokeWidth={1} className="mx-auto opacity-40" aria-hidden="true" />
          <p className="text-sm italic">No relationships on file for this neighbor.</p>
        </div>
      ) : (
        <ul className="space-y-2" aria-label="Relationships">
          {relationships.map(rel => {
            const ti = typeInfo(rel.type);
            const isLinkedToRecord = !!rel.relatedIntakeId;
            return (
              <li key={rel.id} className="card card-sm flex items-center gap-4 flex-wrap sm:flex-nowrap">
                <span className={`${TYPE_COLOURS[rel.type] || 'badge badge-neutral'} flex items-center gap-1 shrink-0`}>
                  {ti.icon}
                  {ti.label}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[var(--ink)] truncate">{rel.relatedName}</span>
                    {isLinkedToRecord && (
                      <span className="badge badge-brand text-[10px]">linked record</span>
                    )}
                    {!isLinkedToRecord && (
                      <span className="badge badge-neutral text-[10px]">not yet on file</span>
                    )}
                  </div>
                  {rel.notes && <p className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">{rel.notes}</p>}
                </div>
                {isLinkedToRecord && (
                  <a
                    href={`#neighbor-${rel.relatedIntakeId}`}
                    onClick={e => { e.preventDefault(); /* caller should handle navigation */ }}
                    className="text-xs text-[var(--brand)] underline shrink-0 hidden sm:block"
                    aria-label={`View ${rel.relatedName}'s record`}
                  >
                    View record
                  </a>
                )}
                {isManager && (
                  <button
                    onClick={() => setDeleteTarget(rel.id)}
                    className="btn btn-ghost btn-sm p-2 shrink-0 text-[var(--danger)]"
                    aria-label={`Remove relationship with ${rel.relatedName}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
