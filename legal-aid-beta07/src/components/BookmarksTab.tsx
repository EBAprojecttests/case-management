import { useToast, ConfirmDialog } from './Toast';
import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Search, 
  Bookmark, 
  Sparkles, 
  Layers, 
  FileText, 
  AlertCircle,
  HelpCircle,
  CheckCircle,
  Clock,
  BookOpen,
  ArrowRight
} from 'lucide-react';

interface BookmarkType {
  id: string;
  title: string;
  url: string;
  cachedContent: string;
  category: string;
  lastRefreshedAt: string;
}

export function BookmarksTab() {
  const { success, error: toastError } = useToast();
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Create state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('Country Conditions');
  const [newCachedContent, setNewCachedContent] = useState('');
  const [apiSaving, setApiSaving] = useState(false);

  // New optional metadata fields for exhibit lists, I-589 supplements, cover letters
  const [newExhibitRef, setNewExhibitRef] = useState('');
  const [newExhibitPages, setNewExhibitPages] = useState('');
  const [newIssueAuthority, setNewIssueAuthority] = useState('');

  // Advanced Gemini Advisor Tool
  const [citationTextInput, setCitationTextInput] = useState('');
  const [advisorOutput, setAdvisorOutput] = useState('');
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [offlineMatched, setOfflineMatched] = useState(false);

  const [refreshingAll, setRefreshingAll] = useState(false);

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bookmarks');
      if (res.ok) {
        const d = await res.json();
        setBookmarks(d);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    // Build enhanced, structured cached content if we have sub-fields
    let finalCachedContent = newCachedContent;
    const metaParts = [];
    if (newExhibitRef) metaParts.push(`Exhibit/Annex Reference: ${newExhibitRef}`);
    if (newExhibitPages) metaParts.push(`Page Number(s) / Frame: ${newExhibitPages}`);
    if (newIssueAuthority) metaParts.push(`Authorizing Body / Issuer: ${newIssueAuthority}`);

    if (metaParts.length > 0) {
      finalCachedContent = `[STRUCTURED DOCUMENT METADATA]\n${metaParts.join('\n')}\n\n[HIGHLIGHTS & TEXT CACHE]\n${newCachedContent}`;
    }

    try {
      setApiSaving(true);
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          url: newUrl,
          category: newCategory,
          cachedContent: finalCachedContent
        })
      });

      if (res.ok) {
        setNewTitle('');
        setNewUrl('');
        setNewCachedContent('');
        setNewExhibitRef('');
        setNewExhibitPages('');
        setNewIssueAuthority('');
        setShowAddForm(false);
        const data = await res.json();
        setBookmarks(data.bookmarks);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setApiSaving(false);
    }
  };

  const handleDeleteBookmark = async (id: string) => {
    setShowDeleteConfirm(id); return;
    try {
      const res = await fetch(`/api/bookmarks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarks(data.bookmarks);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRefreshAll = async () => {
    try {
      setRefreshingAll(true);
      const res = await fetch('/api/bookmarks/refresh', {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarks(data.bookmarks);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshingAll(false);
    }
  };

  const handleSuggestCitations = async () => {
    if (!citationTextInput.trim()) return;
    try {
      setAdvisorLoading(true);
      setAdvisorOutput('');
      setOfflineMatched(false);
      
      const res = await fetch('/api/gemini/suggest-citations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: citationTextInput })
      });

      if (res.ok) {
        const data = await res.json();
        setAdvisorOutput(data.suggestions);
        if (data.offlineMatched) {
          setOfflineMatched(true);
        }
      } else {
        setAdvisorOutput("Failed to compile citation suggestions. Ensure the server is online and configured.");
      }
    } catch (e) {
      console.error(e);
      setAdvisorOutput("An error occurred while communicating with the server.");
    } finally {
      setAdvisorLoading(false);
    }
  };

  const categories = [
    'All',
    'USCIS Guides',
    'Country Conditions',
    'I-589 Supplements',
    'Cover Letters / Briefs',
    'Exhibit Lists',
    'General Resources'
  ];

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.cachedContent.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
    <ConfirmDialog
      open={showDeleteConfirm !== null}
      title="Remove bookmark"
      message="Are you sure you want to remove this source? This cannot be undone."
      destructive
      onConfirm={async () => {
        if (!showDeleteConfirm) return;
        const id = showDeleteConfirm;
        setShowDeleteConfirm(null);
        try {
          await fetch(`/api/bookmarks/${id}`, { method: 'DELETE' });
          success('Source removed.');
          // trigger refresh
          window.dispatchEvent(new Event('bookmarks-refresh'));
        } catch { toastError('Failed to remove source.'); }
      }}
      onCancel={() => setShowDeleteConfirm(null)}
    />
    <div className="p-6 space-y-8 text-xs font-mono">
      {/* Smart Citator Playground Section */}
      <div className="border border-slate-350 bg-slate-500/5 p-6 rounded space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Sparkles className="text-purple-600 animate-pulse shrink-0" size={18} />
          <div>
            <h3 className="text-xs uppercase font-extrabold text-indigo-950">AI Supporting Source Recommender Tool</h3>
            <p className="text-xs opacity-65 font-sans leading-relaxed mt-0.5">
              Drafting an asylum declaration argument? Paste the neighbor's factual claims, persecution timeline, or fears. 
              The system scans your bookmarked sources with the <strong>Gemini Flash</strong> API to find exact legal backing or suggest reliable country archives.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 font-sans">
            <div>
              <label className="block text-xs uppercase font-extrabold font-mono text-slate-700 mb-1.5">Affidavit Fact Claims / Advocate notes</label>
              <textarea
                rows={6}
                value={citationTextInput}
                onChange={(e) => setCitationTextInput(e.target.value)}
                placeholder="e.g., My family is from Barinas, Venezuela. In 2024, my brother was threatened by local colectivos after hanging opposition democracy flyers in our neighborhood. The state police refused to write a report..."
                className="w-full bg-white dark:bg-zinc-800 border border-slate-300 p-3 text-xs outline-none rounded font-sans leading-relaxed shadow-inner"
              />
            </div>
            
            <button
              type="button"
              onClick={handleSuggestCitations}
              disabled={advisorLoading || !citationTextInput.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white font-bold text-xs uppercase tracking-wider rounded transition-all flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-40"
            >
              <Sparkles size={13} />
              {advisorLoading ? "Gemini advisor analyzing sources..." : "Find Supporting Citations with Gemini AI"}
            </button>
          </div>

          <div className="border border-slate-250 bg-white dark:bg-zinc-900 rounded p-4 flex flex-col justify-between max-h-[300px] overflow-y-auto">
            <div className="space-y-3">
              <span className="text-xs uppercase font-extrabold tracking-wider font-mono opacity-40 block">Advisor Recommendation Report</span>
              {advisorLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-400">
                  <RefreshCw className="animate-spin text-purple-600" size={20} />
                  <span className="text-xs font-bold uppercase tracking-widest">Sifting through caches...</span>
                </div>
              ) : advisorOutput ? (
                <div className="prose prose-xs max-w-none text-[10.5px] font-sans leading-relaxed text-slate-800 dark:text-gray-200">
                  {offlineMatched && (
                    <div className="p-2 mb-3 bg-amber-500/10 border border-amber-500/20 rounded text-xs text-amber-700 dark:text-amber-400 font-mono flex items-start gap-1.5">
                      <AlertCircle size={13} className="shrink-0 mt-0.5" />
                      <span>Fallback Engine Active: Matched keywords locally. Add an advanced <strong>GEMINI_API_KEY</strong> secret value to enable complete logical synthesis.</span>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap">{advisorOutput}</div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400 italic font-sans text-center py-16">
                  Paste affidavit text in the left input panel and trigger the recommender engine to generate references.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bookmarks directory list Section */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-indigo-700" />
            <div>
              <h4 className="text-xs uppercase font-extrabold text-indigo-950">Verified Country Condition Sources & Cache</h4>
              <p className="text-xs opacity-60">Manage web references, forms guides, and official conditions files with persistent text caching.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefreshAll}
              disabled={refreshingAll}
              className="px-3 py-1.5 border border-slate-350 hover:bg-slate-50 text-xs font-bold uppercase rounded cursor-pointer select-none flex items-center gap-1 bg-white"
              title="Crawl bookmarks web sources and sync latest content"
            >
              <RefreshCw size={11} className={refreshingAll ? "animate-spin" : ""} />
              {refreshingAll ? "Crawling Caches..." : "Refresh Caches"}
            </button>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-white hover:opacity-90 transition-all font-bold text-xs uppercase rounded cursor-pointer flex items-center gap-1"
            >
              <Plus size={12} />
              Add Website/Source Bookmark
            </button>
          </div>
        </div>

        {/* Add Form Expandable */}
        {showAddForm && (
          <form onSubmit={handleAddBookmark} className="border border-slate-300 bg-slate-50 p-4 rounded-lg space-y-4 font-mono">
            <span className="text-xs uppercase font-extrabold text-indigo-950">Register New Supporting Library Website</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Documentation Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. UNHCR guidelines Venezuela"
                  className="w-full bg-white border border-slate-300 p-2 text-xs rounded shadow-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Documentation URL *</label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="e.g. https://www.unhcr.org/..."
                  className="w-full bg-white border border-slate-300 p-2 text-xs rounded shadow-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-slate-605 mb-1">Library Category *</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-white border border-slate-300 p-2 text-xs rounded shadow-none uppercase font-bold cursor-pointer"
                >
                  <option value="Country Conditions">Country Conditions</option>
                  <option value="USCIS Guides">USCIS Guides</option>
                  <option value="I-589 Supplements">I-589 Supplements</option>
                  <option value="Cover Letters / Briefs">Cover Letters / Briefs</option>
                  <option value="Exhibit Lists">Exhibit Lists</option>
                  <option value="General Resources">General Resources</option>
                </select>
              </div>
            </div>

            {/* Conditional Sub-input section for advanced legal tools */}
            {(newCategory === 'Exhibit Lists' || newCategory === 'I-589 Supplements' || newCategory === 'Cover Letters / Briefs') && (
              <div className="p-3 bg-indigo-50/70 border border-indigo-150 rounded-md space-y-3 font-mono">
                <div className="flex items-center gap-1.5 text-xs uppercase font-extrabold text-indigo-900">
                  <span>📝 Structured Legal Citation Cross-Referencing Fields</span>
                  <span className="text-xs tracking-tight bg-indigo-100 text-indigo-805 px-1.5 py-0.5 rounded leading-none">Category: {newCategory}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1">Exhibit Ref / Index Reference</label>
                    <input
                      type="text"
                      value={newExhibitRef}
                      onChange={(e) => setNewExhibitRef(e.target.value)}
                      placeholder="e.g. Exhibit A-1, Exhibit Group D-4"
                      className="w-full bg-white border border-slate-300 p-2 text-xs rounded focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1">Page Reference range in Doc</label>
                    <input
                      type="text"
                      value={newExhibitPages}
                      onChange={(e) => setNewExhibitPages(e.target.value)}
                      placeholder="e.g. Pages 5-11, Annex Page 32"
                      className="w-full bg-white border border-slate-300 p-2 text-xs rounded focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1">Issuing Agency/Source Name</label>
                    <input
                      type="text"
                      value={newIssueAuthority}
                      onChange={(e) => setNewIssueAuthority(e.target.value)}
                      placeholder="e.g. USCIS, DOS Human Rights, UNHCR"
                      className="w-full bg-white border border-slate-300 p-2 text-xs rounded focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <span className="text-xs text-slate-600 block leading-tight italic">
                  * Note: These attributes will be structured at the header of your text cache to index them for AI-powered citation suggestions.
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Text content Cache Backup (Important details cited frequently) *</label>
              <textarea
                rows={3}
                required
                value={newCachedContent}
                onChange={(e) => setNewCachedContent(e.target.value)}
                placeholder="Explain key asylum grounds, threats, rules, or guidance mapped in this bookmark..."
                className="w-full bg-white border border-slate-300 p-2 text-xs rounded shadow-none font-sans"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={apiSaving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase rounded cursor-pointer"
              >
                {apiSaving ? "Saving Source..." : "Save Library Source"}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100/50 text-slate-600 font-bold text-xs uppercase rounded cursor-pointer font-bold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Searching & filters line */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 w-full md:max-w-xs">
            <Search size={14} className="text-zinc-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cache logs & links..."
              className="bg-transparent text-xs w-full outline-none font-mono"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 border text-xs font-bold uppercase transition-all rounded ${selectedCategory === cat ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-zinc-900' : 'border-slate-300 hover:bg-slate-100 bg-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Render Bookmark list cards */}
        {loading ? (
          <div className="text-center py-12 text-zinc-400 font-bold tracking-widest uppercase">
            Loading bookmarks...
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className="border border-dashed border-slate-300 p-12 text-center text-zinc-400 italic bg-slate-500/5 rounded-lg">
            No bookmarks found in this category matching your search filter terms.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBookmarks.map(bm => (
              <div key={bm.id} className="border border-slate-200 hover:border-slate-350 bg-white p-4 rounded shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5">
                    <span className="text-xs bg-indigo-50 text-indigo-900 border border-indigo-200 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">{bm.category}</span>
                    <button
                      onClick={() => handleDeleteBookmark(bm.id)}
                      className="text-red-600 hover:text-red-700 opacity-60 hover:opacity-100 transition-all shrink-0 cursor-pointer"
                      title="Delete bookmark source"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  
                  <h5 className="font-extrabold text-xs uppercase text-slate-900 tracking-tight leading-snug line-clamp-2">{bm.title}</h5>
                  <a 
                    href={bm.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-indigo-650 hover:underline inline-block break-all font-mono opacity-80"
                  >
                    {bm.url}
                  </a>

                  <div className="bg-slate-50 p-2.5 rounded border border-slate-150 space-y-1.5">
                    <span className="text-xs uppercase tracking-wider font-extrabold opacity-40 block">Cached Content Snapshot</span>
                    <p className="text-xs font-sans leading-relaxed text-slate-750 line-clamp-4">{bm.cachedContent}</p>
                  </div>
                </div>

                <div className="text-xs text-zinc-400 flex items-center justify-between border-t border-slate-100 pt-2 font-mono">
                  <span className="flex items-center gap-0.5">
                    <Clock size={10} /> Sync/Refreshed: {new Date(bm.lastRefreshedAt).toLocaleDateString()}
                  </span>
                  <span className="font-bold uppercase text-green-700 flex items-center gap-0.5">
                    <CheckCircle size={10} /> Valid Cache
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
