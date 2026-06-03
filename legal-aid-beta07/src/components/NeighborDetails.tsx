import React, { useState, useEffect } from 'react';
import { useToast, ConfirmDialog } from './Toast';
import { 
  ArrowLeft, 
  FileText, 
  Folder, 
  Clock, 
  ExternalLink, 
  Plus, 
  Tag, 
  Merge, 
  Scissors, 
  Edit3,
  Download,
  Trash2,
  AlertCircle,
  Sparkles,
  Search,
  Eye,
  CheckCircle,
  HelpCircle,
  Lock,
  Unlock,
  Key,
  BookOpen,
  User,
  CheckSquare,
  Square,
  Layers,
  Send,
  FileCheck,
  Languages,
  UserCheck,
  Printer,
  ChevronDown,
  ChevronUp,
  Copy} from 'lucide-react';
import { format } from 'date-fns';
import { DocumentViewer } from './DocumentViewer';

interface Neighbor {
  id: string;
  fullName: string;
  dateOfBirth: string;
  currentAddress: string;
  phone: string;
  email: string;
  whatsapp: string;
  emergencyContact: string;
  preferredLanguage: string;
  otherLanguages: string;
  needLegalAssistance: string;
  hadUSLawyer: string;
  howHeard: string;
  countryOfOrigin: string;
  aNumber: string;
  hasAppointment: string;
  dateOfEntry: string;
  asylumCategories: string[];
  otherServices: string;
  isGuestIntake: boolean;
  additionalNotes: string;
  status: 'open' | 'pending' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  driveFolderId?: string;
  relationshipStatus?: string;
  otherRelationshipStatus?: string;
  socialServicesHelpCategory?: string;
  otherSocialServicesHelp?: string;
  whatsappPhone?: string;
}

interface Document {
  id: string;
  intakeId: string;
  name: string;
  type: string;
  tags: string[];
  status: string;
  createdAt: string;
  extractedText: string;
  uniqueIdentifier: string;
  subjectHeading: string;
}

interface ProcessNote {
  id: string;
  intakeId: string;
  author: string;
  authorRole: string;
  date: string;
  gleanedInfo: string;
  done: string;
  remains: string;
  nextUserNotes: string;
}

interface ChecklistItem {
  id: string;
  intakeId: string;
  label: string;
  completed: boolean;
  completedBy: string;
  completedAt: string;
}

interface TaskItem {
  id: string;
  intakeId: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  status: 'todo' | 'in_progress' | 'completed';
  instructionFileLink: string;
  description: string;
  createdAt: string;
}

interface MasterTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  instructionFolderLink: string;
}

interface ClonedTemplate {
  id: string;
  intakeId: string;
  templateId: string;
  name: string;
  content: string;
  lastEditedBy: string;
  lastEditedAt: string;
}

interface ClientDetailsProps {
  neighborId: string;
  userRole: string; // 'manager' | 'lawyer' | 'director' | 'volunteer-manager' | 'content-manager' | 'contributor' | 'viewer'
  onBack: () => void;
  onRefreshIntakes: () => void;
  openedDocsInSession?: Record<string, string[]>;
  setOpenedDocsInSession?: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
}

export function NeighborDetails({ 
  neighborId, 
  userRole, 
  onBack, 
  onRefreshIntakes,
  openedDocsInSession = {},
  setOpenedDocsInSession
}: ClientDetailsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'docs' | 'templates' | 'notes' | 'tasks' | 'checklist'>('docs');
  const [neighbor, setClient] = useState<Neighbor | null>(null);
  
  // Data lists loaded from Backend APIs
  const [documents, setDocuments] = useState<Document[]>([]);
  const [processNotes, setProcessNotes] = useState<ProcessNote[]>([]);
  const [taskList, setTaskList] = useState<TaskItem[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [masterTemplates, setMasterTemplates] = useState<MasterTemplate[]>([]);
  const [neighborTemplates, setNeighborTemplates] = useState<ClonedTemplate[]>([]);
  const { success: toastSuccess, error: toastError } = useToast();
  const [loading, setLoading] = useState(true);
  const [aNumberRevealed, setANumberRevealed] = useState(false);
  const [error, setError] = useState("");

  // Role permissions checking helpers (Matches Google Shared Drive tiers)
  const isManagerTier = userRole === 'manager' || userRole === 'lawyer' || userRole === 'director' || userRole === 'volunteer-manager';
  const isContentManagerTier = isManagerTier || userRole === 'content-manager';
  const isContributorTier = isContentManagerTier || userRole === 'contributor';
  const isViewerTier = userRole === 'viewer';

  const maskANumber = (num: string) => {
    if (!num) return "UNASSIGNED";
    const parts = num.split('-');
    if (parts.length >= 3) {
      return `${parts[0]}-${parts[1].substring(0, 1)}**-***`;
    }
    if (num.length > 5) {
      return `${num.substring(0, 4)}*** [PRIVACY SHIELDED]`;
    }
    return "*****";
  };

  // Modal / Dialog / Overlay States
  const [activeViewDoc, setActiveViewDoc] = useState<Document | null>(null);

  const handleOpenDoc = (doc: Document) => {
    setActiveViewDoc(doc);
    if (setOpenedDocsInSession && neighborId) {
      setOpenedDocsInSession(prev => {
        const openedList = prev[neighborId] || [];
        if (!openedList.includes(doc.id)) {
          return {
            ...prev,
            [neighborId]: [...openedList, doc.id]
          };
        }
        return prev;
      });
    }
  };
  const [showAddDocForm, setShowAddDocForm] = useState(false);
  const [showAddNoteForm, setShowAddNoteForm] = useState(false);
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [templateSearchQuery, setTemplateSearchQuery] = useState("");
  const [masterBankCollapsed, setMasterBankCollapsed] = useState(false);

  // Template Editor Active States (Allows inline drafts editing)
  const [editingDraft, setEditingDraft] = useState<ClonedTemplate | null>(null);
  const [draftContent, setDraftContent] = useState("");
  const [draftName, setDraftName] = useState("");
  const [templateInstructUrl, setTemplateInstructUrl] = useState("");

  // Translate Active Sandbox panel
  const [translateText, setTranslateText] = useState("");
  const [translateOutput, setTranslateOutput] = useState("");
  const [translateTargetLang, setTranslateTargetLang] = useState("Spanish");
  const [translating, setTranslating] = useState(false);

  // New Document Upload inputs
  const [newDocName, setNewDocName] = useState("");
  const [newDocType, setNewDocType] = useState("PDF");
  const [newDocTags, setNewDocTags] = useState("Evidence");
  const [newDocTextPrompt, setNewDocTextPrompt] = useState("");
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrPreview, setOcrPreview] = useState<{
    uniqueIdentifier: string;
    subjectHeading: string;
    dates: string[];
  } | null>(null);

  // New Note inputs
  const [newNoteGlean, setNewNoteGlean] = useState("");
  const [newNoteDone, setNewNoteDone] = useState("");
  const [newNoteRemains, setNewNoteRemains] = useState("");
  const [newNoteNext, setNewNoteNext] = useState("");

  // New Task inputs
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskInstructUrl, setNewTaskInstructUrl] = useState("No Linked File");

  // Custom Checklist item input
  const [newCheckText, setNewCheckText] = useState("");

  // Neighbor A-Number override identity input
  const [editIdentityState, setEditIdentityState] = useState(false);
  const [editedANumber, setEditedANumber] = useState("");
  const [identityError, setIdentityError] = useState("");
  const [identitySuccess, setIdentitySuccess] = useState("");

  useEffect(() => {
    fetchClientData();
  }, [neighborId]);

  const fetchClientData = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Fetch Neighbor profile
      const clientRes = await fetch('/api/intakes');
      if (!clientRes.ok) throw new Error("Could not retrieve organizational case catalogs.");
      const intakes: Neighbor[] = await clientRes.json();
      const match = intakes.find(x => x.id === neighborId);
      if (!match) throw new Error("Selected neighbor matter was not found.");
      setClient(match);
      setEditedANumber(match.aNumber || "");

      // 2. Fetch associated documents
      const docsRes = await fetch(`/api/intakes/${neighborId}/documents`);
      if (docsRes.ok) setDocuments(await docsRes.json());

      // 3. Fetch process notes
      const notesRes = await fetch(`/api/intakes/${neighborId}/notes`);
      if (notesRes.ok) setProcessNotes(await notesRes.json());

      // 4. Fetch tasks
      const tasksRes = await fetch(`/api/intakes/${neighborId}/tasks`);
      if (tasksRes.ok) setTaskList(await tasksRes.json());

      // 5. Fetch Checklists
      const checkRes = await fetch(`/api/intakes/${neighborId}/checklist`);
      if (checkRes.ok) setChecklist(await checkRes.json());

      // 6. Fetch Global Master Templates configuration
      const tempRes = await fetch('/api/templates');
      if (tempRes.ok) setMasterTemplates(await tempRes.json());

      // 7. Fetch active drafted templates in neighbor's folder
      const clTempRes = await fetch(`/api/intakes/${neighborId}/templates`);
      if (clTempRes.ok) setNeighborTemplates(await clTempRes.json());

    } catch (err: any) {
      setError(err?.message || "Delay loading database matrix.");
    } finally {
      setLoading(false);
    }
  };

  // Run dynamic Translate with Gemini API
  const handleTranslateRun = async () => {
    if (!translateText.trim()) return;
    setTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: translateText,
          targetLanguage: translateTargetLang
        })
      });
      if (res.ok) {
        const out = await res.json();
        setTranslateOutput(out.translatedText);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTranslating(false);
    }
  };

  const handleOcrAnalyze = async () => {
    if (!newDocTextPrompt.trim()) return;
    setOcrScanning(true);
    try {
      const res = await fetch('/api/docs/ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          extractedText: newDocTextPrompt,
          docName: newDocName
        })
      });
      if (res.ok) {
        const data = await res.json();
        setOcrPreview(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOcrScanning(false);
    }
  };

  const handleCompleteUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;

    if (isViewerTier) {
      toastError("Permission Denied: Viewer role cannot upload case materials.");
      return;
    }

    let targetId = ocrPreview?.uniqueIdentifier || "auto-assign";
    let targetHeading = ocrPreview?.subjectHeading || "CONFIDENTIAL ADVOCACY ATTACHMENT";

    try {
      const res = await fetch(`/api/intakes/${neighborId}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          name: newDocName + (newDocName.includes('.') ? '' : '.' + newDocType.toLowerCase()),
          type: newDocType,
          tags: newDocTags.split(',').map(t => t.trim()),
          extractedText: newDocTextPrompt || `Scan record registered for ${newDocName}. Form title matches ${targetHeading}. ID: ${targetId}`,
          uniqueIdentifier: targetId,
          subjectHeading: targetHeading
        })
      });

      if (res.ok) {
        setNewDocName("");
        setNewDocTextPrompt("");
        setOcrPreview(null);
        setShowAddDocForm(false);
        fetchClientData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit process note form
  const handleAddProcessNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteGlean.trim() && !newNoteDone.trim()) return;

    try {
      const res = await fetch(`/api/intakes/${neighborId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          author: `Advocate (${userRole.toUpperCase()})`,
          authorRole: userRole,
          gleanedInfo: newNoteGlean,
          done: newNoteDone,
          remains: newNoteRemains,
          nextUserNotes: newNoteNext
        })
      });

      if (res.ok) {
        setNewNoteGlean("");
        setNewNoteDone("");
        setNewNoteRemains("");
        setNewNoteNext("");
        setShowAddNoteForm(false);
        fetchClientData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Create workspace task (Operational dispatch)
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch(`/api/intakes/${neighborId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          title: newTaskTitle,
          assignedTo: newTaskAssignee || "Unassigned Advocate",
          dueDate: newTaskDueDate,
          description: newTaskDesc,
          instructionFileLink: newTaskInstructUrl,
          role: userRole
        })
      });

      if (res.ok) {
        setNewTaskTitle("");
        setNewTaskAssignee("");
        setNewTaskDueDate("");
        setNewTaskDesc("");
        setNewTaskInstructUrl("No Linked File");
        setShowAddTaskForm(false);
        fetchClientData();
      } else {
        const d = await res.json();
        toastError(d.message || "Failed to create task.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle checklist checkbox
  const handleToggleCheckItem = async (itemId: string, currentStatus: boolean) => {
    if (isViewerTier) return;
    try {
      const updatedItem = {
        id: itemId,
        completed: !currentStatus,
        completedBy: userRole
      };

      const res = await fetch(`/api/intakes/${neighborId}/checklist`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          checklistItems: [updatedItem]
        })
      });

      if (res.ok) {
        fetchClientData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add custom custom checklist
  const handleCreateCustomCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckText.trim()) return;

    try {
      const res = await fetch(`/api/intakes/${neighborId}/checklist/item`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          label: newCheckText,
          role: userRole
        })
      });

      if (res.ok) {
        setNewCheckText("");
        fetchClientData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Spawn clone template copy inside neighbor folder
  const handleCloneTemplateToNeighbor = async (templateId: string, instructionLink: string) => {
    try {
      const res = await fetch(`/api/intakes/${neighborId}/templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          templateId,
          editorName: `Staff Advocate (${userRole.toUpperCase()})`,
          role: userRole
        })
      });

      if (res.ok) {
        const cloned = await res.json();
        setEditingDraft(cloned);
        setDraftContent(cloned.content);
        setDraftName(cloned.name);
        setTemplateInstructUrl(instructionLink);
        fetchClientData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Save modified drafted templates worksheet without touching original
  const handleSaveDraftChanges = async () => {
    if (!editingDraft) return;
    try {
      const res = await fetch(`/api/neighbors-templates/${editingDraft.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          content: draftContent,
          name: draftName,
          editorName: `Staff Advocate (${userRole.toUpperCase()})`
        })
      });

      if (res.ok) {
        setEditingDraft(null);
        fetchClientData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update Task status
  const handleUpdateTaskStatus = async (taskId: string, newStatus: any) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          status: newStatus,
          role: userRole
        })
      });
      if (res.ok) fetchClientData();
    } catch (e) {
      console.error(e);
    }
  };

  // Override primary A-Number
  const handleSaveMainIdentityNumber = async () => {
    setIdentityError("");
    setIdentitySuccess("");
    try {
      const response = await fetch(`/api/intakes/${neighborId}/identity`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          aNumber: editedANumber,
          role: userRole
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Modify access denied.");
      }

      setIdentitySuccess("State identifier overridden successfully.");
      onRefreshIntakes();
      setTimeout(() => {
        setIdentitySuccess("");
        setEditIdentityState(false);
        fetchClientData();
      }, 1500);
    } catch (err: any) {
      setIdentityError(err?.message || "Micro-firewall override rejection.");
    }
  };

  const categories = ["All Categories", ...new Set(masterTemplates.map(t => t.category))];
  const filteredTemplates = masterTemplates.filter(t => {
    const matchesCategory = selectedCategory === "All Categories" || t.category === selectedCategory;
    const matchesSearch = templateSearchQuery === "" || 
      t.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) || 
      t.content.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(templateSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading || !neighbor) {
    return (
      <div className="p-12 text-center text-xs font-mono opacity-60">
        Aligning zero-trust authorization permissions...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[750px] font-mono text-ink bg-bg">
      
      {/* Detail Header */}
      <div className="px-6 py-4.5 border-b border-ink flex flex-col md:flex-row md:items-center justify-between gap-4 bg-bg">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-ink/5 rounded-full" title="Back to Case Directories">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-serif italic font-bold leading-none">{neighbor.fullName}</h3>
              <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded border border-indigo-400 bg-indigo-50 text-indigo-700 select-none">
                {neighbor.countryOfOrigin || 'Universal Case'}
              </span>
            </div>
            
            {editIdentityState ? (
              <div className="flex items-center gap-2 mt-2">
                <input 
                  type="text" 
                  value={editedANumber}
                  onChange={(e) => setEditedANumber(e.target.value)}
                  className="bg-bg border border-ink text-xs font-mono py-0.5 px-2 max-w-[150px]"
                />
                <button 
                  onClick={handleSaveMainIdentityNumber}
                  className="bg-ink text-bg text-xs font-bold px-2 py-1 uppercase"
                >
                  Save Override
                </button>
                <button 
                  onClick={() => setEditIdentityState(false)}
                  className="text-xs font-bold px-2 py-1 hover:bg-ink/5 uppercase"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 mt-1 text-xs">
                <span className="uppercase font-mono bg-amber-400/20 text-amber-950 border border-amber-300 font-bold px-1.5 py-0.5 rounded select-all">
                  IDENTIFIER ID: {neighbor.aNumber || "UNASSIGNED"}
                </span>
                
                {isManagerTier ? (
                  <button 
                    onClick={() => setEditIdentityState(true)}
                    className="text-xs uppercase underline text-ink font-bold font-mono opacity-70 hover:opacity-100 flex items-center gap-1"
                  >
                    <Unlock size={10} className="text-green-600" /> Override ID Code (Manager Only)
                  </button>
                ) : (
                  <span className="text-xs text-red-500 font-bold font-mono opacity-65 flex items-center gap-1 select-none">
                    <Lock size={10} /> ID Code Locked for role: {userRole}
                  </span>
                )}
              </div>
            )}
            
            {identityError && <p className="text-xs text-red-500 font-mono mt-1 font-bold">{identityError}</p>}
            {identitySuccess && <p className="text-xs text-green-600 font-mono mt-1 font-bold">{identitySuccess}</p>}
          </div>
        </div>

        {/* Secure Cloud Link info */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <span className="text-xs uppercase tracking-wider block opacity-50 font-bold">Assigned Cloud Directory</span>
            <span className="text-xs font-mono opacity-80">{neighbor.driveFolderId || "cloud-not-synced"}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {neighbor.driveFolderId && !neighbor.driveFolderId.startsWith('mock-') && !neighbor.driveFolderId.startsWith('drive-folder-') ? (
              <>
                <a
                  href={`https://drive.google.com/drive/folders/${neighbor.driveFolderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${neighbor.fullName}'s case folder in Google Drive`}
                  title="Opens directly in Google Drive — your Drive permissions apply independently of this app"
                  className="btn btn-secondary btn-sm"
                >
                  <Folder size={12} aria-hidden="true" />
                  <span>Open in Drive</span>
                  <ExternalLink size={10} aria-hidden="true" />
                </a>
                <button
                  onClick={() => {
                    const url = `https://drive.google.com/drive/folders/${neighbor.driveFolderId}`;
                    navigator.clipboard.writeText(url).then(() => toastSuccess('Drive link copied to clipboard.'));
                  }}
                  aria-label="Copy Google Drive folder link to clipboard"
                  title="Copy the Drive folder URL — share it with anyone who has Drive access"
                  className="btn btn-ghost btn-sm"
                >
                  <Copy size={11} aria-hidden="true" />
                  <span className="hidden sm:inline">Copy link</span>
                </button>
              </>
            ) : (
              <span
                title="A real Google Drive folder ID will appear here after your Drive integration is connected in Settings"
                className="btn btn-secondary btn-sm opacity-40 cursor-not-allowed"
              >
                <Folder size={12} aria-hidden="true" />
                <span>Drive folder pending</span>
              </span>
            )}
            {/* Drive access note — always visible */}
            <p className="w-full text-[10px] text-slate-400 leading-snug mt-0.5">
              Drive access is controlled by your Google Shared Drive permissions, independently of this app.
            </p>
          </div>
        </div>
      </div>

      {/* Sub navigation Tabs */}
      {/* Sub-tab pill bar — scrollable on phone/tablet, full-width on desktop */}
      <div className="subtab-bar" role="tablist" aria-label="Case record sections">
        {[
          { id: 'docs',      label: 'Documents', count: documents.length,       icon: '📄' },
          { id: 'templates', label: 'Templates',  count: neighborTemplates.length, icon: '📂' },
          { id: 'notes',     label: 'Notes',      count: processNotes.length,    icon: '📝' },
          { id: 'tasks',     label: 'Tasks',      count: taskList.length,        icon: '📋' },
          { id: 'checklist', label: 'Checklist',  count: checklist.length,       icon: '☑️' },
          { id: 'info',      label: 'Info',       count: null,                   icon: 'ℹ️' },
          { id: 'relations', label: 'Relations',   count: null,                   icon: '🔗' },
        ].map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeSubTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => { setActiveSubTab(tab.id as any); setEditingDraft(null); }}
            className={`subtab-pill ${activeSubTab === tab.id ? 'active' : ''}`}
          >
            <span aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold ${activeSubTab === tab.id ? 'bg-white/20 text-white' : 'bg-[var(--bg-sunken)] text-[var(--ink-muted)]'}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Dynamic Content Frame */}
      <div className="flex-1 overflow-y-auto bg-bg" role="tabpanel" id={`tabpanel-${activeSubTab}`} aria-labelledby={`tab-${activeSubTab}`}>
        
        {/* Document rack category */}
        {activeSubTab === 'docs' && (
          <div className="flex flex-col divide-y divide-ink/10">
            <div className="px-6 py-4 bg-bg flex items-center justify-between border-b border-ink/10">
              <button 
                onClick={() => {
                  if (isViewerTier) return toastError("Viewers cannot add files.");
                  setShowAddDocForm(!showAddDocForm);
                }}
                disabled={isViewerTier}
                className="flex items-center gap-2 px-4 py-2 bg-ink text-bg text-xs uppercase font-bold tracking-wider hover:opacity-95 disabled:opacity-30 transition-all font-mono"
              >
                <Plus size={14} /> Simulate New Scan Attachment
              </button>
              <div className="text-xs uppercase opacity-60 font-mono">
                Click file line to verify text structures & launch live OCR highlights
              </div>
            </div>

            {showAddDocForm && (
              <div className="p-6 bg-ink/5 border-b border-ink/10 grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
                <div className="space-y-4">
                  <h4 className="text-xs uppercase font-bold text-ink border-b border-ink/15 pb-1 flex items-center gap-2">
                    <Sparkles size={12} className="text-amber-500 animate-pulse" /> Scanner Upload Workbench
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase font-bold opacity-60 mb-1">File Name</label>
                      <input 
                        type="text" 
                        value={newDocName} 
                        onChange={(e) => setNewDocName(e.target.value)} 
                        placeholder="NTA_Notice.pdf"
                        className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase font-bold opacity-60 mb-1">Doc Type</label>
                      <select 
                        value={newDocType} 
                        onChange={(e) => setNewDocType(e.target.value)}
                        className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none cursor-pointer"
                      >
                        <option>PDF</option>
                        <option>Word</option>
                        <option>Google Docs</option>
                        <option>Images</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Tags (Required for Indexing)</label>
                    <div className="space-y-2">
                      <input 
                        type="text" 
                        value={newDocTags} 
                        onChange={(e) => setNewDocTags(e.target.value)} 
                        placeholder="e.g. ID, Evidence, Affidavit"
                        className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none font-mono"
                      />

                      {/* Prespecified Quick clickable Tags Badges */}
                      <div className="space-y-1">
                        <span className="text-[7.5px] uppercase font-bold opacity-50 block">📌 Click to Add Prespecified Tag:</span>
                        <div className="flex flex-wrap gap-1">
                          {["ID", "Evidence", "Affidavit", "ICE Notice", "Court Record", "Medical Rep", "Translation", "Travel Info"].map(pTag => {
                            const tagsArr = newDocTags.split(',').map(t => t.trim().toLowerCase());
                            const alreadyAdded = tagsArr.includes(pTag.toLowerCase());
                            return (
                              <button
                                key={pTag}
                                type="button"
                                disabled={alreadyAdded}
                                onClick={() => {
                                  const trimmed = newDocTags.trim();
                                  if (!trimmed) {
                                    setNewDocTags(pTag);
                                  } else {
                                    setNewDocTags(trimmed + ", " + pTag);
                                  }
                                }}
                                className={`text-xs px-1.5 py-0.5 border rounded uppercase font-mono transition-all ${
                                  alreadyAdded 
                                    ? 'border-green-600/20 bg-green-500/5 text-green-700/50 cursor-not-allowed' 
                                    : 'border-ink/20 hover:border-ink hover:bg-ink/5 text-ink'
                                }`}
                              >
                                + {pTag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Input Suggestions for Custom Tags being added */}
                      {(() => {
                        const fragments = newDocTags.split(',');
                        const activeFrag = fragments[fragments.length - 1].trim().toLowerCase();
                        if (!activeFrag) return null;

                        const allAvailableTags = ["Identification Card", "Primary Evidence", "Affidavit of Support", "ICE Release Order", "Notice to Appear", "Medical Records Packet", "Translated Certificate", "Asylum Form I-589"];
                        const matches = allAvailableTags.filter(item => 
                          item.toLowerCase().includes(activeFrag) && 
                          !fragments.map(f => f.trim().toLowerCase()).includes(item.toLowerCase())
                        );

                        if (matches.length === 0) return null;

                        return (
                          <div className="p-1.5 border border-amber-300 bg-amber-500/5 rounded space-y-1">
                            <span className="text-[7.5px] uppercase font-bold text-amber-900 block animate-pulse">💡 Similar Recommended Custom Tags:</span>
                            <div className="flex flex-wrap gap-1">
                              {matches.map(match => (
                                <button
                                  key={match}
                                  type="button"
                                  onClick={() => {
                                    const nextFragments = [...fragments];
                                    nextFragments[nextFragments.length - 1] = " " + match;
                                    setNewDocTags(nextFragments.join(',').trim());
                                  }}
                                  className="text-xs bg-white border border-amber-300 px-1.5 py-0.5 rounded font-mono hover:bg-amber-100 text-amber-950 transition-all font-bold"
                                >
                                  {match}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Paste Scanned Document Text</label>
                    <textarea 
                      rows={4}
                      value={newDocTextPrompt} 
                      onChange={(e) => setNewDocTextPrompt(e.target.value)} 
                      placeholder="e.g. U.S. DEPARTMENT of HOMELAND SECURITY. FILE reference is A-214-567-890. Court date 2026-06-15."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none"
                    />
                  </div>

                  <button 
                    type="button"
                    onClick={handleOcrAnalyze}
                    className="w-full py-2 bg-ink/10 text-ink border border-ink uppercase text-xs font-bold tracking-widest hover:bg-ink hover:text-bg transition-all"
                  >
                    {ocrScanning ? 'Querying Gemini OCR Analyzer...' : 'Run Gemini OCR Extraction'}
                  </button>
                </div>

                <div className="p-4 bg-bg border border-ink/10 rounded flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs uppercase font-bold border-b border-ink/15 pb-1 text-ink/75 font-serif">
                      OCR Extracted Registry Metadata
                    </h4>
                    
                    {ocrPreview ? (
                      <div className="space-y-3 font-mono text-xs">
                        <div>
                          <span className="opacity-50 text-xs uppercase block">Assigned Title</span>
                          <span className="font-bold">{ocrPreview.subjectHeading}</span>
                        </div>
                        <div>
                          <span className="opacity-50 text-xs uppercase block">Dates Parsed</span>
                          <span className="font-bold">{ocrPreview.dates.join(", ") || "None"}</span>
                        </div>
                        <div>
                          <span className="opacity-50 text-xs uppercase block">Extracted Case ID code</span>
                          <span className="bg-amber-100 text-amber-900 border border-amber-300 px-1 font-bold rounded">{ocrPreview.uniqueIdentifier}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs opacity-50 py-12 text-center italic">
                        Input simulated scanned text to preview live parsed metadata
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 border-t border-ink/10 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setShowAddDocForm(false)}
                      className="text-xs font-bold uppercase py-1 px-3 hover:bg-ink/5"
                    >
                      Cancel
                    </button>
                    <button 
                      type="button"
                      disabled={!newDocName}
                      onClick={handleCompleteUpload}
                      className="bg-ink text-bg uppercase text-xs font-bold py-1 px-4 tracking-wider hover:opacity-90 disabled:opacity-30"
                    >
                      Commit & Register Document
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Document directory loop */}
            <div className="flex flex-col">
              {documents.map((doc) => (
                <div 
                  key={doc.id} 
                  onClick={() => handleOpenDoc(doc)}
                  className="grid grid-cols-[1.5fr_2fr_1.5fr_1fr] items-center gap-4 px-6 py-4 hover:bg-ink/5 border-b border-ink/5 cursor-pointer selection:bg-transparent"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="opacity-40 text-indigo-900" />
                    <div>
                      <span className="text-sm font-bold block truncate">{doc.name}</span>
                      <span className="text-xs uppercase tracking-tighter opacity-50">Saved {format(new Date(doc.createdAt), 'MMM d, h:mm a')}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <span className="text-xs uppercase font-bold px-1.5 py-0.5 bg-ink text-bg rounded font-mono">
                      {doc.type}
                    </span>
                    {doc.tags.map(tag => (
                      <span key={tag} className="text-xs uppercase font-bold px-1.5 py-0.5 border border-ink/20 flex items-center gap-1 rounded bg-bg">
                        <Tag size={8} /> {tag}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-0.5">
                    <div className="text-xs uppercase opacity-40 leading-none">Mapped Case ID</div>
                    <div className="text-xs font-bold bg-amber-400/20 text-amber-950 border border-amber-300 px-1 rounded w-fit">{doc.uniqueIdentifier}</div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pr-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleOpenDoc(doc); }}
                      className="flex items-center gap-1.5 px-3 py-1 border border-ink bg-bg text-xs font-bold uppercase hover:bg-ink hover:text-bg transition-all"
                    >
                      <Eye size={10} />
                      <span>Verify Scans</span>
                    </button>
                  </div>
                </div>
              ))}

              {documents.length === 0 && (
                <div className="p-16 text-center text-xs opacity-50 italic">
                  This matter has no scanned documents. Click 'Simulate New Scan Attachment' above.
                </div>
              )}
            </div>
          </div>
        )}

        {/* WORKSTATION & TEMPLATES CHANNEL */}
        {activeSubTab === 'templates' && (
          <div className="p-6 md:p-8 space-y-8 font-mono">
            {editingDraft ? (
              /* ACTIVE DRAFT EDITOR LAB (No touch to original template) */
              <div className="p-6 border border-ink bg-bg max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between border-b border-ink/15 pb-4">
                  <div>
                    <span className="text-xs uppercase font-bold bg-amber-400/15 text-amber-900 px-1.5 py-0.5 border border-amber-300 rounded leading-none select-none">
                      Active Worksheet Sandbox Draft Workstation
                    </span>
                    <h4 className="text-sm font-bold mt-1 uppercase italic font-serif">Editing: {editingDraft.name}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setEditingDraft(null)}
                      className="text-xs uppercase font-bold py-1.5 px-3 hover:bg-ink/5 border border-ink"
                    >
                      Close Editor (Discard Draft changes)
                    </button>
                  </div>
                </div>

                {/* Manager linked guidance/instruction alert block */}
                {templateInstructUrl && (
                  <div className="p-4 bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs rounded flex gap-2.5 items-start">
                    <HelpCircle size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold underline uppercase tracking-wide">ORGANIZATIONAL MANAGER GUIDANCE FILE LINKED:</p>
                      <p className="mt-1 leading-relaxed opacity-90">{templateInstructUrl}</p>
                    </div>
                  </div>
                )}

                {/* Translate Box within workspace helper */}
                <div className="p-4 border border-dashed border-ink/30 bg-ink/5 rounded grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-6">
                  <div>
                    <span className="block text-xs uppercase font-bold mb-1 opacity-70">Google Translate Cross-Lingual Sidebar Helper</span>
                    <textarea 
                      rows={2}
                      value={translateText}
                      onChange={(e) => setTranslateText(e.target.value)}
                      placeholder="Paste text from current draft to translate live for neighbor next to you..."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none font-sans"
                    />
                    <div className="flex justify-between items-center mt-2.5">
                      <select 
                        value={translateTargetLang} 
                        onChange={(e) => setTranslateTargetLang(e.target.value)}
                        className="bg-bg border border-ink text-xs font-bold uppercase py-0.5 px-2 outline-none cursor-pointer"
                      >
                        <option>Spanish</option>
                        <option>French</option>
                        <option>Haitian Creole</option>
                        <option>Arabic</option>
                        <option>German</option>
                      </select>
                      <button 
                        type="button"
                        onClick={handleTranslateRun}
                        disabled={translating}
                        className="bg-ink text-bg uppercase font-bold text-xs py-1 px-4 tracking-wider flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50"
                      >
                        <Languages size={10} />
                        <span>{translating ? 'Translating...' : 'Translate Draft Fragment'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-bg p-3 border border-ink/10 rounded flex flex-col justify-between max-h-[160px] overflow-y-auto">
                    <div>
                      <span className="text-xs uppercase font-bold opacity-45 block mb-1">Empathetic Translation Result</span>
                      {translateOutput ? (
                        <p className="text-xs font-sans h-[100px] leading-relaxed text-ink select-all overflow-y-auto whitespace-pre-wrap">
                          {translateOutput}
                        </p>
                      ) : (
                        <p className="text-xs opacity-40 text-center py-8 italic leading-snug">
                          Selected target fragments will be translated using Gemini server assistance
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase font-bold mb-1">Draft File Title Mapped</label>
                    <input 
                      type="text" 
                      value={draftName} 
                      onChange={(e) => setDraftName(e.target.value)} 
                      className="w-full bg-bg border border-ink p-2 text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold mb-1.5 flex justify-between">
                      <span>Draft Workspace Markdown Worksheets</span>
                      <span className="text-xs text-indigo-700 font-bold">&#10003; Safe workspace edits won't touch original template</span>
                    </label>
                    <textarea 
                      rows={12}
                      value={draftContent}
                      onChange={(e) => setDraftContent(e.target.value)}
                      className="w-full bg-[#fbfaf8] border border-ink p-4 font-mono text-xs leading-relaxed text-ink outline-none whitespace-pre-wrap"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-ink/15 pt-4">
                  <button 
                    onClick={() => setEditingDraft(null)}
                    className="text-xs font-bold uppercase py-1.5 px-4 hover:bg-ink/5"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      const printWindow = window.open("", "_blank");
                      if (printWindow) {
                        printWindow.document.write(`
                          <html>
                            <head>
                              <title>Print Draft - ${draftName}</title>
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
                                <h1 class="title">${draftName}</h1>
                                <div class="meta">Printed on ${new Date().toLocaleDateString()} | Under Case File of: ${neighbor.fullName}</div>
                              </div>
                              <div class="content">${draftContent}</div>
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
                    className="bg-bg text-ink border border-ink hover:bg-ink hover:text-bg font-bold uppercase text-[10.5px] px-4 py-2 flex items-center gap-1.5 shadow transition-all"
                  >
                    <Printer size={12} />
                    <span>Print Draft</span>
                  </button>
                  <button 
                    onClick={handleSaveDraftChanges}
                    className="bg-ink text-bg font-bold tracking-widest uppercase text-[10.5px] px-6 py-2 flex items-center gap-1.5 shadow"
                  >
                    <CheckCircle size={12} />
                    <span>Save Draft to Neighbor Matters Rack</span>
                  </button>
                </div>
              </div>
            ) : (
              /* DIRECTORY VIEW */
              <div className="space-y-8">
                
                {/* 1. Mapped cloned templates for this specific neighbor */}
                <div className="space-y-4 border border-ink/15 p-6 bg-[#fbfaf8]">
                  <div className="flex items-center gap-2 border-b border-ink/10 pb-2.5">
                    <Layers size={14} className="text-ink" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">Active Drafted Worksheets for {neighbor.fullName}</h4>
                    <span className="ml-auto text-xs uppercase opacity-50">Local Case Workspace files</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {neighborTemplates.map(nt => {
                      // Find parent template to pull instructions folder!
                      const parent = masterTemplates.find(p => p.id === nt.templateId);
                      return (
                        <div key={nt.id} className="border border-ink p-5 bg-bg flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                          <div>
                            <div className="flex items-center justify-between text-xs opacity-60">
                              <span>SATELLITE COPY</span>
                              <span>Edited {format(new Date(nt.lastEditedAt), 'MMM d, HH:mm')}</span>
                            </div>
                            <h5 className="font-bold text-xs uppercase mt-1 truncate">{nt.name}</h5>
                            <p className="text-xs font-sans opacity-70 mt-2 line-clamp-3 leading-relaxed whitespace-pre-wrap">{nt.content}</p>
                          </div>

                          <div className="pt-2 border-t border-ink/5 flex items-center justify-between">
                            <span className="text-xs uppercase tracking-tighter block text-ink/50">Draft by: {nt.lastEditedBy}</span>
                            <button 
                              onClick={() => {
                                setEditingDraft(nt);
                                setDraftContent(nt.content);
                                setDraftName(nt.name);
                                setTemplateInstructUrl(parent?.instructionFolderLink || "No organizational guidelines linked.");
                              }}
                              className="px-3.5 py-1.5 bg-ink text-bg text-xs font-bold uppercase tracking-wide hover:opacity-90 transition-all flex items-center gap-1.5"
                            >
                              <Edit3 size={11} /> Edit Draft
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {neighborTemplates.length === 0 && (
                      <p className="text-xs italic opacity-50 py-12 text-center col-span-2">
                        No active draft worksheet clones inside this case folder yet. Select from original templates bank below.
                      </p>
                    )}
                  </div>
                    {/* 2. Original Templates pool for clone actions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-ink/15 pb-2.5">
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} />
                      <h4 className="text-xs font-bold uppercase tracking-wider">Original Master Templates Bank</h4>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setMasterBankCollapsed(!masterBankCollapsed)}
                        className="px-2.5 py-1 text-xs uppercase font-bold border border-ink/30 bg-bg hover:bg-slate-50 flex items-center gap-1.5 transition-all"
                      >
                        {masterBankCollapsed ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                        <span>{masterBankCollapsed ? "Expand Master Templates Bank" : "Collapse Master Templates Bank"}</span>
                      </button>

                      {!masterBankCollapsed && (
                        <div className="flex items-center gap-4">
                          {/* Search input */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs uppercase font-bold opacity-60">Search:</span>
                            <input 
                              type="text" 
                              placeholder="Search templates..."
                              value={templateSearchQuery}
                              onChange={(e) => setTemplateSearchQuery(e.target.value)}
                              className="bg-bg border border-ink text-xs py-1 px-2.5 outline-none font-sans w-36"
                            />
                          </div>

                          {/* Category Filter */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs uppercase font-bold opacity-60">Category:</span>
                            <select 
                              value={selectedCategory} 
                              onChange={(e) => setSelectedCategory(e.target.value)}
                              className="bg-bg border border-ink text-xs font-bold uppercase py-1 px-2.5 outline-none cursor-pointer"
                            >
                              {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {!masterBankCollapsed && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredTemplates.map(temp => (
                        <div key={temp.id} className="border border-ink/15 p-6 bg-bg flex flex-col justify-between hover:border-ink transition-all">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-widest bg-ink/10 px-1.5 py-0.5 rounded text-ink/75">{temp.category}</span>
                              <span className="text-xs text-green-600 font-bold">&#10003; Form Template Original</span>
                            </div>
                            
                            <h5 className="font-bold text-sm uppercase">{temp.name}</h5>
                            <p className="text-xs opacity-70 leading-relaxed font-sans line-clamp-3">{temp.content}</p>
                            
                            {temp.instructionFolderLink && (
                              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded text-xs flex items-start gap-1 font-sans">
                                <HelpCircle size={12} className="text-indigo-600 mt-0.5" />
                                <span className="italic text-indigo-950">Instructions Linked for Advocates.</span>
                              </div>
                            )}
                          </div>

                          <div className="pt-4 border-t border-ink/10 mt-4 flex items-center justify-between">
                            <span className="text-xs font-mono text-indigo-900 border border-indigo-200/50 rounded px-1">ID: {temp.id}</span>
                            <button 
                              onClick={() => {
                                if (isViewerTier) return toastError("Viewer role cannot modify resources.");
                                handleCloneTemplateToNeighbor(temp.id, temp.instructionFolderLink);
                              }}
                              disabled={isViewerTier}
                              className="bg-ink/5 hover:bg-ink text-ink hover:text-bg border border-ink px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-20 flex items-center gap-1.5"
                            >
                              <Plus size={10} /> add to {neighbor.fullName}'s folder
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>              </div>

              </div>
            )}
          </div>
        )}

        {/* NEIGHBOR PROCESS NOTES TIMELINE */}
        {activeSubTab === 'notes' && (
          <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto font-mono">
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <div>
                <h4 className="text-base font-serif italic font-medium uppercase">Neighbor Interaction Logs</h4>
                <p className="text-xs opacity-60 mt-0.5 font-sans">Track shift reports, progress notations, and instructions passed to the next volunteer advocate.</p>
              </div>
              <button 
                onClick={() => {
                  if (isViewerTier) return toastError("Viewer role cannot write reports.");
                  setShowAddNoteForm(!showAddNoteForm);
                }}
                disabled={isViewerTier}
                className="bg-ink text-bg text-xs uppercase font-bold px-4 py-2 hover:opacity-90 disabled:opacity-30 flex items-center gap-1.5"
              >
                <Plus size={12} /> Log New Neighbor Interaction Note
              </button>
            </div>

            {showAddNoteForm && (
              <form onSubmit={handleAddProcessNote} className="p-6 border border-ink bg-[#fbfaf8] space-y-4">
                <h4 className="text-xs uppercase font-bold border-b border-ink/10 pb-1.5">New Interaction Registry Form</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Q1. Any NEW information gleaned during this visit?</label>
                    <textarea 
                      rows={2}
                      required
                      value={newNoteGlean}
                      onChange={(e) => setNewNoteGlean(e.target.value)}
                      placeholder="e.g. Neighbor has family photo supporting claim from back home, speaks French Creole..."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Q2. What was done during this session?</label>
                    <textarea 
                      rows={2}
                      required
                      value={newNoteDone}
                      onChange={(e) => setNewNoteDone(e.target.value)}
                      placeholder="e.g. Cleared back taxes papers for review, drafted base Asylum application sheet..."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Q3. What still remains to be done?</label>
                    <textarea 
                      rows={2}
                      value={newNoteRemains}
                      onChange={(e) => setNewNoteRemains(e.target.value)}
                      placeholder="e.g. Acquire signatures from spouse on Form I-589, request translated medical certificates..."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Q4. Notes for the NEXT user / advocate working with neighbor on next visit?</label>
                    <textarea 
                      rows={2}
                      value={newNoteNext}
                      onChange={(e) => setNewNoteNext(e.target.value)}
                      placeholder="e.g. Please verify if she got original receipt codes from Western Union or asylum clinic..."
                      className="w-full bg-bg border border-ink p-2 text-xs outline-none font-bold text-indigo-900 border-indigo-400"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-ink/10">
                  <button 
                    type="button" 
                    onClick={() => setShowAddNoteForm(false)} 
                    className="text-xs font-bold uppercase py-1 px-3 hover:bg-ink/5"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-ink text-bg font-bold tracking-wider text-xs uppercase py-1 px-5"
                  >
                    Post Shift Interaction Sheet
                  </button>
                </div>
              </form>
            )}

            {/* Note Timeline cards */}
            <div className="space-y-4">
              {processNotes.map(note => (
                <div key={note.id} className="border border-ink rounded overflow-hidden">
                  <div className="bg-ink/5 border-b border-ink/15 px-4.5 py-2.5 flex justify-between items-center text-xs">
                    <div className="flex items-center gap-1.5">
                      <User size={13} className="opacity-50" />
                      <span className="font-bold">{note.author}</span>
                      <span className="bg-ink text-bg text-[7.5px] uppercase font-bold px-1 rounded select-none">{note.authorRole}</span>
                    </div>
                    <span className="opacity-60">{format(new Date(note.date), 'PPPP • h:mm a')}</span>
                  </div>

                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono bg-bg">
                    <div className="p-3 bg-bg border border-ink/10 rounded">
                      <span className="block text-xs uppercase font-bold opacity-50 mb-1 text-slate-800">What New Information Was Gleaned</span>
                      <p className="font-serif italic leading-relaxed text-slate-900 font-bold">"{note.gleanedInfo || "None logged."}"</p>
                    </div>

                    <div className="p-3 bg-bg border border-ink/10 rounded">
                      <span className="block text-xs uppercase font-bold opacity-50 mb-1 text-slate-800">What Was Done During Visit</span>
                      <p className="leading-relaxed">{note.done || "None logged."}</p>
                    </div>

                    <div className="p-3 bg-bg border border-ink/10 rounded">
                      <span className="block text-xs uppercase font-bold opacity-50 mb-1 text-slate-800">What Still Remains To Be Accomplished</span>
                      <p className="leading-relaxed">{note.remains || "None logged."}</p>
                    </div>

                    <div className="p-3 bg-indigo-50/50 border border-indigo-200 text-indigo-950 rounded">
                      <span className="block text-xs uppercase font-bold text-indigo-900 mb-1 flex items-center gap-1">
                        <Sparkles size={11} className="text-indigo-600" /> Notes for the NEXT Advocate / Shift
                      </span>
                      <p className="leading-relaxed font-sans text-xs">{note.nextUserNotes || "No specific cross-shift note added."}</p>
                    </div>
                  </div>
                </div>
              ))}

              {processNotes.length === 0 && (
                <div className="p-12 text-center text-xs opacity-50 italic">
                  No shift interactions entries have been logged in. Click 'Log New Neighbor Interaction Note' to register visit metrics.
                </div>
              )}
            </div>
          </div>
        )}

        {/* OPERATIONAL PROJECT MANAGEMENT TASKS */}
        {activeSubTab === 'tasks' && (
          <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto font-mono text-ink">
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <div>
                <h4 className="text-base font-serif italic font-medium uppercase flex items-center gap-1.5">
                  <Layers size={16} />
                  <span>Case Coordination Board</span>
                </h4>
                <p className="text-xs opacity-60 mt-0.5 font-sans">Assign duties, check statuses, and link instructions guides for each active case file filing.</p>
              </div>

              {!isViewerTier && (
                <button 
                  onClick={() => setShowAddTaskForm(!showAddTaskForm)}
                  className="bg-ink text-bg uppercase text-xs font-bold px-4 py-2 hover:opacity-90 flex items-center gap-1.5"
                >
                  <Plus size={12} /> Assign New Action Item
                </button>
              )}
            </div>

            {showAddTaskForm && (
              <form onSubmit={handleCreateTask} className="p-6 border border-ink bg-[#fbfaf8] space-y-4">
                <h4 className="text-xs uppercase font-bold border-b border-ink/10 pb-1 flex items-center gap-1.5">
                  <Plus size={12} /> Assign Project Task Item
                </h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Task Title <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      value={newTaskTitle} 
                      onChange={(e) => setNewTaskTitle(e.target.value)} 
                      placeholder="Draft Asylum Case Brief"
                      className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Assigned Advocate</label>
                    <input 
                      type="text" 
                      value={newTaskAssignee} 
                      onChange={(e) => setNewTaskAssignee(e.target.value)} 
                      placeholder="Staff Attorney Lopez, Volunteer Smith"
                      className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Target Due Date (MM/DD/YYYY)</label>
                    <input 
                      type="date" 
                      value={newTaskDueDate} 
                      onChange={(e) => setNewTaskDueDate(e.target.value)} 
                      className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold opacity-60 mb-1">Linked Instructions / Resource Linkage</label>
                    <select 
                      value={newTaskInstructUrl}
                      onChange={(e) => setNewTaskInstructUrl(e.target.value)}
                      className="w-full bg-bg border border-ink px-2.5 py-1 text-xs outline-none cursor-pointer"
                    >
                      <option value="No Linked File">No Linked File</option>
                      {masterTemplates.map(t => (
                        <option key={t.id} value={`Link to Template: ${t.name}`}>Link to Template: {t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold opacity-60 mb-1">Detailed Description of Duty</label>
                  <textarea 
                    rows={2} 
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    placeholder="Enter instructions, background, or expected outcome..."
                    className="w-full bg-bg border border-ink p-2 text-xs outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-ink/10">
                  <button type="button" onClick={() => setShowAddTaskForm(false)} className="text-xs font-bold uppercase py-1 px-3 hover:bg-ink/5">Cancel</button>
                  <button type="submit" className="bg-ink text-bg font-bold tracking-wider text-xs uppercase py-1 px-5">Assign Project Duty</button>
                </div>
              </form>
            )}

            {/* Tasks Loops */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {taskList.map(task => (
                <div key={task.id} className="border border-ink bg-bg p-5 rounded space-y-4 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className={`px-2 py-0.5 uppercase border rounded select-none ${
                        task.status === 'completed' ? 'bg-green-50 text-green-700 border-green-400' :
                        task.status === 'in_progress' ? 'bg-sky-50 text-sky-700 border-sky-400' :
                        'bg-amber-50 text-amber-900 border-amber-300'
                      }`}>
                        STATUS: {task.status.replace(/_/g, ' ')}
                      </span>
                      <span className="opacity-50">DUE DATE: {task.dueDate || "N/A"}</span>
                    </div>

                    <h5 className="font-bold text-sm uppercase font-serif italic text-ink">{task.title}</h5>
                    <p className="text-xs opacity-75 font-sans leading-relaxed">{task.description}</p>
                    
                    {task.instructionFileLink && task.instructionFileLink !== "No Linked File" && (
                      <div className="p-2.5 bg-indigo-50 border border-indigo-200/50 text-indigo-950 text-xs rounded font-sans leading-normal flex items-start gap-1">
                        <HelpCircle size={12} className="text-indigo-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Instructions Mapped:</strong> {task.instructionFileLink}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-ink/10 mt-3 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-tighter opacity-60">Advocate: <b className="underline font-bold text-ink">{task.assignedTo}</b></span>
                    
                    {!isViewerTier && (
                      <div className="flex items-center gap-1.5">
                        {task.status !== 'completed' ? (
                          <button 
                            onClick={() => handleUpdateTaskStatus(task.id, 'completed')}
                            className="text-xs font-bold uppercase bg-green-200 text-green-900 border border-green-400 px-2.5 py-1.5 shadow-sm hover:opacity-90"
                          >
                            Mark Completed
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleUpdateTaskStatus(task.id, 'todo')}
                            className="text-xs font-bold uppercase hover:bg-ink/5 px-2.5 py-1.5"
                          >
                            Reopen Duty
                          </button>
                        )}
                        {task.status === 'todo' && (
                          <button 
                            onClick={() => handleUpdateTaskStatus(task.id, 'in_progress')}
                            className="text-xs font-bold uppercase bg-sky-200 text-sky-950 border border-sky-400 px-2.5 py-1.5 hover:opacity-90 shadow-sm"
                          >
                            Start Task
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {taskList.length === 0 && (
                <div className="p-12 text-center text-xs opacity-50 italic col-span-2">
                  No coordinated duties assigned for this neighbor folder yet. Click 'Assign New Action Item' above to organize the filing workload.
                </div>
              )}
            </div>
          </div>
        )}

        {/* INTERACTIVE CHEKLIST FOR FILINGS */}
        {activeSubTab === 'checklist' && (
          <div className="p-6 md:p-8 space-y-6 max-w-2xl mx-auto font-mono text-ink">
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <div>
                <h4 className="text-base font-serif italic font-medium uppercase font-serif">Filing Requirements & Verification Checklists</h4>
                <p className="text-xs opacity-60 mt-0.5 font-sans">Mandatory benchmarks must be checked off before submitting physical documentation to USCIS or Executive Court.</p>
              </div>
            </div>

            {/* Custom check insert */}
            {!isViewerTier && (
              <form onSubmit={handleCreateCustomCheck} className="flex gap-2">
                <input 
                  type="text" 
                  required
                  value={newCheckText}
                  onChange={(e) => setNewCheckText(e.target.value)}
                  placeholder="Insert custom verification check item (e.g. Translate certificates...)"
                  className="w-full bg-bg border border-ink px-3 py-1.5 text-xs outline-none"
                />
                <button 
                  type="submit"
                  className="bg-ink text-bg font-bold uppercase text-xs px-5 py-1.5 outline-none hover:opacity-90 transition-all shrink-0 font-mono tracking-wider"
                >
                  Add Check to File
                </button>
              </form>
            )}

            {/* Checklist loops */}
            <div className="border border-ink rounded overflow-hidden divide-y divide-ink/15">
              {checklist.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => handleToggleCheckItem(item.id, item.completed)}
                  className={`p-4 flex items-start gap-3 transition-all select-none ${isViewerTier ? '' : 'cursor-pointer hover:bg-ink/5'} ${item.completed ? 'bg-green-500/5' : ''}`}
                >
                  <button 
                    type="button" 
                    className={`mt-0.5 flex-shrink-0 transition-all text-indigo-900`}
                  >
                    {item.completed ? (
                      <CheckCircle size={16} className="text-green-600 fill-current text-white text-bg" />
                    ) : (
                      <div className="w-4 h-4 border border-ink" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold leading-relaxed ${item.completed ? 'line-through opacity-55 text-slate-600' : ''}`}>
                      {item.label}
                    </p>
                    
                    {item.completed && (
                      <span className="text-[7.5px] uppercase font-bold font-mono text-green-700 mt-1 block tracking-wider leading-none">
                        Completed by: Advocate ({item.completedBy.toUpperCase()}) {item.completedAt ? `on ${format(new Date(item.completedAt), 'MMM d, h:mm a')}` : ""}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {checklist.length === 0 && (
                <div className="p-12 text-center text-xs opacity-50 italic">
                  No active checklists for this neighbor file. Add checklist items above.
                </div>
              )}
            </div>
          </div>
        )}

        {/* DEMOGRAPHIC NEIGHBOR SHEET (Physical mappings) */}
        {activeSubTab === 'relations' && neighbor && (
          <NeighborRelationships
            intakeId={neighbor.id}
            intakeName={neighbor.fullName}
            userRole={userRole}
            allNeighbors={allNeighbors}
          />
        )}

        {activeSubTab === 'info' && (
          <div className="p-8 max-w-5xl mx-auto space-y-8 font-mono text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                <h4 className="col-header border-b border-ink/15 pb-1.5 flex items-center justify-between font-serif font-bold font-medium italic">
                  <span>Welcome and Intake Form Grid Records</span>
                  <span className="text-xs opacity-60 font-mono tracking-tight font-normal">Registered: {format(new Date(neighbor.createdAt), 'PPPP • h:mm a')}</span>
                </h4>

                <div className="space-y-4">
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">full legal name (as printed on passport)</span>
                    <span className="text-sm font-bold uppercase">{neighbor.fullName}</span>
                  </div>
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Current shelter or mail address</span>
                    <span className="text-xs leading-relaxed block">{neighbor.currentAddress || "None provided"}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">phone number</span>
                      <span className="font-bold">{neighbor.phone || "No phone listed"}</span>
                    </div>
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Email address</span>
                      <span className="font-bold break-all select-all">{neighbor.email || "No email listed"}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">whatsApp / social handle</span>
                      <span className="font-bold text-green-700">{neighbor.whatsapp || "None"}</span>
                    </div>
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Emergency Contact link</span>
                      <span className="font-bold block break-all">{neighbor.emergencyContact || "None"}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Preferred Language</span>
                      <span className="font-bold text-indigo-800">{neighbor.preferredLanguage}</span>
                    </div>
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">other languages spoken</span>
                      <span className="font-bold">{neighbor.otherLanguages || "None"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="col-header border-b border-ink/15 pb-1.5 flex items-center justify-between font-serif font-bold font-medium italic">
                  <span>Status and Backstory Details</span>
                </h4>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">recent immigrant from</span>
                      <span className="font-bold uppercase text-indigo-900 bg-indigo-50 px-1 rounded">{neighbor.countryOfOrigin || "Not specified"}</span>
                    </div>
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">date of u.s. entry</span>
                      <span className="font-bold">{neighbor.dateOfEntry || "None logged"}</span>
                    </div>
                  </div>
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">appointed hearings / ice schedule</span>
                    <span className="font-bold">{neighbor.hasAppointment || "No current schedule listed"}</span>
                  </div>
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">asylum claim categories planned</span>
                    <span className="flex flex-wrap gap-1 mt-1">
                      {neighbor.asylumCategories && neighbor.asylumCategories.length > 0 ? (
                        neighbor.asylumCategories.map(cat => (
                          <span key={cat} className="text-xs bg-amber-400/10 text-amber-950 border border-amber-300 font-bold px-2 py-0.5 rounded uppercase">
                            {cat}
                          </span>
                        ))
                      ) : (
                        <span className="italic text-gray-400">None specified. Subject matter asylum folder.</span>
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Prior u.s. lawyer counselor</span>
                    <span className="font-bold italic uppercase">{neighbor.hadUSLawyer}</span>
                  </div>
                  {neighbor.relationshipStatus && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Relationship Status</span>
                        <span className="font-bold text-xs uppercase text-indigo-900 bg-indigo-50/50 px-1 border border-indigo-100 rounded">{neighbor.relationshipStatus === 'other' ? (neighbor.otherRelationshipStatus || 'Other') : neighbor.relationshipStatus}</span>
                      </div>
                      {neighbor.socialServicesHelpCategory && (
                        <div>
                          <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">Social Service Support Sought</span>
                          <span className="font-bold text-xs uppercase text-teal-950 bg-teal-50 px-1 border border-teal-150 rounded">{neighbor.socialServicesHelpCategory === 'other' ? (neighbor.otherSocialServicesHelp || 'Other') : neighbor.socialServicesHelpCategory}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {neighbor.whatsappPhone && neighbor.whatsappPhone !== neighbor.whatsapp && (
                    <div>
                      <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5 font-mono">Messaging Phone (WhatsApp/Other - Different)</span>
                      <span className="font-bold text-green-700 font-mono text-xs">{neighbor.whatsappPhone}</span>
                    </div>
                  )}
                  <div>
                    <span className="opacity-50 text-xs uppercase tracking-wider block font-bold mb-0.5">other support services sought</span>
                    <p className="leading-relaxed bg-ink/5 p-3.5 border border-ink/10 rounded">{neighbor.otherServices || "No auxiliary services listed."}</p>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4.5 bg-indigo-50 border border-indigo-150 rounded flex gap-3 text-indigo-950">
              <Key size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold uppercase tracking-wider">Zero-Trust Google Drive Security Matrix</p>
                <p className="leading-relaxed opacity-90 font-sans mt-0.5">
                  The credentials associated with current session operator role <strong className="underline decoration-indigo-600 capitalize">{userRole}</strong> determines the ability to reorganize files or alter critical primary ID state. All changes are logged into the trace log.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Interactive OCR Document Viewer overlay */}
      {activeViewDoc && (
        <DocumentViewer 
          document={activeViewDoc} 
          clientRole={userRole}
          onClose={() => setActiveViewDoc(null)}
          onUpdate={(updatedDoc) => {
            setDocuments(docs => docs.map(d => d.id === activeViewDoc.id ? { ...d, ...updatedDoc } : d));
            fetchClientData();
          }}
        />
      )}

    </div>
  );
}
