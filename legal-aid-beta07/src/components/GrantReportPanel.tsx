import React, { useState, useEffect } from 'react';
import { BarChart2, Download, Plus, Calendar, RefreshCw, FileText, Globe, BookOpen, Users, TrendingUp } from 'lucide-react';
import { useToast } from './Toast';

interface GrantReport {
  id: string;
  title: string;
  generatedAt: string;
  period: { start: string; end: string };
  summary: {
    totalNeighborsServed: number;
    uniqueCountriesRepresented: number;
    socialServicesNotes: number | null;
    englishClassAttendance: number | null;
    englishClassSessions: number | null;
  };
  caseTypes: Record<string, number>;
  asylumCategories: Record<string, number>;
  countriesOfOrigin: [string, number][];
  templateUsage: Record<string, number>;
  gasSheetUrl?: string;
}

interface Props { userRole: string; }

export function GrantReportPanel({ userRole }: Props) {
  const { success, error: toastError } = useToast();
  const [reports, setReports] = useState<GrantReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<GrantReport | null>(null);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [includeSocial, setIncludeSocial] = useState(true);
  const [includeEnglish, setIncludeEnglish] = useState(true);
  const [title, setTitle] = useState('');

  const isManager = ['director','manager','lawyer','administrator','attorney-lawyer','volunteer-manager'].includes(userRole);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/grant');
      if (res.ok) setReports(await res.json());
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleGenerate = async () => {
    if (!startDate) { toastError('Please set a start date for the report period.'); return; }
    setGenerating(true);
    try {
      const res = await fetch('/api/reports/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate, endDate, includeSocial, includeEnglish, title })
      });
      if (res.ok) {
        const report = await res.json();
        success('Grant report generated.');
        setReports(prev => [report, ...prev]);
        setSelected(report);
        setShowForm(false);
      } else {
        const d = await res.json().catch(() => ({}));
        toastError(d.message || 'Report generation failed.');
      }
    } catch { toastError('Network error generating report.'); }
    finally { setGenerating(false); }
  };

  const downloadReportCSV = (report: GrantReport) => {
    const rows: string[][] = [
      ['El Barrio Angels — Grant Report'],
      [report.title],
      ['Generated', new Date(report.generatedAt).toLocaleString()],
      ['Period', new Date(report.period.start).toLocaleDateString(), 'to', new Date(report.period.end).toLocaleDateString()],
      [],
      ['SUMMARY'],
      ['Metric', 'Count'],
      ['Total neighbors served (legal aid)', String(report.summary.totalNeighborsServed)],
      ['Countries of origin represented', String(report.summary.uniqueCountriesRepresented)],
      ...(report.summary.socialServicesNotes !== null ? [['Social services notes', String(report.summary.socialServicesNotes)]] : []),
      ...(report.summary.englishClassAttendance !== null ? [
        ['English class attendance records', String(report.summary.englishClassAttendance)],
        ['English class sessions', String(report.summary.englishClassSessions)]
      ] : []),
      [],
      ['CASE TYPES'],
      ...Object.entries(report.caseTypes).map(([k, v]) => [k, String(v)]),
      [],
      ['ASYLUM CATEGORIES'],
      ...Object.entries(report.asylumCategories).map(([k, v]) => [k, String(v)]),
      [],
      ['COUNTRIES OF ORIGIN'],
      ...report.countriesOfOrigin.map(([c, n]) => [c, String(n)]),
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: `grant-report-${report.id}.csv` });
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="Grant reports" className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="section-title">Grant application reports</h2>
          <p className="text-xs text-[var(--ink-faint)] mt-1">
            Aggregate statistics for funders and grant applications — legal aid, social services, English classes.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchReports} className="btn btn-secondary btn-sm" aria-label="Refresh reports">
            <RefreshCw size={13} aria-hidden="true" />
          </button>
          {isManager && (
            <button onClick={() => setShowForm(!showForm)} className="btn btn-primary btn-sm">
              <Plus size={13} aria-hidden="true" />
              New report
            </button>
          )}
        </div>
      </div>

      {/* Generate form */}
      {showForm && isManager && (
        <div className="card border-[var(--brand)] border-2 space-y-5 animate-fade-in">
          <h3 className="section-label">Configure report</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rpt-title" className="label">Report title (optional)</label>
              <input id="rpt-title" type="text" value={title} onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Q1 2026 – Open Society Foundation" className="input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rpt-start" className="label">Period start <span className="text-[var(--danger)]">*</span></label>
                <input id="rpt-start" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="input" required />
              </div>
              <div>
                <label htmlFor="rpt-end" className="label">Period end</label>
                <input id="rpt-end" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="input" />
              </div>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="label">Include sections</legend>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={includeSocial} onChange={e => setIncludeSocial(e.target.checked)}
                className="w-4 h-4 rounded" />
              <span className="text-sm">Social services data</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={includeEnglish} onChange={e => setIncludeEnglish(e.target.checked)}
                className="w-4 h-4 rounded" />
              <span className="text-sm">English class attendance</span>
            </label>
          </fieldset>

          <div className="flex gap-3">
            <button onClick={handleGenerate} disabled={generating} className="btn btn-primary" aria-busy={generating}>
              <BarChart2 size={13} aria-hidden="true" />
              {generating ? 'Generating…' : 'Generate report'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn btn-secondary btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Report list + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="space-y-2">
          <h3 className="section-label">Saved reports ({reports.length})</h3>
          {loading ? (
            <p className="text-sm text-[var(--ink-faint)] py-4 text-center" aria-live="polite" aria-busy="true">Loading…</p>
          ) : reports.length === 0 ? (
            <div className="card card-sm text-center text-[var(--ink-faint)] py-6">
              <BarChart2 size={24} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm italic">No reports yet</p>
            </div>
          ) : (
            <ul className="space-y-2" role="list">
              {reports.map(r => (
                <li key={r.id}>
                  <button
                    onClick={() => setSelected(r)}
                    aria-current={selected?.id === r.id ? 'true' : undefined}
                    className={`w-full text-left card card-sm transition-all hover:border-[var(--brand)] ${selected?.id === r.id ? 'border-[var(--brand)] bg-[var(--brand-light)]' : ''}`}
                  >
                    <p className="font-bold text-sm truncate text-[var(--ink)]">{r.title}</p>
                    <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                      {new Date(r.generatedAt).toLocaleDateString()} · {r.summary.totalNeighborsServed} served
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="card h-full flex items-center justify-center text-center text-[var(--ink-faint)] py-12">
              <div>
                <FileText size={32} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm italic">Select a report to view details</p>
              </div>
            </div>
          ) : (
            <div className="card space-y-6 animate-fade-in">
              {/* Report header */}
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-bold text-base text-[var(--ink)]">{selected.title}</h3>
                  <p className="text-xs text-[var(--ink-faint)] mt-1">
                    {new Date(selected.period.start).toLocaleDateString()} –{' '}
                    {new Date(selected.period.end).toLocaleDateString()}
                    {' · '}Generated {new Date(selected.generatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => downloadReportCSV(selected)} className="btn btn-secondary btn-sm">
                    <Download size={12} aria-hidden="true" />
                    CSV
                  </button>
                  {selected.gasSheetUrl && (
                    <a href={selected.gasSheetUrl} target="_blank" rel="noopener noreferrer" className="btn btn-success btn-sm">
                      <Globe size={12} aria-hidden="true" />
                      Open in Sheets
                    </a>
                  )}
                </div>
              </div>

              {/* Summary stat cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: <Users size={16} />, label: 'Neighbors served', value: selected.summary.totalNeighborsServed, colour: 'text-[var(--brand)]' },
                  { icon: <Globe size={16} />, label: 'Countries', value: selected.summary.uniqueCountriesRepresented, colour: 'text-[var(--success)]' },
                  { icon: <TrendingUp size={16} />, label: 'Social services', value: selected.summary.socialServicesNotes ?? '—', colour: 'text-[var(--warning)]' },
                  { icon: <BookOpen size={16} />, label: 'English class sessions', value: selected.summary.englishClassSessions ?? '—', colour: 'text-[var(--info)]' },
                ].map(s => (
                  <div key={s.label} className="card card-sm text-center">
                    <div className={`${s.colour} mx-auto mb-1`}>{s.icon}</div>
                    <div className="text-2xl font-bold font-serif text-[var(--ink)]">{s.value}</div>
                    <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-wider mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Case types */}
              <div>
                <h4 className="section-label mb-2">Legal aid case types</h4>
                <table className="w-full text-sm" role="table">
                  <tbody>
                    {Object.entries(selected.caseTypes).map(([k, v]) => (
                      <tr key={k} className="border-b border-[var(--line)] last:border-0">
                        <td className="py-1.5 text-[var(--ink-muted)]">{k}</td>
                        <td className="py-1.5 text-right font-bold font-mono text-[var(--ink)]">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Asylum categories */}
              {Object.keys(selected.asylumCategories).length > 0 && (
                <div>
                  <h4 className="section-label mb-2">Asylum categories</h4>
                  <table className="w-full text-sm" role="table">
                    <tbody>
                      {Object.entries(selected.asylumCategories).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                        <tr key={k} className="border-b border-[var(--line)] last:border-0">
                          <td className="py-1.5 text-[var(--ink-muted)]">{k}</td>
                          <td className="py-1.5 text-right font-bold font-mono text-[var(--ink)]">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Countries */}
              {selected.countriesOfOrigin.length > 0 && (
                <div>
                  <h4 className="section-label mb-2">Countries of origin (top {selected.countriesOfOrigin.length})</h4>
                  <div className="space-y-1.5">
                    {selected.countriesOfOrigin.map(([country, count]) => {
                      const max = selected.countriesOfOrigin[0][1];
                      return (
                        <div key={country} className="flex items-center gap-3 text-sm">
                          <span className="w-28 sm:w-36 text-[var(--ink-muted)] truncate shrink-0">{country}</span>
                          <div className="flex-1 h-2 bg-[var(--bg-sunken)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--brand)] rounded-full"
                              style={{ width: `${Math.round((count / max) * 100)}%` }}
                              aria-label={`${count} neighbors from ${country}`}
                            />
                          </div>
                          <span className="font-bold font-mono text-[var(--ink)] w-6 text-right shrink-0">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
