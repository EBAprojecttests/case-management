import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Type, 
  Hash, 
  Lock, 
  Unlock, 
  CheckCircle, 
  RotateCw, 
  Save, 
  Sparkles, 
  AlertCircle,
  Printer,
  FileText,
  BookOpen,
  Edit3,
  Table,
  CheckSquare,
  Globe,
  Clipboard,
  Check,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Trash2,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  tags: string[];
  status: string;
  extractedText: string;
  uniqueIdentifier: string;
  subjectHeading: string;
}

interface DocumentViewerProps {
  document: Document;
  clientRole: string; // 'volunteer' | 'lawyer' | 'manager'
  onClose: () => void;
  onUpdate: (updatedDoc: Partial<Document>) => void;
}

export function DocumentViewer({ document, clientRole, onClose, onUpdate }: DocumentViewerProps) {
  const [highlightDates, setHighlightDates] = useState(true);
  const [highlightHeading, setHighlightHeading] = useState(true);
  const [highlightUnique, setHighlightUnique] = useState(true);

  const [subjectInput, setSubjectInput] = useState(document.subjectHeading);
  const [uniqueInput, setUniqueInput] = useState(document.uniqueIdentifier);
  const [statusVal, setStatusVal] = useState(document.status);

  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [msgText, setMsgText] = useState("");

  const isAuthorizedToEditIdentity = clientRole === 'manager' || clientRole === 'lawyer';

  // --- MULTI-SELECTION & COPY PRESERVED FORMATTING SYSTEM STATES ---
  const [selectedLines, setSelectedLines] = useState<number[]>([]);
  const [copiedNotification, setCopiedNotification] = useState(false);

  // --- GOOGLE SUITE INTERFACE ACTIONS AND CELL MODELS ---
  const [viewerTab, setViewerTab] = useState<'ocr' | 'google-suite'>('ocr');
  const [suiteFile, setSuiteFile] = useState<'doc' | 'sheet' | 'form' | 'pdf'>('doc');
  const [googleDocText, setGoogleDocText] = useState(document.extractedText || "Subject Case Summary Brief...");
  
  // Custom spreadsheet model state (double-clickable editable sheet matrix!)
  const [sheetData, setSheetData] = useState<Record<string, string>>({
    "A1": "Matter Key", "B1": "Neighbor Name", "C1": "Country of Origin", "D1": "Asylum Grounds", "E1": "Review Level",
    "A2": document.id, "B2": "Garcia, Maria", "C2": "El Salvador", "D2": "Political Opinion", "E2": "TO_BE_AUDITED",
    "A3": "EST-892", "B3": "Hassan, Ahmed", "C3": "Egypt", "D3": "Religion (Coptic Branch)", "E3": "APPROVED",
    "A4": "EST-104", "B4": "Miller, David", "C4": "Colombia", "D4": "Particular Social Group", "E4": "PROCESSED"
  });
  const [activeCell, setActiveCell] = useState<string | null>(null);
  const [cellEditVal, setCellEditVal] = useState("");

  // Simulated Google Forms input model
  const [gFormInputs, setGFormInputs] = useState({
    lawyerEmail: "advocate@elbarrio.org",
    reviewStage: "secondary-clinical-audit",
    affidavitMatch: "true",
    courtDhsNotices: "true",
    legalNotes: "All vital papers parsed. Substantial evidence support."
  });
  const [gFormSubmitted, setGFormSubmitted] = useState(false);

  // G-Suite Comment Tracker
  const [gSuiteComments, setGSuiteComments] = useState<{ id: string; author: string; text: string; date: string }[]>([
    { id: "c1", author: "Lead Advocate", text: "Please verify if the A-Number in cell A2 matches their passport page exactly.", date: new Date().toLocaleDateString() }
  ]);
  const [newCommentVal, setNewCommentVal] = useState("");
  const [commentTemplates, setCommentTemplates] = useState<{ id: string; text: string }[]>([]);
  const [selectedCommentTemplate, setSelectedCommentTemplate] = useState("");

  // Spell and grammar alerts tracker
  const [spellAlerts, setSpellAlerts] = useState<{ id: string; original: string; suggested: string; type: string }[]>([
    { id: "s1", original: "oppinion", suggested: "opinion", type: "spelling" },
    { id: "s2", original: "Particular socialGroup", suggested: "Particular Social Group", type: "grammar" }
  ]);

  useEffect(() => {
    // Fetch comment templates from backend
    fetch('/api/comment-templates')
      .then(res => {
        if (res.ok) return res.json();
        return [];
      })
      .then(data => {
        setCommentTemplates(data);
      });
  }, []);

  const handlePostGSuiteComment = (presetText?: string) => {
    const textToPost = presetText || newCommentVal;
    if (!textToPost.trim()) return;

    const newComment = {
      id: Math.random().toString(36).substr(2, 9),
      author: clientRole === 'manager' ? "Supervising Manager" : clientRole === 'lawyer' ? "Lead Staff Lawyer" : "Case Advocate",
      text: textToPost,
      date: new Date().toLocaleDateString()
    };
    setGSuiteComments([...gSuiteComments, newComment]);
    if (!presetText) setNewCommentVal("");
  };

  // Selection copying & structure-preserving formatter
  const handleCopyPreservedFormatting = () => {
    if (selectedLines.length === 0) return;
    
    const lines = document.extractedText.split('\n');
    // Sort selected indices so text follows semantic sequence
    const sortedIndices = [...selectedLines].sort((a, b) => a - b);
    
    // Joint selected text blocks preserving structured line-wrapped spacing layout
    const formattedSelection = sortedIndices.map(idx => lines[idx]).join('\n');
    
    navigator.clipboard.writeText(formattedSelection).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2500);
    });
  };

  const handleSelectAllLines = () => {
    const lineCount = document.extractedText.split('\n').length;
    setSelectedLines(Array.from({ length: lineCount }, (_, i) => i));
  };

  // Highlight helper: dynamically takes text, finds matches for dates, subject list, unique numbers, and renders JSX
  const renderHighlightedText = () => {
    let rawText = document.extractedText || "";
    
    // Simple word segmenter that looks for identifiers
    const parts: React.ReactNode[] = [];
    let currentText = rawText;

    // Detect patterns in text
    const dateRegex = /(\b\d{1,2}\s+[A-Za-z]{3,10}\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b)/g;
    const uniqueRegex = /(\b[AN]-\d{3}-\d{3}-\d{3}\b|\b[AN]-\d{7,10}\b)/gi;
    
    // Make tokens of words and highlights
    const tokens: { text: string; mode: 'plain' | 'date' | 'unique' | 'heading' }[] = [];
    
    // For simplicity of highlight rendering, let's parse raw words
    const words = rawText.split(/(\s+)/);
    
    words.forEach((chunk, idx) => {
      // Check if matches unique ID
      if (highlightUnique && (chunk.match(uniqueRegex) || chunk === document.uniqueIdentifier)) {
        tokens.push({ text: chunk, mode: 'unique' });
      } else if (highlightDates && chunk.match(dateRegex)) {
        tokens.push({ text: chunk, mode: 'date' });
      } else {
        tokens.push({ text: chunk, mode: 'plain' });
      }
    });

    return (
      <div className="font-serif leading-relaxed text-sm whitespace-pre-wrap selection:bg-ink selection:text-bg">
        {tokens.map((token, idx) => {
          if (token.mode === 'unique') {
            return (
              <span 
                key={idx} 
                className="bg-amber-400/30 text-amber-900 border-b border-amber-500 font-mono font-bold px-1 py-0.5 rounded transition-all"
                title="Unique Identifying Number (A/N-Number)"
              >
                {token.text}
              </span>
            );
          }
          if (token.mode === 'date') {
            return (
              <span 
                key={idx} 
                className="bg-sky-400/30 text-sky-900 border-b border-sky-500 font-mono px-1 py-0.5 rounded transition-all"
                title="Detected OCR Legal Date"
              >
                {token.text}
              </span>
            );
          }
          return <span key={idx}>{token.text}</span>;
        })}
      </div>
    );
  };

  const handleApplyChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorText("");
    setMsgText("");

    try {
      const payload = {
        name: document.name,
        subjectHeading: subjectInput,
        uniqueIdentifier: uniqueInput,
        role: clientRole
      };

      const response = await fetch(`/api/documents/${document.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to update legal identifying details.");
      }

      const resData = await response.json();
      onUpdate({
        subjectHeading: subjectInput,
        uniqueIdentifier: uniqueInput,
        status: statusVal
      });
      setMsgText("Document records updated successfully.");
      setTimeout(() => setMsgText(""), 3000);
    } catch (err: any) {
      setErrorText(err.message || "Network validation failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-ink/75 backdrop-blur-md">
      <div className="bg-bg w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col border border-ink shadow-2xl">
        
        {/* Header */}
        <div className="border-b border-ink px-8 py-5 flex items-center justify-between bg-bg">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest opacity-60">Legal Aid Visual Document Reader | OCR OCR-A</span>
            <h2 className="text-xl font-serif italic font-medium">{document.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-ink/5 rounded-full transition-all">
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-[1.5fr_1fr]">
          
          {/* Left panel: Raw Scan View / G-Suite Workspace */}
          <div className="flex flex-col border-r border-ink bg-bg overflow-hidden p-4 space-y-3">
            
            {/* Primary Tab Headers */}
            <div className="flex border-b border-ink/15 text-[10px] uppercase font-bold">
              <button 
                onClick={() => setViewerTab('ocr')}
                className={`py-2 px-4 border-b-2 transition-all ${viewerTab === 'ocr' ? 'border-indigo-650 text-indigo-950 bg-indigo-50/20' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                🔎 OCR Line Selector & spacing copy
              </button>
              <button 
                onClick={() => setViewerTab('google-suite')}
                className={`py-2 px-4 border-b-2 transition-all flex items-center gap-1.5 ${viewerTab === 'google-suite' ? 'border-green-600 text-green-700 bg-green-50/10' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <Globe size={11} className="text-green-600" /> Embedded G-Suite Workspace Hub
              </button>
            </div>

            {/* IF BOTH ARE CONDITIONAL ON SIMULATED FULLSCREEN */}
            {viewerTab === 'ocr' ? (
              <div className="border border-ink flex-1 overflow-y-auto p-6 rounded bg-[#f7f6f5] relative shadow-inner">
                
                {/* Highlight Controls / Multi-Selection bar */}
                <div className="flex flex-wrap gap-2 mb-4 border-b border-ink/10 pb-3 sticky top-0 bg-[#f7f6f5] z-10 items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    <button 
                      onClick={() => setHighlightDates(!highlightDates)}
                      className={`flex items-center gap-1 px-2.5 py-0.5 text-[9px] uppercase font-bold border transition-all ${highlightDates ? 'bg-sky-400/20 text-sky-900 border-sky-400' : 'border-ink/10 opacity-50'}`}
                    >
                      <Calendar size={11} />
                      <span>Dates</span>
                    </button>
                    <button 
                      onClick={() => setHighlightUnique(!highlightUnique)}
                      className={`flex items-center gap-1 px-2.5 py-0.5 text-[9px] uppercase font-bold border transition-all ${highlightUnique ? 'bg-amber-400/20 text-amber-900 border-amber-400' : 'border-ink/10 opacity-50'}`}
                    >
                      <Hash size={11} />
                      <span>A-Numbers</span>
                    </button>
                    <button
                      onClick={handleSelectAllLines}
                      className="px-2.5 py-0.5 text-[9px] uppercase font-bold border border-ink/20 hover:bg-slate-200"
                    >
                      Select All
                    </button>
                    <button
                      onClick={() => setSelectedLines([])}
                      className="px-2.5 py-0.5 text-[9px] uppercase font-bold border border-ink/20 text-red-700 hover:bg-red-50"
                    >
                      Clear ({selectedLines.length})
                    </button>
                  </div>
                  <button 
                    onClick={() => {
                      const printWindow = window.open("", "_blank");
                      if (printWindow) {
                        printWindow.document.write(`
                          <html>
                            <head>
                              <title>Print - ${document.name}</title>
                              <style>
                                body { font-family: monospace; padding: 40px; color: #000; line-height: 1.6; }
                                .header { border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 24px; }
                                .title { font-size: 20px; font-weight: bold; margin: 0; }
                                .meta { font-size: 11px; color: #555; margin-top: 6px; }
                                .content { font-size: 13px; white-space: pre-wrap; }
                              </style>
                            </head>
                            <body>
                              <div class="header">
                                <h2 class="title">${document.name}</h2>
                                <div class="meta">Subject: ${subjectInput || 'N/A'} | Unique ID: ${uniqueInput || 'N/A'}</div>
                              </div>
                              <div class="content">${document.extractedText}</div>
                              <script>
                                window.onload = function() {
                                  window.print();
                                  setTimeout(function() { window.close(); }, 500);
                                };
                              </script>
                            </body>
                          </html>
                        `);
                        printWindow.document.close();
                      } else {
                        window.print();
                      }
                    }}
                    className="flex items-center gap-1 px-2 py-0.5 text-[9px] uppercase font-bold border border-ink hover:bg-ink hover:text-bg transition-all bg-bg text-ink"
                  >
                    <Printer size={11} />
                    <span>Print</span>
                  </button>
                </div>

                {/* Selection floating action bar */}
                {selectedLines.length > 0 && (
                  <div className="mb-4 p-2.5 bg-indigo-50 border-l-4 border-indigo-650 text-indigo-950 flex items-center justify-between rounded shadow-sm">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-extrabold block">✨ {selectedLines.length} Line Selection Layer Active</span>
                      <span className="text-[8.5px] opacity-70 block font-sans">Multi-selection preserved via Ctrl/⌘-Cmd. Ready to load into Word/Google Docs.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={handleCopyPreservedFormatting}
                        className="px-3 py-1 bg-indigo-650 text-white rounded text-[9.5px] font-bold uppercase transition-all flex items-center gap-1 hover:bg-indigo-750"
                      >
                        {copiedNotification ? <Check size={11} /> : <Clipboard size={11} />}
                        <span>{copiedNotification ? "Copied!" : "Form Copy"}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Intersective lines visual representation */}
                <div className="space-y-1">
                  <p className="text-[9px] opacity-50 italic mb-2 font-sans">
                    💡 Click a line block below to select. Press & hold the `Ctrl` label (or `⌘ Cmd` on Mac) to chain random lines cleanly.
                  </p>
                  
                  <div className="space-y-0.5 text-xs font-mono">
                    {(document.extractedText || "No readable content found.").split('\n').map((lineVal, idx) => {
                      const isSelected = selectedLines.includes(idx);
                      return (
                        <div 
                          key={idx}
                          role="button"
                          onClick={(e) => {
                            const isChained = e.ctrlKey || e.metaKey || e.shiftKey;
                            if (isChained) {
                              if (selectedLines.includes(idx)) {
                                setSelectedLines(selectedLines.filter(i => i !== idx));
                              } else {
                                setSelectedLines([...selectedLines, idx]);
                              }
                            } else {
                              setSelectedLines([idx]);
                            }
                          }}
                          className={`group flex items-start gap-3 py-0.5 px-2 rounded cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-indigo-600/15 border-l-2 border-indigo-650 text-indigo-950 font-semibold pl-1.5' 
                              : 'hover:bg-slate-200/50'
                          }`}
                        >
                          <span className="opacity-30 select-none text-[8px] font-sans w-5 text-right mt-0.5">{idx + 1}</span>
                          <span className="flex-1 whitespace-pre-wrap select-text leading-relaxed tracking-wide">{lineVal || ' '}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            ) : (
              // Embedded Google Suite Simulator Hub
              <div className="flex-1 flex flex-col border border-ink rounded bg-slate-100 overflow-hidden relative">
                
                {/* G-Suite Top Panel Options & Embed selector */}
                <div className="bg-white border-b border-ink/15 p-2 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase">
                    <button 
                      onClick={() => setSuiteFile('doc')}
                      className={`px-2 py-1 rounded transition-all ${suiteFile === 'doc' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-150 text-slate-700'}`}
                    >
                      📄 Google Docs (Advocacy template)
                    </button>
                    <button 
                      onClick={() => setSuiteFile('sheet')}
                      className={`px-2 py-1 rounded transition-all ${suiteFile === 'sheet' ? 'bg-green-600 text-white shadow-sm' : 'hover:bg-slate-150 text-slate-700'}`}
                    >
                      📊 Google Sheets (Track)
                    </button>
                    <button 
                      onClick={() => setSuiteFile('form')}
                      className={`px-2 py-1 rounded transition-all ${suiteFile === 'form' ? 'bg-purple-600 text-white shadow-sm' : 'hover:bg-slate-150 text-slate-700'}`}
                    >
                      📝 Google Forms
                    </button>
                    <button 
                      onClick={() => setSuiteFile('pdf')}
                      className={`px-2 py-1 rounded transition-all ${suiteFile === 'pdf' ? 'bg-red-600 text-white shadow-sm' : 'hover:bg-slate-150 text-slate-700'}`}
                    >
                      📕 PDF Tool (Format Layer)
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Standalone Browser Tab opener */}
                    <button 
                      onClick={() => {
                        const win = window.open('', '_blank');
                        if (win) {
                          win.document.write(`
                            <html>
                              <head>
                                <title>Google Suite - Unified Working Tab</title>
                                <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                              </head>
                              <body class="bg-slate-100 p-8 font-serif text-slate-900 leading-normal">
                                <div class="max-w-4xl mx-auto bg-white p-12 border border-slate-300 shadow-lg min-h-screen">
                                  <div class="border-b-2 border-blue-600 pb-4 mb-6">
                                    <h1 class="text-3xl font-bold tracking-tight">Google Workplace Live Interface</h1>
                                    <p class="text-sm text-slate-500 uppercase tracking-wider mt-1">EST-Barrio Neighbor Vault Registry Connection</p>
                                  </div>
                                  <div class="space-y-4">
                                    <h3 class="text-xl font-bold font-sans">Active Document: ${document.name}</h3>
                                    <p class="whitespace-pre-wrap font-mono bg-slate-50 p-6 border text-xs text-slate-700 rounded">${googleDocText}</p>
                                  </div>
                                </div>
                              </body>
                            </html>
                          `);
                          win.document.close();
                        }
                      }}
                      className="px-2 py-1 border border-slate-300 hover:bg-slate-50 rounded bg-white text-[9px] uppercase font-bold flex items-center gap-1"
                      title="Open as real browser tab in a separate window"
                    >
                      <Globe size={11} className="text-indigo-650" />
                      <span>New Tab</span>
                    </button>

                    {/* Simulated Fullscreen View toggle */}
                    <button
                      onClick={() => {
                        const docDiv = window.document.getElementById('doc-gsuite-viewport');
                        if (docDiv) {
                          if (!window.document.fullscreenElement) {
                            docDiv.requestFullscreen?.().catch(e => console.log(e));
                          } else {
                            window.document.exitFullscreen?.();
                          }
                        }
                      }}
                      className="px-2.5 py-1 bg-indigo-650 text-white rounded text-[9px] uppercase font-extrabold flex items-center gap-1 hover:bg-indigo-750"
                    >
                      <Maximize2 size={10} />
                      <span>Work Fullscreen</span>
                    </button>
                  </div>
                </div>

                {/* Main viewport frame */}
                <div id="doc-gsuite-viewport" className="flex-1 flex overflow-hidden bg-slate-150 p-4 relative">
                  
                  {/* Exit Fullscreen button (only rendered index container if in fullscreen or simulated) */}
                  <div className="absolute top-2 right-4 z-50 pointer-events-auto opacity-0 hover:opacity-100 transition-opacity bg-red-600 rounded text-white px-3 py-1 text-[10px] uppercase font-extrabold flex items-center gap-1 shadow cursor-pointer"
                       onClick={() => window.document.exitFullscreen?.()}
                       title="Exit real full-screen mode"
                  >
                    <Minimize2 size={11} />
                    <span>Exit Fullscreen</span>
                  </div>

                  {/* LEFT: Tab Inner Content */}
                  <div className="flex-1 overflow-y-auto bg-white rounded shadow border border-slate-300/60 p-6 flex flex-col justify-between max-h-[460px] relative">
                    
                    {/* Google Doc Mode */}
                    {suiteFile === 'doc' && (
                      <div className="space-y-4 flex-1 flex flex-col">
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                          <div className="flex items-center gap-1.5 text-blue-800 font-sans">
                            <FileText size={15} />
                            <span className="text-[11px] font-bold">Google Docs Editorial Board</span>
                          </div>
                          <span className="text-[8px] bg-blue-100 text-blue-700 px-1 rounded uppercase font-bold font-mono">Spellcheck Active</span>
                        </div>
                        
                        {/* Interactive edit text area with browser spellcheck active */}
                        <div className="flex-1 relative">
                          <textarea 
                            spellcheck={true}
                            value={googleDocText}
                            onChange={(e) => setGoogleDocText(e.target.value)}
                            className="w-full h-[220px] p-4 bg-white border border-slate-200 outline-none text-xs text-slate-800 leading-relaxed font-serif resize-none focus:ring-1 focus:ring-blue-500 shadow-inner rounded"
                            placeholder="Draft neighbor summaries here..."
                          />

                          {/* Neighbor-side grammar highlighting assistant list */}
                          <div className="mt-2.5 p-2 bg-amber-50 border border-amber-200 rounded space-y-1.5 text-[10px] font-sans">
                            <span className="font-bold text-amber-900 flex items-center gap-1">
                              <Sparkles size={11} /> Inline Proofreading suggestions:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {spellAlerts.map(alert => (
                                <button 
                                  key={alert.id}
                                  type="button"
                                  onClick={() => {
                                    setGoogleDocText(prev => prev.replace(alert.original, alert.suggested));
                                    setSpellAlerts(spellAlerts.filter(s => s.id !== alert.id));
                                  }}
                                  className="bg-white border border-amber-300 px-2 py-0.5 rounded text-amber-950 font-mono hover:bg-amber-100 transition-all flex items-center gap-1.5"
                                >
                                  <span>Replace "{alert.original}"</span>
                                  <span>➡️</span>
                                  <span className="underline font-bold text-green-700">"{alert.suggested}"</span>
                                </button>
                              ))}
                              {spellAlerts.length === 0 && (
                                <span className="text-green-700 italic">✓ No pending parsing alerts. Layout fits Barrio requirements.</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Google Sheets tracker simulation */}
                    {suiteFile === 'sheet' && (
                      <div className="space-y-3 flex-1 flex flex-col">
                        <div className="flex items-center justify-between border-b border-green-100 pb-1.5">
                          <div className="flex items-center gap-1.5 text-green-800 font-sans">
                            <Table size={15} />
                            <span className="text-[11px] font-bold">EST-Barrio Neighbor Indexing spreadsheet</span>
                          </div>
                          <span className="text-[8px] text-green-700 bg-green-100 px-1 rounded uppercase font-bold">Autosave: Cloud Connected</span>
                        </div>

                        {/* Interactive spreadsheet grid */}
                        <div className="border border-slate-200 overflow-x-auto rounded bg-slate-50 flex-1">
                          <table className="w-full text-left text-[10px] font-mono border-collapse bg-white">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 select-none">
                                <th className="p-1.5 border border-slate-200 text-center uppercase w-10">Col/Row</th>
                                <th className="p-1.5 border border-slate-200">A</th>
                                <th className="p-1.5 border border-slate-200">B</th>
                                <th className="p-1.5 border border-slate-200">C</th>
                                <th className="p-1.5 border border-slate-200">D</th>
                                <th className="p-1.5 border border-slate-200">E</th>
                              </tr>
                            </thead>
                            <tbody>
                              {["1", "2", "3", "4"].map(row => (
                                <tr key={row}>
                                  <td className="p-1 border border-slate-200 bg-slate-100 text-center select-none font-bold text-slate-600">{row}</td>
                                  {["A", "B", "C", "D", "E"].map(col => {
                                    const cellId = `${col}${row}`;
                                    const value = sheetData[cellId] || "";
                                    const isEditing = activeCell === cellId;
                                    return (
                                      <td 
                                        key={col} 
                                        className="p-1 border border-slate-200 cursor-double-click max-w-[110px] truncate"
                                        onClick={() => {
                                          setActiveCell(cellId);
                                          setCellEditVal(value);
                                        }}
                                      >
                                        {isEditing ? (
                                          <input 
                                            type="text"
                                            value={cellEditVal}
                                            onChange={(e) => setCellEditVal(e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                setSheetData({ ...sheetData, [cellId]: cellEditVal });
                                                setActiveCell(null);
                                              }
                                            }}
                                            onBlur={() => {
                                              setSheetData({ ...sheetData, [cellId]: cellEditVal });
                                              setActiveCell(null);
                                            }}
                                            autoFocus
                                            className="w-full text-[9px] px-1 py-0 border-none outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                                          />
                                        ) : (
                                          <span className={row === "1" ? "font-bold text-indigo-900" : ""}>{value}</span>
                                        )}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-[8.5px] italic text-slate-400 font-sans block">
                          * Click on any cell block above to simulate live Excel/Sheets modifications. Press `Enter` to finalize values.
                        </p>
                      </div>
                    )}

                    {/* Google Form portal */}
                    {suiteFile === 'form' && (
                      <div className="space-y-4 flex-1">
                        <div className="bg-purple-800 text-white p-4 rounded space-y-1">
                          <h4 className="text-xs uppercase font-extrabold tracking-wider">Secondary Audits Google Forms Feed</h4>
                          <p className="text-[8.5px] opacity-85">Submit secondary checklist decisions directly into active MongoDB state pools.</p>
                        </div>
                        
                        {gFormSubmitted ? (
                          <div className="p-8 text-center bg-purple-50 text-purple-700 border border-purple-200 rounded font-sans space-y-2">
                            <span className="text-lgblock">✓ Response Registered</span>
                            <p className="text-[10px] text-purple-900">Your audit checklist submission was recorded inside index sheets. Ready to audit next file.</p>
                            <button 
                              onClick={() => setGFormSubmitted(false)}
                              className="px-3 py-1 bg-purple-800 text-white text-[9px] uppercase font-bold rounded"
                            >
                              New Response
                            </button>
                          </div>
                        ) : (
                          <form 
                            onSubmit={(e) => { e.preventDefault(); setGFormSubmitted(true); }}
                            className="space-y-3 font-sans text-[10px]"
                          >
                            <div className="space-y-1">
                              <span className="font-bold text-slate-700 block">Reviewer Professional Email:</span>
                              <input 
                                type="email"
                                spellcheck={false}
                                value={gFormInputs.lawyerEmail}
                                onChange={(e) => setGFormInputs({ ...gFormInputs, lawyerEmail: e.target.value })}
                                className="w-full border-b border-slate-300 p-1 text-[10px] focus:outline-none focus:border-purple-600"
                                required
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <span className="font-bold text-slate-700 block">Identified Review Stage:</span>
                              <select 
                                value={gFormInputs.reviewStage}
                                onChange={(e) => setGFormInputs({ ...gFormInputs, reviewStage: e.target.value })}
                                className="w-full bg-slate-50 border p-1 border-slate-200 focus:outline-none"
                              >
                                <option value="intake-stage">Intake - Initial Screening</option>
                                <option value="secondary-clinical-audit">Clinical - Secondary Audit Layer</option>
                                <option value="director-signature">Director Final Approval sign-off</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <span className="font-bold text-slate-700 block">Legal Reviewing Insights:</span>
                              <textarea 
                                spellcheck={true}
                                value={gFormInputs.legalNotes}
                                onChange={(e) => setGFormInputs({ ...gFormInputs, legalNotes: e.target.value })}
                                className="w-full border p-1 text-[10px]"
                                rows={2}
                              />
                            </div>

                            <button 
                              type="submit"
                              className="w-full py-1.5 bg-purple-800 text-white text-[9px] uppercase font-bold tracking-widest rounded"
                            >
                              Submit Google Forms Response
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* PDF Format Tool representation */}
                    {suiteFile === 'pdf' && (
                      <div className="space-y-4 flex-1 text-center">
                        <div className="flex items-center justify-between border-b border-red-150 pb-2 text-left">
                          <span className="text-[11px] font-bold text-red-800">Mock Interactive Adobe PDF Canvas</span>
                          <span className="text-[8px] bg-red-100 text-red-600 px-1 rounded uppercase font-mono">Layer 1.0</span>
                        </div>
                        <div className="border border-dashed border-red-350 p-12 bg-red-500/5 text-slate-600 italic rounded">
                          <p className="text-[10px]">Simulated PDF Canvas rendered perfectly at layout parameters.</p>
                          <p className="text-[8.5px] opacity-75 mt-1">Multi-selection line highlighter system loaded on the 'OCR Line Selector' tab provides native clipboard access with formatting preserved!</p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* RIGHT: Professional lawyer comment panel with template lookup */}
                  <div className="w-48 bg-slate-50 border-l border-slate-300 p-3 h-[460px] flex flex-col justify-between font-sans">
                    
                    <div className="space-y-3 flex-1 flex flex-col overflow-hidden">
                      <span className="text-[9px] uppercase font-extrabold text-blue-900 border-b pb-1 flex items-center gap-1">
                        <MessageSquare size={12} /> Lawyer Comments
                      </span>
                      
                      {/* Comments stream */}
                      <div className="flex-1 overflow-y-auto space-y-2 max-h-[220px]">
                        {gSuiteComments.map(comment => (
                          <div key={comment.id} className="p-2 border border-slate-200 bg-white rounded text-[9.5px]">
                            <div className="flex justify-between items-center opacity-65 mb-1 font-mono text-[8px]">
                              <span>{comment.author}</span>
                              <span>{comment.date}</span>
                            </div>
                            <p className="text-slate-800 leading-normal">{comment.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Templates insertion dropdown */}
                      <div className="space-y-1 mt-2 pt-2 border-t border-slate-200">
                        <span className="text-[8px] uppercase font-bold text-slate-500 block">📂 Use Comment Template:</span>
                        <select 
                          value={selectedCommentTemplate}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedCommentTemplate(val);
                            if (val) {
                              handlePostGSuiteComment(val);
                              setSelectedCommentTemplate("");
                            }
                          }}
                          className="w-full text-[9px] bg-white border border-slate-300 p-1 rounded font-sans focus:outline-none"
                        >
                          <option value="">-- Choose Template --</option>
                          <option value="Verify identifying documentation and signature match.">Verify signature match</option>
                          <option value="A-Number is missing or formatted incorrectly. Please review.">A-Number validation needed</option>
                          <option value="Neighbor is eligible for Expedited Asylum Procedure. Priority file.">Asylum proced eligibility</option>
                          {commentTemplates.map(t => (
                            <option key={t.id} value={t.text}>{t.text.substring(0, 32)}...</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Comment post form */}
                    <div className="space-y-1.5 pt-2 border-t mt-2">
                      <input 
                        type="text"
                        spellcheck={true}
                        value={newCommentVal}
                        onChange={(e) => setNewCommentVal(e.target.value)}
                        placeholder="Type lawyer comment..."
                        className="w-full bg-white border border-slate-300 px-2 py-1 rounded text-[10px] focus:outline-none"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handlePostGSuiteComment();
                        }}
                      />
                      <button 
                        onClick={() => handlePostGSuiteComment()}
                        className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase rounded text-[8.5px]"
                      >
                        Add Comment
                      </button>
                    </div>

                  </div>

                </div>

              </div>
            )}

          </div>

          {/* Right panel: Meta extraction editor */}
          <div className="overflow-y-auto p-8 bg-bg flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h4 className="col-header border-b border-ink/10 pb-2 mb-4">OCR Extracted Entities</h4>
                <div className="p-4 bg-ink/5 border border-ink/10 rounded space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="opacity-60 text-[10px] uppercase">File Primary Category:</span>
                    <span className="font-bold underline">{document.type}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="opacity-60 text-[10px] uppercase">Unique System Code:</span>
                    <span className="bg-ink text-bg px-1 rounded text-[10px]">{document.id}</span>
                  </div>
                </div>
              </div>

              {/* Metadata Form */}
              <form onSubmit={handleApplyChanges} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold mb-1.5">Subject Heading / Document Title</label>
                  <input 
                    type="text" 
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono focus:outline-none"
                    placeholder="e.g. PASSPORT OR DECLARATION"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] uppercase font-bold">Unique Identifier (A or N Number)</label>
                    {isAuthorizedToEditIdentity ? (
                      <span className="text-[8px] uppercase font-bold text-green-600 bg-green-500/10 px-1 rounded flex items-center gap-1">
                        <Unlock size={8} /> Editable (Manager)
                      </span>
                    ) : (
                      <span className="text-[8px] uppercase font-bold text-red-600 bg-red-500/10 px-1 rounded flex items-center gap-1">
                        <Lock size={8} /> Read Only / Locked
                      </span>
                    )}
                  </div>
                  
                  <div className="relative">
                    <input 
                      type="text" 
                      value={uniqueInput}
                      onChange={(e) => setUniqueInput(e.target.value)}
                      disabled={!isAuthorizedToEditIdentity}
                      className={`w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono focus:outline-none uppercase ${!isAuthorizedToEditIdentity ? 'bg-ink/10 text-ink/40 border-ink/10 cursor-not-allowed' : ''}`}
                      placeholder="e.g. A-123-456-789"
                    />
                    {!isAuthorizedToEditIdentity && (
                      <Lock size={12} className="absolute right-3 top-3 opacity-40 text-ink" />
                    )}
                  </div>
                  {!isAuthorizedToEditIdentity && (
                    <p className="text-[9px] text-red-500 italic mt-1 font-mono">
                      * Only Managers / Lawyers are authorized to override main case identification codes.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold mb-1.5">Review Queue Status</label>
                  <select 
                    value={statusVal}
                    onChange={(e) => setStatusVal(e.target.value)}
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono focus:outline-none"
                  >
                    <option value="to_be_reviewed">To Be Reviewed</option>
                    <option value="processed">Processed / Approved</option>
                    <option value="to_be_mailed">To Be Mailed</option>
                  </select>
                </div>

                {errorText && (
                  <div className="p-3 bg-red-500/5 border border-red-500 text-red-500 text-xs font-mono flex items-center gap-2">
                    <AlertCircle size={14} />
                    <span>{errorText}</span>
                  </div>
                )}

                {msgText && (
                  <div className="p-3 bg-green-500/5 border border-green-500 text-green-600 text-xs font-mono flex items-center gap-2">
                    <CheckCircle size={14} />
                    <span>{msgText}</span>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={saving}
                  className="w-full bg-ink text-bg uppercase font-mono py-2 text-xs font-bold tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{saving ? 'Saving updates...' : 'Commit Document Settings'}</span>
                </button>
              </form>
            </div>

            {/* Quick action info panel */}
            <div className="mt-8 border-t border-ink/10 pt-4">
              <div className="text-[9px] uppercase font-mono opacity-50 flex items-center gap-1.5">
                <CheckCircle size={12} className="text-green-600" />
                <span>Digitisation & System Mapping Complete</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
