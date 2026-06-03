import React from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import { format, parseISO, differenceInDays, isPast } from 'date-fns';

interface Neighbor {
  id: string;
  fullName: string;
  dateOfBirth?: string;
  reasonForVisit?: string;
  status: 'open' | 'pending' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  countryOfOrigin?: string;
  aNumber?: string;
  hearingDate?: string;
  nextDeadline?: string;
  deadlineNote?: string;
}

interface NeighborListProps {
  onSelect: (id: string) => void;
  neighbors: Neighbor[];
  recentNeighborIds?: string[];
  showSubTab?: 'all' | 'recent';
  onSubTabChange?: (tab: 'all' | 'recent') => void;
}

const STATUS_BADGE: Record<string, string> = {
  open:    'badge badge-success',
  pending: 'badge badge-warning',
  closed:  'badge badge-neutral',
};

const PRIORITY_BADGE: Record<string, string> = {
  high:   'badge badge-danger',
  medium: 'badge badge-warning',
  low:    'badge badge-info',
};

function formatDate(iso?: string) {
  if (!iso) return '—';
  try { return format(parseISO(iso), 'MMM d, yyyy'); }
  catch { return '—'; }
}

function DeadlineCell({ hearingDate, nextDeadline, deadlineNote }: { hearingDate?: string; nextDeadline?: string; deadlineNote?: string }) {
  const deadline = hearingDate || nextDeadline;
  if (!deadline) return <span className="text-xs opacity-40 font-mono">—</span>;

  let parsed: Date | null = null;
  try { parsed = parseISO(deadline); } catch { return <span className="text-xs font-mono">{deadline}</span>; }

  const days = differenceInDays(parsed, new Date());
  const overdue = isPast(parsed) && days < 0;
  const urgent  = !overdue && days <= 14;
  const soon    = !overdue && !urgent && days <= 30;

  const colour = overdue ? 'text-[var(--danger)]' : urgent ? 'text-[var(--warning)]' : soon ? 'text-[var(--info)]' : 'opacity-60';
  const bg     = overdue ? 'bg-[var(--danger-bg)]' : urgent ? 'bg-[var(--warning-bg)]' : soon ? 'bg-[var(--info-bg)]' : '';
  const icon   = overdue ? '⚠' : urgent ? '⏰' : soon ? '📅' : '';

  return (
    <div>
      <span className={`text-xs font-mono font-bold ${colour} ${bg ? bg + ' px-1.5 py-0.5 rounded' : ''}`}
            title={deadlineNote || (hearingDate ? 'Hearing date' : 'Next deadline')}>
        {icon && <span aria-hidden="true" className="mr-1">{icon}</span>}
        {format(parsed, 'MMM d')}
      </span>
      {deadlineNote && (
        <p className="text-[10px] opacity-50 truncate mt-0.5 max-w-[120px]">{deadlineNote}</p>
      )}
    </div>
  );
}

export function NeighborList({ onSelect, neighbors, recentNeighborIds = [], showSubTab = 'all', onSubTabChange }: NeighborListProps) {
  const displayList = showSubTab === 'recent'
    ? neighbors.filter(n => recentNeighborIds.includes(n.id)).sort((a, b) => recentNeighborIds.indexOf(a.id) - recentNeighborIds.indexOf(b.id))
    : neighbors;

  const hasRecent = recentNeighborIds.length > 0;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sub-tab bar: All Neighbors | Recent */}
      {hasRecent && onSubTabChange && (
        <div className="flex border-b border-[var(--line)] flex-shrink-0">
          <button
            onClick={() => onSubTabChange('all')}
            className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all ${showSubTab === 'all' ? 'border-[var(--brand)] text-[var(--brand)]' : 'border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]'}`}
            aria-current={showSubTab === 'all' ? 'true' : undefined}
          >
            All Neighbors ({neighbors.length})
          </button>
          <button
            onClick={() => onSubTabChange('recent')}
            className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${showSubTab === 'recent' ? 'border-[var(--brand)] text-[var(--brand)]' : 'border-transparent text-[var(--ink-faint)] hover:text-[var(--ink)]'}`}
            aria-current={showSubTab === 'recent' ? 'true' : undefined}
          >
            <Clock size={11} aria-hidden="true" />
            Recent ({recentNeighborIds.length})
          </button>
        </div>
      )}

      {displayList.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 opacity-40 flex-1" role="status">
          <AlertCircle size={32} strokeWidth={1} aria-hidden="true" />
          <p className="font-serif italic text-base">
            {showSubTab === 'recent' ? 'No recently opened files this session' : 'No cases match your search'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto flex-1">
          {/* Header */}
          <div
            role="row"
            className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] gap-3 px-5 py-2 bg-[var(--bg-sunken)] border-b border-[var(--line)] min-w-[720px]"
          >
            {['Neighbor', 'Service / reason', 'Status', 'Priority', 'Deadline', 'Opened'].map(h => (
              <span key={h} role="columnheader" className="col-header">{h}</span>
            ))}
          </div>

          {/* Rows */}
          <div role="rowgroup" className="min-w-[720px]">
            {displayList.map(neighbor => (
              <div
                key={neighbor.id}
                role="row"
                onClick={() => onSelect(neighbor.id)}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(neighbor.id)}
                tabIndex={0}
                aria-label={`Open case for ${neighbor.fullName}, ${neighbor.status} ${neighbor.priority} priority`}
                className="data-row grid grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] gap-3 px-5 py-3 items-center group"
              >
                <div role="cell" className="min-w-0">
                  <p className="data-value font-bold truncate text-sm">{neighbor.fullName}</p>
                  {neighbor.countryOfOrigin && (
                    <p className="text-xs opacity-60 truncate mt-0.5">{neighbor.countryOfOrigin}</p>
                  )}
                </div>
                <div role="cell" className="min-w-0">
                  <p className="text-xs truncate opacity-80">{neighbor.reasonForVisit || '—'}</p>
                </div>
                <div role="cell">
                  <span className={STATUS_BADGE[neighbor.status] || 'badge badge-neutral'}>
                    {neighbor.status}
                  </span>
                </div>
                <div role="cell">
                  <span className={PRIORITY_BADGE[neighbor.priority] || 'badge badge-neutral'}>
                    {neighbor.priority}
                  </span>
                </div>
                <div role="cell" className="min-w-0">
                  <DeadlineCell hearingDate={neighbor.hearingDate} nextDeadline={neighbor.nextDeadline} deadlineNote={neighbor.deadlineNote} />
                </div>
                <div role="cell">
                  <span className="text-xs opacity-60 whitespace-nowrap">{formatDate(neighbor.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
