/**
 * KioskCardManager
 *
 * Settings panel for directors and managers to:
 *  - View all kiosk service cards in order
 *  - Toggle a card on/off without deleting it
 *  - Edit label, description, icon, colour, and routing
 *  - Add translations for each active kiosk language
 *  - Reorder cards via up/down buttons
 *  - Add a new card
 *  - Delete a card (requires confirmation; cannot delete last card)
 *
 * Changes are saved immediately to the server on every action.
 * The kiosk picks up changes on next load or page refresh.
 */
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Pencil, Save, X, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useToast, ConfirmDialog } from './Toast';

interface KioskCard {
  id: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  active: boolean;
  order: number;
  routesTo: 'legal' | 'social' | 'english' | 'checkin';
  translations: Record<string, string>;
}

const COLORS = ['indigo','teal','emerald','sky','purple','rose','amber','blue','green','orange'] as const;
const ROUTES: { value: string; label: string; hint: string }[] = [
  { value: 'legal',   label: 'Legal intake',    hint: 'Neighbor goes to the legal aid intake form' },
  { value: 'social',  label: 'Social intake',   hint: 'Neighbor goes to the social services intake form' },
  { value: 'english', label: 'English class',   hint: 'Neighbor goes to the English class sign-up' },
  { value: 'checkin', label: 'General check-in', hint: 'Neighbor goes to the general waitlist check-in' },
];
const LANG_LABELS: Record<string, string> = { SP: 'Español', FR: 'Français', HT: 'Kreyòl Ayisyen', AR: 'العربية' };
const COLOR_PREVIEW: Record<string, string> = {
  indigo: '#4F46E5', teal: '#0D9488', emerald: '#059669', sky: '#0284C7',
  purple: '#7C3AED', rose: '#E11D48', amber: '#D97706', blue: '#2563EB',
  green: '#16A34A', orange: '#EA580C',
};

interface Props { userRole: string; }

export function KioskCardManager({ userRole }: Props) {
  const { success, error: toastError, info } = useToast();
  const [cards, setCards] = useState<KioskCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Edit form state
  const [editLabel, setEditLabel] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIcon, setEditIcon] = useState('🌟');
  const [editColor, setEditColor] = useState('indigo');
  const [editRoutesTo, setEditRoutesTo] = useState<string>('checkin');
  const [editTranslations, setEditTranslations] = useState<Record<string, string>>({});

  // New card form
  const [newLabel, setNewLabel] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIcon, setNewIcon] = useState('🌟');
  const [newColor, setNewColor] = useState('indigo');
  const [newRoutesTo, setNewRoutesTo] = useState<string>('checkin');

  const isManager = ['director','manager','administrator'].includes(userRole);

  const fetchCards = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings/kiosk-cards');
      if (res.ok) {
        const data = await res.json();
        setCards(Array.isArray(data) ? data.sort((a: KioskCard, b: KioskCard) => (a.order || 0) - (b.order || 0)) : []);
      }
    } catch { toastError('Could not load kiosk service cards.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCards(); }, []);

  const saveAll = async (updated: KioskCard[]) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings/kiosk-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards: updated.map((c, i) => ({ ...c, order: i })) }),
      });
      if (res.ok) {
        const d = await res.json();
        setCards(d.cards || updated);
        success('Kiosk service cards saved. Changes are live on next kiosk load.');
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Save failed.');
      }
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  const startEdit = (card: KioskCard) => {
    setEditingId(card.id);
    setEditLabel(card.label);
    setEditDesc(card.description || '');
    setEditIcon(card.icon || '🌟');
    setEditColor(card.color || 'indigo');
    setEditRoutesTo(card.routesTo || 'checkin');
    setEditTranslations({ ...(card.translations || {}) });
  };

  const saveEdit = async () => {
    const updated = cards.map(c =>
      c.id === editingId
        ? { ...c, label: editLabel, description: editDesc, icon: editIcon, color: editColor, routesTo: editRoutesTo as any, translations: editTranslations }
        : c
    );
    await saveAll(updated);
    setEditingId(null);
  };

  const toggleActive = (id: string) => {
    const updated = cards.map(c => c.id === id ? { ...c, active: !c.active } : c);
    setCards(updated);
    saveAll(updated);
  };

  const move = (id: string, dir: -1 | 1) => {
    const idx = cards.findIndex(c => c.id === id);
    if (idx < 0) return;
    const newCards = [...cards];
    const swap = idx + dir;
    if (swap < 0 || swap >= newCards.length) return;
    [newCards[idx], newCards[swap]] = [newCards[swap], newCards[idx]];
    saveAll(newCards);
  };

  const handleAdd = async () => {
    if (!newLabel.trim()) { toastError('Card label is required.'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/settings/kiosk-cards/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: newLabel.trim(), description: newDesc.trim(), icon: newIcon, color: newColor, routesTo: newRoutesTo }),
      });
      if (res.ok) {
        success('New service card added.');
        setShowAddForm(false);
        setNewLabel(''); setNewDesc(''); setNewIcon('🌟'); setNewColor('indigo'); setNewRoutesTo('checkin');
        fetchCards();
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Failed to add card.');
      }
    } catch { toastError('Network error.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    setDeleteTarget(null);
    try {
      const res = await fetch(`/api/settings/kiosk-cards/${id}`, { method: 'DELETE' });
      if (res.ok) { success('Card removed.'); fetchCards(); }
      else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Could not delete card.');
      }
    } catch { toastError('Network error.'); }
  };

  if (!isManager) return (
    <div className="card text-center py-8 text-[var(--ink-faint)]">
      <p className="text-sm italic">Manager or director access required to customise kiosk cards.</p>
    </div>
  );

  return (
    <section aria-label="Kiosk service cards" className="space-y-5">
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete service card"
        message={`Remove this card from the kiosk? Neighbors will no longer see it. You can re-add it or re-enable a hidden card instead.`}
        destructive
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="section-title">Kiosk service cards</h3>
          <p className="text-xs text-[var(--ink-faint)] mt-0.5 leading-relaxed">
            These cards appear on the kiosk language selection screen. Add, edit, reorder, hide, or remove them.
            Changes take effect immediately on the next kiosk load.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchCards} className="btn btn-secondary btn-sm" aria-label="Refresh">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn btn-primary btn-sm">
            <Plus size={13} /> Add card
          </button>
        </div>
      </div>

      {/* Add card form */}
      {showAddForm && (
        <div className="card border-[var(--brand)] border-2 space-y-4 animate-fade-in">
          <h4 className="section-label">New service card</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-card-label" className="label">Label <span className="text-[var(--danger)]">*</span></label>
              <input id="new-card-label" type="text" value={newLabel} onChange={e => setNewLabel(e.target.value)}
                placeholder="e.g. Mental Health Support" className="input" maxLength={100} />
            </div>
            <div>
              <label htmlFor="new-card-icon" className="label">Icon (emoji)</label>
              <input id="new-card-icon" type="text" value={newIcon} onChange={e => setNewIcon(e.target.value)}
                placeholder="🌟" className="input" maxLength={4} style={{ fontSize: 22 }} />
            </div>
          </div>
          <div>
            <label htmlFor="new-card-desc" className="label">Short description</label>
            <input id="new-card-desc" type="text" value={newDesc} onChange={e => setNewDesc(e.target.value)}
              placeholder="One sentence shown under the card label on the kiosk" className="input" maxLength={300} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-card-color" className="label">Card colour</label>
              <select id="new-card-color" value={newColor} onChange={e => setNewColor(e.target.value)} className="input">
                {COLORS.map(c => (
                  <option key={c} value={c} style={{ background: COLOR_PREVIEW[c], color: '#fff' }}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
              <div className="mt-1 h-2 rounded-full" style={{ background: COLOR_PREVIEW[newColor] }} aria-hidden="true" />
            </div>
            <div>
              <label htmlFor="new-card-routes" className="label">Routes to</label>
              <select id="new-card-routes" value={newRoutesTo} onChange={e => setNewRoutesTo(e.target.value)} className="input">
                {ROUTES.map(r => <option key={r.value} value={r.value}>{r.label} — {r.hint}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={saving} className="btn btn-primary btn-sm" aria-busy={saving}>
              <Plus size={12} /> {saving ? 'Adding…' : 'Add card'}
            </button>
            <button onClick={() => setShowAddForm(false)} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Card list */}
      {loading ? (
        <p className="text-sm text-center text-[var(--ink-faint)] py-6" aria-live="polite" aria-busy="true">Loading…</p>
      ) : cards.length === 0 ? (
        <div className="card text-center py-8 text-[var(--ink-faint)]">
          <p className="text-sm italic">No kiosk service cards configured. Add one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card, idx) => (
            <div key={card.id}
              className={`card card-sm transition-all ${!card.active ? 'opacity-50' : ''} ${editingId === card.id ? 'border-[var(--brand)] border-2' : ''}`}>

              {editingId === card.id ? (
                /* ── Edit form ─────────────────────────────────────────────── */
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Label</label>
                      <input type="text" value={editLabel} onChange={e => setEditLabel(e.target.value)} className="input" maxLength={100} />
                    </div>
                    <div>
                      <label className="label">Icon (emoji)</label>
                      <input type="text" value={editIcon} onChange={e => setEditIcon(e.target.value)} className="input" maxLength={4} style={{ fontSize: 22 }} />
                    </div>
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <input type="text" value={editDesc} onChange={e => setEditDesc(e.target.value)} className="input" maxLength={300} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Colour</label>
                      <select value={editColor} onChange={e => setEditColor(e.target.value)} className="input">
                        {COLORS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                      </select>
                      <div className="mt-1 h-2 rounded-full" style={{ background: COLOR_PREVIEW[editColor] }} aria-hidden="true" />
                    </div>
                    <div>
                      <label className="label">Routes to</label>
                      <select value={editRoutesTo} onChange={e => setEditRoutesTo(e.target.value)} className="input">
                        {ROUTES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                      <p className="text-xs text-[var(--ink-faint)] mt-1">
                        {ROUTES.find(r => r.value === editRoutesTo)?.hint}
                      </p>
                    </div>
                  </div>

                  {/* Translations */}
                  <div>
                    <label className="label">Translations</label>
                    <p className="text-xs text-[var(--ink-faint)] mb-2">
                      Provide the label in each language so neighbors see it in their chosen language.
                    </p>
                    <div className="space-y-2">
                      {Object.entries(LANG_LABELS).map(([code, langName]) => (
                        <div key={code} className="flex items-center gap-3">
                          <span className="text-xs font-bold font-mono w-8 shrink-0 text-[var(--ink-muted)]">{code}</span>
                          <span className="text-xs text-[var(--ink-faint)] w-24 shrink-0">{langName}</span>
                          <input
                            type="text"
                            value={editTranslations[code] || ''}
                            onChange={e => setEditTranslations(t => ({ ...t, [code]: e.target.value }))}
                            placeholder={`Label in ${langName}`}
                            className="input flex-1 text-xs"
                            aria-label={`Label in ${langName}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={saveEdit} disabled={saving} className="btn btn-primary btn-sm" aria-busy={saving}>
                      <Save size={12} /> {saving ? 'Saving…' : 'Save changes'}
                    </button>
                    <button onClick={() => setEditingId(null)} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                /* ── Card row ──────────────────────────────────────────────── */
                <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                  {/* Colour swatch + order */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xl"
                         style={{ background: COLOR_PREVIEW[card.color] + '22', border: `2px solid ${COLOR_PREVIEW[card.color]}` }}>
                      {card.icon}
                    </div>
                    <span className="text-[9px] font-mono text-[var(--ink-faint)]">#{idx + 1}</span>
                  </div>

                  {/* Label + desc */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-bold text-sm ${!card.active ? 'line-through text-[var(--ink-faint)]' : 'text-[var(--ink)]'}`}>{card.label}</span>
                      {!card.active && <span className="badge badge-neutral text-[10px]">hidden</span>}
                      <span className="badge badge-brand text-[10px]">{ROUTES.find(r => r.value === card.routesTo)?.label || card.routesTo}</span>
                    </div>
                    {card.description && <p className="text-xs text-[var(--ink-faint)] mt-0.5 truncate">{card.description}</p>}
                    {Object.keys(card.translations || {}).length > 0 && (
                      <p className="text-[10px] text-[var(--ink-faint)] mt-0.5 font-mono">
                        Translated: {Object.keys(card.translations).join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => move(card.id, -1)} disabled={idx === 0} className="btn btn-ghost btn-sm p-1.5" aria-label="Move up">
                      <ChevronUp size={14} />
                    </button>
                    <button onClick={() => move(card.id, 1)} disabled={idx === cards.length - 1} className="btn btn-ghost btn-sm p-1.5" aria-label="Move down">
                      <ChevronDown size={14} />
                    </button>
                    <button onClick={() => toggleActive(card.id)} className="btn btn-ghost btn-sm p-1.5" aria-label={card.active ? 'Hide card' : 'Show card'}
                      title={card.active ? 'Hide from kiosk (keeps it in your list)' : 'Show on kiosk'}>
                      {card.active ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button onClick={() => startEdit(card)} className="btn btn-ghost btn-sm p-1.5" aria-label="Edit card">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(card.id)} className="btn btn-ghost btn-sm p-1.5 text-[var(--danger)]" aria-label="Delete card">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Live preview */}
      {cards.filter(c => c.active).length > 0 && (
        <div className="card space-y-3">
          <h4 className="section-label">Live kiosk preview</h4>
          <p className="text-xs text-[var(--ink-faint)]">This is how the service selection screen will look to a neighbor.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-[var(--bg-sunken)] rounded-lg">
            {cards.filter(c => c.active).map(card => (
              <div key={card.id}
                className="flex items-center gap-3 p-3 border-2 rounded-xl bg-white cursor-default"
                style={{ borderColor: COLOR_PREVIEW[card.color] + '66' }}>
                <span className="text-xl flex-shrink-0">{card.icon}</span>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#1e1b4b] truncate">{card.label}</p>
                  {card.description && <p className="text-[10px] text-slate-400 truncate">{card.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
