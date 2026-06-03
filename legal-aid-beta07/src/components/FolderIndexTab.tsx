import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  Search, 
  CheckCircle, 
  Clock, 
  SlidersHorizontal, 
  AlertCircle, 
  Eye, 
  ListFilter, 
  Calendar,
  Lock,
  Unlock,
  FolderLock,
  ChevronDown
} from 'lucide-react';

interface IndexedFolder {
  intakeId: string;
  fullName: string;
  folderPath: string;
  asylumGrounds: string[];
  countryOfOrigin: string;
  isRejectionOrRemoval: string;
  createdAt: string;
  reviewed: boolean;
  reviewedBy: string;
  reviewedAt: string;
}

const CASE_TYPE_STRUCTURE = [
  {
    parent: "Asylum",
    subs: [
      "Asylum - Political Opinion",
      "Asylum - Particular Social Group",
      "Asylum - Religion",
      "Asylum - Race",
      "Asylum - Nationality"
    ]
  },
  {
    parent: "Appeal",
    subs: [
      "Notice of Appeal",
      "Appeal",
      "Rejection of Appeal"
    ]
  },
  {
    parent: "Denial",
    subs: [
      "Denial of Asylum",
      "Denial of EAD",
      "Denial of Fee Waiver",
      "Denial of Appeal",
      "Denial of Change of Status"
    ]
  },
  {
    parent: "Convention against Torture (CAT)",
    subs: []
  },
  {
    parent: "Employment authorization (EAD)",
    subs: []
  },
  {
    parent: "SIJS",
    subs: []
  }
];

const ALL_COUNTRIES_LIST = [
  "Afghanistan", "Albania", "Algeria", "Angola", "Argentina", "Armenia", "Azerbaijan",
  "Bangladesh", "Belarus", "Belize", "Benin", "Bolivia", "Bosnia and Herzegovina", "Brazil", "Burma (Myanmar)", "Burundi",
  "Cambodia", "Cameroon", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Congo, Democratic Republic of the", "Congo, Republic of the", "Costa Rica", "Cuba",
  "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Eritrea", "Ethiopia",
  "Gambia", "Georgia", "Ghana", "Guatemala", "Guinea",
  "Haiti", "Honduras",
  "India", "Iran", "Iraq", "Ivory Coast (Côte d'Ivoire)",
  "Jordan",
  "Kazakhstan", "Kenya", "Kyrgyzstan",
  "Lebanon", "Liberia", "Libya",
  "Mali", "Mauritania", "Mexico", "Moldova", "Mongolia", "Morocco",
  "Nepal", "Nicaragua", "Niger", "Nigeria",
  "Pakistan", "Palestine", "Panama", "Peru", "Philippines",
  "Russia", "Rwanda",
  "Saudi Arabia", "Senegal", "Sierra Leone", "Somalia", "South Sudan", "Sri Lanka", "Sudan", "Syria",
  "Tajikistan", "Togo", "Tunisia", "Turkey", "Turkmenistan",
  "Uganda", "Ukraine", "Uzbekistan",
  "Venezuela", "Vietnam",
  "Yemen",
  "Zimbabwe"
];

interface FolderIndexTabProps {
  userRole: string;
  openedDocsInSession: Record<string, string[]>; // Tracks file IDs loaded per neighbor in this session
}

export function FolderIndexTab({ userRole, openedDocsInSession }: FolderIndexTabProps) {
  const [folIndex, setFolIndex] = useState<IndexedFolder[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom Filter & Query states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseTypes, setSelectedCaseTypes] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [selectedTimeRange, setSelectedTimeRange] = useState('All'); // All, 30days, 6months, 1year, custom
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [excludeQuery, setExcludeQuery] = useState('');
  const [caseDropdownOpen, setCaseDropdownOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  
  const [availableCaseTypes, setAvailableCaseTypes] = useState<string[]>([
    "Asylum - Political Opinion",
    "Asylum - Particular Social Group",
    "Asylum - Religion",
    "Asylum - Race",
    "Asylum - Nationality",
    "Convention against Torture (CAT)",
    "Employment authorization (EAD)",
    "Appeal",
    "SIJS"
  ]);

  const fetchFolderIndex = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/folder-index');
      if (res.ok) {
        const d = await res.json();
        setFolIndex(d);
      }
      
      // Load custom dropdown option lists if any
      const dRes = await fetch('/api/settings/dropdowns');
      if (dRes.ok) {
        const dd = await dRes.json();
        if (dd.caseTypes) {
          setAvailableCaseTypes(dd.caseTypes);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFolderIndex();
  }, []);

  const handleReviewAction = async (intakeId: string) => {
    try {
      const reviewer = userRole === 'manager' ? 'Supervising Manager' : userRole === 'director' ? 'Program Director' : 'Lead Staff Lawyer';
      const res = await fetch(`/api/folder-index/review/${intakeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewedBy: reviewer })
      });

      if (res.ok) {
        fetchFolderIndex();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Get unique countries of origin for filter selection dropdown
  const uniqueCountries = ['All', ...Array.from(new Set(folIndex.map((f: any) => String(f.countryOfOrigin || 'Unknown'))))] as string[];

  const clientMatchesCaseType = (item: IndexedFolder, type: string) => {
    const grounds = item.asylumGrounds || [];
    const status = item.isRejectionOrRemoval || "None";
    const name = (item.fullName || "").toLowerCase();
    const statusLower = status.toLowerCase();
    
    // Parent matching
    if (type === "Asylum") {
      return grounds.length > 0 || statusLower.includes("asylum") || name.includes("asylum");
    }
    if (type === "Appeal") {
      return statusLower.includes("appeal") || name.includes("appeal");
    }
    if (type === "Denial") {
      return statusLower.includes("denial") || statusLower.includes("denied") || statusLower.includes("rejection") || statusLower.includes("rejected");
    }

    // Sub-option Asylum matching
    if (type === "Asylum - Political Opinion") {
      return grounds.some(g => g.toLowerCase().includes("political"));
    }
    if (type === "Asylum - Particular Social Group") {
      return grounds.some(g => g.toLowerCase().includes("social") || g.toLowerCase().includes("particular"));
    }
    if (type === "Asylum - Religion") {
      return grounds.some(g => g.toLowerCase().includes("religion") || g.toLowerCase().includes("religious"));
    }
    if (type === "Asylum - Race") {
      return grounds.some(g => g.toLowerCase().includes("race") || g.toLowerCase().includes("racial"));
    }
    if (type === "Asylum - Nationality") {
      return grounds.some(g => g.toLowerCase().includes("nationality"));
    }

    // Sub-option Appeal matching
    if (type === "Notice of Appeal") {
      return statusLower.includes("notice of appeal") || name.includes("notice of appeal") || (statusLower.includes("notice") && statusLower.includes("appeal"));
    }
    if (type === "Appeal") {
      return statusLower.includes("appeal") || name.includes("appeal");
    }
    if (type === "Rejection of Appeal") {
      return (statusLower.includes("rejection") && statusLower.includes("appeal")) || (statusLower.includes("rejected") && statusLower.includes("appeal"));
    }

    // Sub-option Denial matching
    if (type === "Denial of Asylum") {
      return (statusLower.includes("denial") || statusLower.includes("denied")) && statusLower.includes("asylum");
    }
    if (type === "Denial of EAD") {
      return (statusLower.includes("denial") || statusLower.includes("denied")) && (statusLower.includes("ead") || statusLower.includes("employment") || statusLower.includes("work"));
    }
    if (type === "Denial of Fee Waiver") {
      return (statusLower.includes("denial") || statusLower.includes("denied")) && (statusLower.includes("fee") || statusLower.includes("waiver"));
    }
    if (type === "Denial of Appeal") {
      return (statusLower.includes("denial") || statusLower.includes("denied")) && statusLower.includes("appeal");
    }
    if (type === "Denial of Change of Status") {
      return (statusLower.includes("denial") || statusLower.includes("denied")) && (statusLower.includes("change") || statusLower.includes("status"));
    }

    // Flat cases matching
    if (type === "Convention against Torture (CAT)") {
      return statusLower.includes("torture") || statusLower.includes("cat");
    }
    if (type === "Employment authorization (EAD)") {
      return statusLower.includes("employment") || statusLower.includes("ead") || name.includes("ead");
    }
    if (type === "SIJS") {
      return statusLower.includes("sijs") || statusLower.includes("juvenile") || name.includes("sijs");
    }
    
    return statusLower.includes(type.toLowerCase()) || grounds.some(g => g.toLowerCase().includes(type.toLowerCase()));
  };

  const handleToggleCaseType = (type: string) => {
    if (selectedCaseTypes.includes(type)) {
      // Toggle off
      const matchedGroup = CASE_TYPE_STRUCTURE.find(g => g.parent === type);
      if (matchedGroup) {
        // If high level parent, also remove all its child grounds
        setSelectedCaseTypes(selectedCaseTypes.filter(t => t !== type && !matchedGroup.subs.includes(t)));
      } else {
        setSelectedCaseTypes(selectedCaseTypes.filter(t => t !== type));
      }
    } else {
      // Toggle on
      setSelectedCaseTypes([...selectedCaseTypes, type]);
    }
  };

  const getActiveFilterTerms = () => {
    let activeTerms: string[] = [];
    CASE_TYPE_STRUCTURE.forEach(group => {
      const isParentSelected = selectedCaseTypes.includes(group.parent);
      if (isParentSelected) {
        const selectedSubs = group.subs.filter(sub => selectedCaseTypes.includes(sub));
        if (selectedSubs.length > 0) {
          activeTerms.push(...selectedSubs);
        } else {
          activeTerms.push(group.parent);
        }
      } else {
        const selectedSubs = group.subs.filter(sub => selectedCaseTypes.includes(sub));
        if (selectedSubs.length > 0) {
          activeTerms.push(...selectedSubs);
        }
      }
    });
    return activeTerms;
  };

  // Helper filter logic
  const filteredIndex = folIndex.filter(item => {
    // 1. Check general broad searchQuery against name, directory, origin and grounds
    const matchesSearch = !searchQuery ? true : (
      item.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.folderPath.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.countryOfOrigin || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.asylumGrounds || []).some(g => g.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    
    // 2. Check excluded terms/words constraints
    const excludesTerms = !excludeQuery ? false : (
      excludeQuery.split(',').map(s => s.trim().toLowerCase()).filter(Boolean).some(term => {
        return item.fullName.toLowerCase().includes(term) ||
               item.folderPath.toLowerCase().includes(term) ||
               (item.countryOfOrigin || "").toLowerCase().includes(term) ||
               (item.asylumGrounds || []).some(g => g.toLowerCase().includes(term));
      })
    );

    if (excludesTerms) return false;

    // 3. Multi-selection Case Types matching is OPTIONAL list (match any selected)
    const activeCaseFilters = getActiveFilterTerms();
    const matchesCaseTypes = activeCaseFilters.length === 0 || activeCaseFilters.some(type => clientMatchesCaseType(item, type));
    
    // 4. Country of origin filter match
    const matchesCountry = selectedCountry === 'All' || item.countryOfOrigin === selectedCountry;

    // 5. Custom Date / Preset timeframe range filter matching
    let matchesTime = true;
    const createdDate = new Date(item.createdAt);
    const now = new Date();
    const diffMs = now.getTime() - createdDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (selectedTimeRange === '30days') {
      matchesTime = diffDays <= 30;
    } else if (selectedTimeRange === '6months') {
      matchesTime = diffDays <= 180;
    } else if (selectedTimeRange === '1year') {
      matchesTime = diffDays <= 365;
    } else if (selectedTimeRange === 'custom') {
      const createdMs = createdDate.getTime();
      if (customStartDate) {
        const startMs = new Date(customStartDate + "T00:00:00").getTime();
        if (createdMs < startMs) matchesTime = false;
      }
      if (customEndDate) {
        const endMs = new Date(customEndDate + "T23:59:59").getTime();
        if (createdMs > endMs) matchesTime = false;
      }
    }

    return matchesSearch && matchesCaseTypes && matchesCountry && matchesTime;
  });

  return (
    <div className="p-6 space-y-6 text-xs font-mono">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-xs uppercase font-extrabold text-indigo-950 flex items-center gap-1.5">
            <Folder size={15} className="text-indigo-650" /> Designated Neighbor Folders Index
          </h3>
          <p className="text-xs opacity-60">Search, verify, and review index matching rules for Google Drive nested folders generated across East Harlem.</p>
        </div>
        <button
          onClick={fetchFolderIndex}
          className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-xs font-bold uppercase rounded bg-white shadow-sm transition-all"
        >
          🔄 Re-Scan Drive Directories
        </button>
      </div>

      {/* Query filters container */}
      <div className="border border-slate-200 p-4 rounded-lg bg-slate-500/5 space-y-4">
        <span className="text-xs uppercase font-extrabold text-indigo-950 flex items-center gap-1">
          <SlidersHorizontal size={13} /> Broad Search and Case Type Metadata Query Panel
        </span>

        {/* Search & Exclusion Bars (General Search above filters) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs uppercase font-extrabold text-indigo-950 block">🔍 General Search (Any Characteristic)</label>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded px-3 py-2 text-xs">
              <Search size={14} className="text-zinc-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, A-number, country of origin, grounds..."
                className="bg-transparent border-none outline-none w-full font-mono text-xs focus:ring-0"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase font-extrabold text-red-700 block">🛑 Multi-term Exclusion filter</label>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded px-3 py-2 text-xs">
              <AlertCircle size={14} className="text-red-400 shrink-0" />
              <input
                type="text"
                value={excludeQuery}
                onChange={(e) => setExcludeQuery(e.target.value)}
                placeholder="Skip cases matching specific words or terms (e.g. priority, EAD, Cuba)..."
                className="bg-transparent border-none outline-none w-full font-mono text-xs text-red-700 placeholder-red-300"
              />
            </div>
          </div>
        </div>

        {/* Detailed filters grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-200/50">
          
          {/* Case Type filters Multi-selector Dropdown Checklist */}
          <div className="space-y-1.5 relative md:col-span-1">
            <label className="text-xs uppercase font-extrabold text-slate-500 block">📂 Case Type Filters</label>
            
            <button
              type="button"
              onClick={() => setCaseDropdownOpen(!caseDropdownOpen)}
              className="w-full bg-white border border-slate-300 px-3 py-2 text-xs rounded uppercase font-bold cursor-pointer flex items-center justify-between transition-all hover:bg-slate-50 text-slate-800"
            >
              <span className="truncate pr-2">
                {selectedCaseTypes.length === 0 
                  ? "All case types" 
                  : `${selectedCaseTypes.length} Selected (${selectedCaseTypes.slice(0, 2).map(t => t.split(' ')[0]).join(', ')}${selectedCaseTypes.length > 2 ? '...' : ''})`
                }
              </span>
              <ChevronDown size={14} className={`text-slate-500 transition-transform duration-200 ${caseDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {caseDropdownOpen && (
              <>
                {/* Backdrop overlay for closing dropdown on touch/click outside */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setCaseDropdownOpen(false)}
                />
                
                {/* Checklist Dropdown container */}
                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-300 rounded-md shadow-lg z-20 p-2.5 max-h-[300px] overflow-y-auto space-y-1.5 font-mono text-slate-800">
                  <div className="flex items-center justify-between border-b pb-1.5 mb-1.5 text-xs font-extrabold text-slate-500 uppercase">
                    <span>Select Filter Types</span>
                    {selectedCaseTypes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCaseTypes([])}
                        className="text-red-605 text-red-600 hover:underline cursor-pointer lowercase font-normal italic"
                      >
                        clear
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-1.5">
                    {CASE_TYPE_STRUCTURE.map(group => {
                      const isParentSelected = selectedCaseTypes.includes(group.parent);
                      return (
                        <div key={group.parent} className="space-y-1 border-b border-slate-100 pb-1 last:border-0 last:pb-0">
                          {/* Parent option */}
                          <label 
                            className="flex items-center gap-2.5 cursor-pointer select-none text-xs p-1 hover:bg-slate-100 rounded transition-colors"
                          >
                            <input 
                              type="checkbox"
                              checked={isParentSelected}
                              onChange={() => handleToggleCaseType(group.parent)}
                              className="accent-indigo-650 h-4 w-4 cursor-pointer shrink-0"
                            />
                            <span className={isParentSelected ? 'font-bold text-indigo-950' : 'text-slate-700'}>
                              {group.parent}
                            </span>
                          </label>

                          {/* Render sub list options ONLY when option is selected (i.e. parent is checked) */}
                          {isParentSelected && group.subs.length > 0 && (
                            <div className="pl-4 border-l-2 border-indigo-200 ml-2.5 space-y-1 py-1 mt-0.5 bg-slate-50 rounded-r">
                              <span className="text-xs uppercase tracking-wider font-extrabold text-slate-400 block mb-1">Sub-Options</span>
                              {group.subs.map(subType => {
                                const isSubSelected = selectedCaseTypes.includes(subType);
                                return (
                                  <label 
                                    key={subType} 
                                    className="flex items-center gap-2 cursor-pointer select-none text-xs p-1 hover:bg-indigo-50 rounded transition-colors"
                                  >
                                    <input 
                                      type="checkbox"
                                      checked={isSubSelected}
                                      onChange={() => handleToggleCaseType(subType)}
                                      className="accent-indigo-500 h-3 w-3 cursor-pointer shrink-0"
                                    />
                                    <span className={isSubSelected ? 'font-bold text-indigo-900' : 'text-slate-600'}>
                                      {subType}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="border-t pt-2 mt-2 flex items-center justify-between">
                    <span className="text-xs opacity-50 italic">
                      * Multiselect active
                    </span>
                    <button
                      type="button"
                      onClick={() => setCaseDropdownOpen(false)}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-mono font-bold text-xs uppercase px-3 py-1 rounded cursor-pointer transition-all"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="text-[7.5px] opacity-50 italic">
              * Filters files matching any selected case type. Skip options to view all.
            </div>
          </div>

          {/* Country filter (Searchable Combobox) */}
          <div className="space-y-1.5 relative md:col-span-1">
            <label className="text-xs uppercase font-bold text-slate-505 block">Country of Origin</label>
            
            <button
              type="button"
              onClick={() => {
                setCountryDropdownOpen(!countryDropdownOpen);
                setCountryQuery('');
              }}
              className="w-full bg-white border border-slate-300 px-3 py-2 text-xs rounded uppercase font-bold cursor-pointer flex items-center justify-between transition-all hover:bg-slate-50 text-slate-800"
            >
              <span className="truncate pr-2">
                {selectedCountry === 'All' ? 'All Countries' : selectedCountry.toUpperCase()}
              </span>
              <ChevronDown size={14} className={`text-slate-500 transition-transform duration-200 ${countryDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {countryDropdownOpen && (
              <>
                {/* Backdrop overlay for closing dropdown on press/click outside */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setCountryDropdownOpen(false)}
                />
                
                {/* Checklist Dropdown container */}
                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-300 rounded-md shadow-lg z-20 p-2 flex flex-col max-h-[250px] font-mono text-slate-800">
                  {/* Country search input */}
                  <div className="mb-2 p-1 border-b pb-2 flex items-center gap-1.5 bg-slate-50 rounded">
                    <Search size={12} className="text-slate-400 shrink-0" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Type country name..."
                      value={countryQuery}
                      onChange={(e) => setCountryQuery(e.target.value)}
                      className="bg-transparent border-none outline-none w-full text-xs font-mono p-0.5 focus:ring-0 text-slate-800 placeholder-slate-400"
                    />
                    {countryQuery && (
                      <button 
                        type="button" 
                        onClick={() => setCountryQuery('')}
                        className="text-xs text-zinc-400 hover:text-zinc-650 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {/* Scrollable list part */}
                  <div className="overflow-y-auto space-y-1 flex-1 pr-1 max-h-[160px]">
                    {(() => {
                      const mergedCountriesList = Array.from(new Set([
                        'All',
                        ...uniqueCountries.filter(c => c !== 'All'),
                        ...ALL_COUNTRIES_LIST
                      ]));
                      const filteredList = mergedCountriesList.filter(c => 
                        c === 'All' || c.toLowerCase().includes(countryQuery.toLowerCase())
                      );

                      if (filteredList.length === 0) {
                        return (
                          <div className="text-xs text-zinc-400 italic text-center p-3">
                            No countries matched
                          </div>
                        );
                      }

                      return filteredList.map(c => {
                        const isSelected = selectedCountry === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelectedCountry(c);
                              setCountryDropdownOpen(false);
                            }}
                            className={`w-full text-left text-xs p-2 hover:bg-slate-100 rounded transition-colors uppercase font-bold flex items-center justify-between cursor-pointer ${
                              isSelected ? 'bg-indigo-50 text-indigo-900 border-l-2 border-indigo-600 pl-1.5' : 'text-slate-700'
                            }`}
                          >
                            <span>{c === 'All' ? '-- ALL COUNTRIES --' : c}</span>
                            {isSelected && <span className="text-indigo-650 text-xs">✓</span>}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Timeframe & Custom ranges */}
          <div className="space-y-2">
            <div className="space-y-1">
              <label className="text-xs uppercase font-bold text-slate-500 block">Age of Folder Creation</label>
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="w-full bg-white border border-slate-300 px-3 py-1.5 text-xs rounded uppercase font-bold cursor-pointer"
              >
                <option value="All">-- ALL TIMEFRAMES --</option>
                <option value="30days">Created within last 30 Days</option>
                <option value="6months">Created within last 6 Months</option>
                <option value="1year">Created within last Year</option>
                <option value="custom">-- CUSTOM TIME PERIOD --</option>
              </select>
            </div>

            {selectedTimeRange === 'custom' && (
              <div className="p-2 border border-slate-200 bg-white rounded space-y-1.5 shadow-sm">
                <span className="text-xs uppercase font-bold text-indigo-900 block">Custom Calendar Filter</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[7.5px] opacity-60 uppercase">Start Date:</span>
                    <input 
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded px-1 py-0.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[7.5px] opacity-60 uppercase">End Date:</span>
                    <input 
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded px-1 py-0.5 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-zinc-400 font-bold uppercase tracking-widest">
          Indexing Shared Drive...
        </div>
      ) : filteredIndex.length === 0 ? (
        <div className="border border-dashed border-slate-300 p-16 text-center text-zinc-400 italic bg-white rounded-lg">
          No directory records returned matching your structured query values.
        </div>
      ) : (
        <div className="relative font-mono">
          {/* Scroll Buttons for Mobile View (hidden on standard md+ screen size) */}
          <div className="md:hidden flex justify-end gap-2 mb-2 select-none">
            <button 
              type="button"
              onClick={() => {
                const el = document.getElementById("mobile-index-scroller");
                if (el) el.scrollBy({ left: -150, behavior: "smooth" });
              }}
              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-xs font-bold uppercase tracking-wider text-slate-700 cursor-pointer active:scale-95 transition-all"
            >
              ◀ Scroll Left
            </button>
            <button 
              type="button"
              onClick={() => {
                const el = document.getElementById("mobile-index-scroller");
                if (el) el.scrollBy({ left: 150, behavior: "smooth" });
              }}
              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-xs font-bold uppercase tracking-wider text-slate-700 cursor-pointer active:scale-95 transition-all"
            >
              Scroll Right ▶
            </button>
          </div>

          <div id="mobile-index-scroller" className="border border-slate-200 overflow-x-auto overflow-y-auto rounded bg-white max-h-[500px] scroll-smooth">
            <table className="w-full text-left border-collapse min-w-[750px]">
            <thead className="bg-slate-100 text-xs uppercase font-extrabold border-b border-slate-200 text-indigo-950 font-mono tracking-wide sticky top-0 bg-slate-50 select-none">
              <tr>
                <th className="p-3">Neighbor / Intake</th>
                <th className="p-3">Designated Google Drive Folder Path</th>
                <th className="p-3">Metadata Tags</th>
                <th className="p-3">Index Status</th>
                <th className="p-3 text-right">Action Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-[10.5px]">
              {filteredIndex.map(item => {
                const openedDocs = openedDocsInSession[item.intakeId] || [];
                const meetVerificationSecurityRule = openedDocs.length >= 2;

                return (
                  <tr key={item.intakeId} className="hover:bg-slate-500/5 transition-all">
                    <td className="p-3 font-bold text-slate-950 max-w-[150px] truncate">
                      {item.fullName}
                    </td>
                    <td className="p-3 font-mono text-xs text-[#2563eb] max-w-[250px] truncate" title={item.folderPath}>
                      📁 {item.folderPath}
                    </td>
                    <td className="p-3 space-y-1">
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[7.5px] bg-sky-50 text-sky-900 border border-sky-200 rounded px-1.5 font-bold uppercase leading-none py-0.5">Origin: {item.countryOfOrigin}</span>
                        {item.asylumGrounds.map(gr => (
                          <span key={gr} className="text-[7.5px] bg-purple-50 text-purple-900 border border-purple-200 rounded px-1.5 font-bold uppercase leading-none py-0.5">Ground: {gr}</span>
                        ))}
                      </div>
                      
                      {item.isRejectionOrRemoval !== "None" && (
                        <span className="text-xs tracking-tight bg-red-50 text-red-950 border border-red-250 rounded px-1.5 font-bold uppercase leading-none py-0.5 inline-block">
                          Status: {item.isRejectionOrRemoval}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      {item.reviewed ? (
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded border border-green-250 uppercase flex items-center gap-0.5 w-fit leading-none">
                            <CheckCircle size={10} /> Verified
                          </span>
                          <span className="text-[7.5px] text-zinc-400 block font-mono">
                            By {item.reviewedBy} at {new Date(item.reviewedAt).toLocaleDateString()}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-250 uppercase flex items-center gap-0.5 w-fit leading-none">
                          <Clock size={10} /> Pending Audit
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      {item.reviewed ? (
                        <span className="text-xs italic text-green-700 font-bold">✓ Index Completed</span>
                      ) : (
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleReviewAction(item.intakeId)}
                            disabled={!meetVerificationSecurityRule}
                            className={`px-3 py-1 font-extrabold text-xs uppercase tracking-wider rounded shadow-sm transition-all text-white cursor-pointer ${meetVerificationSecurityRule ? 'bg-indigo-650 hover:bg-indigo-700' : 'bg-slate-400 opacity-55 cursor-not-allowed'}`}
                          >
                            Verify & Match
                          </button>
                          
                          {!meetVerificationSecurityRule && (
                            <div className="text-[7.5px] text-red-600 font-semibold max-w-[190px] leading-tight flex items-start gap-1 justify-end font-mono">
                              <Lock size={10} className="shrink-0 mt-0.5 text-red-500" />
                              <span>Requires opening ≥ 2 files in this folder first (Current session: {openedDocs.length}/2)</span>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
