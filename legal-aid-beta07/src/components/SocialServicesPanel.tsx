import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Search, Users, Sparkles, Plus, AlertCircle, Save, FolderPlus, 
  Trash2, Edit3, Paperclip, Mail, ShieldAlert, Check, ExternalLink, 
  FileText, FolderOpen, ChevronRight, HelpCircle, Archive, ClipboardList
} from 'lucide-react';
import { EmailSyncModal } from './EmailSyncModal';
import { useToast, ConfirmDialog } from './Toast';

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
  needLegalAssistance?: string;
  countryOfOrigin?: string;
  aNumber?: string;
  driveFolderId?: string;
  relationshipStatus?: string;
  otherRelationshipStatus?: string;
  socialServicesHelpCategory?: string;
  otherSocialServicesHelp?: string;
  createdAt: string;
  status: string;
  priority: 'low' | 'medium' | 'high';
}

interface SocialCaseNote {
  id: string;
  intakeId: string;
  author: string;
  authorRole: string;
  date: string;
  notesOnIndividual: string;
  particularSensitivities: string;
  suspicionsConcerns: string;
  actionsTaken: string;
  proposedActions: string;
  helpProvided: string;
  tags: string[];
  resourceLinks: { name: string; url: string; helpType: string }[];
}

interface DocumentItem {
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
  folderPath?: string; // custom folder/sub-directory
}

interface WaitlistEntry {
  id: string;
  fullName: string;
  phone: string;
  aNumber?: string;
  email?: string;
  serviceCategory: string;
  createdAt: string;
  status: string;
}

const CONSTANT_RESOURCES = [
  { name: "NYC Family Justice Center (Manhattan Support)", url: "https://www.nyc.gov/site/ocdv/programs/family-justice-centers.page", helpType: "domestic_violence", desc: "Confidential walk-in services for survivors of intimate partner violence & family abuse." },
  { name: "Safe Horizon Crisis Intervention Helpline", url: "https://www.safehorizon.org/", helpType: "domestic_violence", desc: "24/7 neighbor hotline providing protective shelters and crisis counselling links." },
  { name: "NYC Shelter Intake (30th Street Men / Franklin Women)", url: "https://www.nyc.gov/site/dhs/shelter/shelter.page", helpType: "housing", desc: "First-step housing assessment shelters for shelter assignments across the five boroughs." },
  { name: "Harlem Housing Association Relief Division", url: "https://www.harlemhousing.org", helpType: "housing", desc: "Local neighborhood tenant advocacy, legal counseling, and emergency grant links." },
  { name: "Upper Manhattan Mental Health Consultation Clinic", url: "https://www.uppermanhattanmentalhealth.com", helpType: "counselling", desc: "Bilingual community counseling, psychiatric screenings, and youth family support." },
  { name: "Harlem Wellness Project Community Support", url: "https://www.harlemwellness.org", helpType: "counselling", desc: "Holistic mental health classes, mindfulness circles, and stress recovery workshops." },
  { name: "NYC Health + Hospitals / Harlem Hospital", url: "https://www.nychealthandhospitals.org/harlem/", helpType: "healthcare", desc: "Comprehensive local community healthcare center & emergency trauma services." },
  { name: "MetroPlus Health Harlem Resource Office", url: "https://www.metroplus.org/", helpType: "healthcare", desc: "Free Medicaid application assistance and healthcare navigation counselors." },
  { name: "St. Edward the Martyr Wednesday Food Pantry", url: "http://www.stedwardthemartyr.org", helpType: "food", desc: "Confidential food pantry basket distribution, dry goods, and hot meals." },
  { name: "Food Bank For New York City - Food Finder", url: "https://www.foodbanknyc.org/", helpType: "food", desc: "Map directories to connect neighbors with hyper-local pantry sites." }
];

const SOCIAL_TAGS_POOL = [
  "housing",
  "domestic-violence",
  "counselling-services",
  "healthcare-related",
  "food-security",
  "legal-assessment",
  "clothing-referral",
  "classes-referral"
];

export function SocialServicesPanel() {
  const { success, error: toastError, warning } = useToast();
  const [deleteDocConfirm, setDeleteDocConfirm] = React.useState<string | null>(null);
  const [neighbors, setClients] = useState<Neighbor[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'waiting'>('all');
  
  const [selectedNeighborId, setSelectedNeighborId] = useState<string | null>(null);
  const [neighborDetails, setClientDetails] = useState<Neighbor | null>(null);
  const [socialNotes, setSocialNotes] = useState<SocialCaseNote[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  
  // Custom folder structure inside drive
  const [folders, setFolders] = useState<string[]>(["Root", "Identity Cards", "Affidavits & Letters", "Healthcare Docs", "Housing Leases"]);
  const [selectedFolder, setSelectedFolder] = useState<string>("Root");
  const [showAddFolderInput, setShowAddFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Create Case Note Form State
  const [author, setAuthor] = useState('');
  const [notesOnIndividual, setNotesOnIndividual] = useState('');
  const [particularSensitivities, setParticularSensitivities] = useState('');
  const [suspicionsConcerns, setSuspicionsConcerns] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [proposedActions, setProposedActions] = useState('');
  const [helpProvided, setHelpProvided] = useState('');
  const [selectedNoteTags, setSelectedNoteTags] = useState<string[]>([]);
  const [linkedResources, setLinkedResources] = useState<any[]>([]);
  const [submittingNote, setSubmittingNote] = useState(false);

  // File Upload State
  const [showAddDocForm, setShowAddDocForm] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocType, setNewDocType] = useState('PDF');
  const [newDocTags, setNewDocTags] = useState('Social Work');
  const [newDocText, setNewDocText] = useState('');
  const [uploadFolder, setUploadFolder] = useState('Root');
  
  // Email Importer State
  const [showEmailModal, setShowEmailModal] = useState(false);

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    if (selectedNeighborId) {
      loadClientSocialDetails(selectedNeighborId);
    } else {
      setClientDetails(null);
      setSocialNotes([]);
      setDocuments([]);
    }
  }, [selectedNeighborId]);

  const loadBaseData = async () => {
    try {
      const cRes = await fetch('/api/intakes');
      if (cRes.ok) {
        const cData = await cRes.json();
        setClients(cData);
      }
      const wRes = await fetch('/api/waitlist');
      if (wRes.ok) {
        const wData = await wRes.json();
        setWaitlist(wData);
      }
    } catch (err) {
      console.error('Error loading social work portal base data:', err);
    }
  };

  const loadClientSocialDetails = async (neighborId: string) => {
    try {
      // Find the neighbor
      const match = neighbors.find(c => c.id === neighborId);
      if (match) setClientDetails(match);

      // Load specific social case notes
      const notesRes = await fetch(`/api/intakes/${neighborId}/social-case-notes`);
      if (notesRes.ok) {
        const notesData = await notesRes.json();
        setSocialNotes(notesData);
      }

      // Load associated documents
      const docsRes = await fetch(`/api/intakes/${neighborId}/documents`);
      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData);
      }
    } catch (err) {
      console.error('Error loading neighbor social worker details:', err);
    }
  };

  // Add Case Note Submit
  const handleSaveCaseNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNeighborId) return;

    setSubmittingNote(true);
    try {
      const response = await fetch(`/api/intakes/${selectedNeighborId}/social-case-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: author || "Social Worker Intern",
          authorRole: "social-worker-intern",
          notesOnIndividual,
          particularSensitivities,
          suspicionsConcerns,
          actionsTaken,
          proposedActions,
          helpProvided,
          tags: selectedNoteTags,
          resourceLinks: linkedResources
        })
      });

      if (response.ok) {
        const newRecord = await response.json();
        setSocialNotes(prev => [newRecord, ...prev]);
        
        // Reset case note fields
        setNotesOnIndividual('');
        setParticularSensitivities('');
        setSuspicionsConcerns('');
        setActionsTaken('');
        setProposedActions('');
        setHelpProvided('');
        setSelectedNoteTags([]);
        setLinkedResources([]);
        
        success("Social Service Case Note recorded successfully.");
      } else {
        success("Failed to submit case note payload.");
      }
    } catch (err) {
      success("Error committing social service case note.");
    } finally {
      setSubmittingNote(false);
    }
  };

  // Directory Folders Creation
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const cleanName = newFolderName.trim();
    if (folders.map(f => f.toLowerCase()).includes(cleanName.toLowerCase())) {
      info("Folder already exists.");
      return;
    }
    setFolders(prev => [...prev, cleanName]);
    setNewFolderName("");
    setShowAddFolderInput(false);
    setSelectedFolder(cleanName);
  };

  // File Upload Commit
  const handleCommitDocument = async () => {
    if (!selectedNeighborId || !newDocName.trim()) return;

    try {
      const response = await fetch(`/api/intakes/${selectedNeighborId}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDocName,
          type: newDocType,
          tags: newDocTags.split(',').map(t => t.trim()),
          extractedText: newDocText || `Imported social document in "${uploadFolder}" directory path.`,
          uniqueIdentifier: neighborDetails?.aNumber || 'auto-assign',
          subjectHeading: "SOCIAL SERVICES ARCHIVE"
        })
      });

      if (response.ok) {
        let savedDoc = await response.json();
        // Append folderPath so directory layout knows where it lives in drive location
        savedDoc.folderPath = uploadFolder;
        
        setDocuments(prev => [...prev, savedDoc]);
        
        // Reset fields
        setNewDocName('');
        setNewDocText('');
        setShowAddDocForm(false);
        success("Document successfully archived into neighbor's drive folder location.");
      } else {
        toastError("Failed to register document.");
      }
    } catch (err) {
      console.error(err);
      toastError("Error registering file.");
    }
  };

  // Document deletion
  const handleDeleteDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteDocConfirm(docId); return;
    
    // Deleting locally as well as calling PUT to invalidate or update status if backend allows
    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'deleted'
        })
      });
      if (response.ok) {
        setDocuments(prev => prev.filter(d => d.id !== docId));
        success("Document deleted successfully from drive directory index.");
      }
    } catch (err) {
      console.error(err);
      // fallback delete representation
      setDocuments(prev => prev.filter(d => d.id !== docId));
    }
  };

  // Import Attachments from user's email
  const handleImportMailAttachment = (att: any) => {
    setNewDocName(att.name);
    setNewDocText(att.extractedText || "Extracted from email attachment.");
    setNewDocTags("Email. Attachment, Social Work");
    setUploadFolder(selectedFolder);
    setShowAddDocForm(true);
    setShowEmailModal(false);
    toastError(`Attachment "${att.name}" loaded into Scanner Upload Workbench! Select folder and click Commit below.`);
  };

  // Toggle quick tag additions in Note Creator
  const handleToggleNoteTag = (tag: string) => {
    setSelectedNoteTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // Toggle resource directory links in Note Creator
  const handleToggleResourceLink = (res: any) => {
    const isLinked = Array.isArray(linkedResources) && linkedResources.some((r: any) => r.name === res.name);
    if (isLinked) {
      setLinkedResources(prev => prev.filter(r => r.name !== res.name));
    } else {
      setLinkedResources(prev => [...prev, { name: res.name, url: res.url, helpType: res.helpType }]);
    }
  };

  // Filter Neighbors List
  const waitingIds = waitlist
    .filter(w => w.serviceCategory === 'social-services' || w.serviceCategory === 'other')
    .map(w => w.fullName.toLowerCase().trim());

  const filteredNeighbors = neighbors.filter(c => {
    const matchesSearch = c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (c.aNumber && c.aNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (c.countryOfOrigin && c.countryOfOrigin.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterMode === 'waiting') {
      const isWaiting = waitingIds.includes(c.fullName.toLowerCase().trim());
      return matchesSearch && isWaiting;
    }
    return matchesSearch;
  });

  // Docs inside the active subfolder
  const activeDocsInFolder = documents.filter(doc => {
    const belongs = !doc.folderPath || doc.folderPath === selectedFolder || (selectedFolder === "Root" && doc.folderPath === "Root");
    return belongs && doc.status !== 'deleted';
  });

  return (
    <>
    <ConfirmDialog
      open={deleteDocConfirm !== null}
      title="Delete document"
      message="Permanently delete this document from the neighbor's directory? This cannot be undone."
      destructive
      onConfirm={async () => {
        const id = deleteDocConfirm;
        setDeleteDocConfirm(null);
        if (!id) return;
        try {
          const res = await fetch(`/api/intakes/${selectedNeighborId}/documents/${id}`, { method: 'DELETE' });
          if (res.ok) { success('Document deleted.'); fetchClientData(); }
          else toastError('Failed to delete document.');
        } catch { toastError('Network error deleting document.'); }
      }}
      onCancel={() => setDeleteDocConfirm(null)}
    />
    <div className="h-full flex flex-col sm:grid sm:grid-cols-12 gap-4 sm:gap-5 p-3 sm:p-6 bg-slate-100/50 outline-none select-text max-w-7xl mx-auto w-full">
      
      {/* COLUMN 1: Senders / Neighbor List Queue Panel (5 cols) */}
      <div className="sm:col-span-4 bg-white border border-[var(--line)] shadow-sm rounded-lg flex flex-col h-[280px] sm:h-[82vh]">
        <div className="p-4 border-b border-slate-150 bg-slate-50/70 space-y-3">
          <div className="flex items-center gap-2">
            <Heart className="text-teal-600 fill-current" size={18} />
            <span className="font-serif italic font-extrabold text-sm text-indigo-950 uppercase tracking-tight">Social Work Portal</span>
          </div>

          {/* Tab Filter Toggles */}
          <div className="grid grid-cols-2 border border-indigo-900 overflow-hidden rounded bg-white text-xs font-bold">
            <button
              onClick={() => setFilterMode('all')}
              className={`py-1.5 uppercase transition-all tracking-wider ${filterMode === 'all' ? 'bg-indigo-900 text-white' : 'hover:bg-indigo-50 text-indigo-900'}`}
            >
              All Neighbors ({neighbors.length})
            </button>
            <button
              onClick={() => setFilterMode('waiting')}
              className={`py-1.5 uppercase transition-all tracking-wider flex items-center justify-center gap-1 ${filterMode === 'waiting' ? 'bg-indigo-900 text-white' : 'hover:bg-indigo-50 text-indigo-900'}`}
            >
              <Users size={10} /> Waitlist ({waitlist.filter(w => w.serviceCategory === 'social-services').length})
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <input 
              type="text"
              placeholder="Search by Name or Case ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input text-xs"
            />
          </div>
        </div>

        {/* Neighbor Rows List loop */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
          {filteredNeighbors.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-12">No social neighbors matched in this directory filter.</p>
          ) : (
            filteredNeighbors.map((neighbor) => {
              const isSelected = selectedNeighborId === neighbor.id;
              const isWaiting = waitingIds.includes(neighbor.fullName.toLowerCase().trim());
              const hasNotes = neighbor.relationshipStatus || neighbor.socialServicesHelpCategory;

              return (
                <div
                  key={neighbor.id}
                  onClick={() => setSelectedNeighborId(neighbor.id)}
                  className={`p-3.5 rounded-md text-left cursor-pointer transition-all border ${isSelected ? 'bg-slate-950 text-white border-slate-950' : 'hover:bg-slate-50 border-transparent bg-transparent'}`}
                >
                  <div className="flex justify-between items-start mb-1 text-xs">
                    <span className={`font-mono text-xs px-1 rounded uppercase font-extrabold ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {neighbor.aNumber || "A-N_PENDING"}
                    </span>
                    {isWaiting && (
                      <span className="text-[7.5px] font-black uppercase text-teal-600 bg-teal-50 px-1 border border-teal-200">
                        WAITING DAILY
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-serif font-black tracking-tight">{neighbor.fullName}</h4>
                  
                  <div className="flex justify-between items-center mt-2.5 text-xs font-mono opacity-80">
                    <span>{neighbor.countryOfOrigin || 'Unknown origin'}</span>
                    <span>Lang: {neighbor.preferredLanguage}</span>
                  </div>

                  {/* Indicators */}
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {neighbor.socialServicesHelpCategory && (
                      <span className="text-[7.5px] uppercase font-bold text-amber-900 bg-amber-100 px-1 rounded border border-amber-300">
                        {neighbor.socialServicesHelpCategory.replace('_', ' ')}
                      </span>
                    )}
                    {hasNotes && (
                      <span className="text-[7.5px] uppercase font-bold text-indigo-700 bg-indigo-50 px-1 rounded border border-indigo-200">
                        Case Registered
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* COLUMN 2 & 3: Active Neighbor Case Profile Workstation (8 cols) */}
      <div className="sm:col-span-8 flex flex-col h-[calc(100vh-380px)] sm:h-[82vh] overflow-hidden bg-white border border-[var(--line)] shadow-sm rounded-lg relative">
        <AnimatePresence mode="wait">
          {selectedNeighborId && neighborDetails ? (
            <motion.div
              key={neighborDetails.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              {/* Header profile details panel */}
              <div className="p-3 sm:p-5 border-b border-[var(--line)] bg-[var(--bg-sunken)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase bg-indigo-100 text-indigo-900 border border-indigo-300 px-1.5 py-0.5 rounded">
                      Category: Social Support Case
                    </span>
                    {neighborDetails.priority === 'high' && (
                      <span className="bg-red-500 text-white text-[7.5px] px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold flex items-center gap-1">
                        🚨 EXPEDITED HIGH PRIORITY
                      </span>
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h2 className="section-title">
                      <span>{neighborDetails.fullName}</span>
                    </h2>
                    {neighborDetails.driveFolderId && !neighborDetails.driveFolderId.startsWith('mock') && !neighborDetails.driveFolderId.startsWith('drive-folder') && (
                      <a
                        href={`https://drive.google.com/drive/folders/${neighborDetails.driveFolderId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${neighborDetails.fullName}'s case folder in Google Drive`}
                        title="Open in Google Drive — your Drive permissions apply independently of this app"
                        className="btn btn-success btn-sm"
                      >
                        <ExternalLink size={12} aria-hidden="true" />
                        <span>Open in Drive</span>
                      </a>
                    )}
                  </div>
                  <p className="text-xs font-mono opacity-80 text-slate-600 mt-1">
                    DOB: {neighborDetails.dateOfBirth} • Current shelter shelter: {neighborDetails.currentAddress}
                  </p>
                </div>

                <div className="space-y-1.5 text-left md:text-right shrink-0">
                  <div className="text-xs font-mono">
                    <span className="opacity-50">Assigned ID No: </span>
                    <span className="bg-slate-200 px-1 py-0.5 font-bold uppercase rounded text-indigo-950 font-black">{neighborDetails.aNumber}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    Created at sanctuary: {new Date(neighborDetails.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Main inner workbench tabs */}
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-50/20">
                
                {/* CASE SUMMARY PANEL & FOLDER DOCUMENT DIRECTORIES (Left 5 Cols) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Demographic Mini-Sheet Card */}
                  <div className="bg-white border border-slate-200/80 rounded-lg p-4 shadow-sm space-y-2.5">
                    <h3 className="text-xs uppercase font-bold text-indigo-950 border-b border-indigo-100 pb-1 flex items-center gap-1">
                      <ClipboardList size={14} className="text-teal-600" />
                      <span>Intake Demographics</span>
                    </h3>
                    <div className="space-y-1 text-xs text-slate-700 font-sans">
                      <p><span className="font-bold">Contact Phone:</span> {neighborDetails.phone || 'None'}</p>
                      <p><span className="font-bold">WhatsApp:</span> {neighborDetails.whatsapp || 'None'}</p>
                      <p><span className="font-bold">Preferred Language:</span> {neighborDetails.preferredLanguage}</p>
                      {neighborDetails.otherLanguages && <p><span className="font-bold">Other Languages:</span> {neighborDetails.otherLanguages}</p>}
                      <p><span className="font-bold">Relationship Status:</span> <span className="bg-indigo-50 border border-indigo-200 px-1 uppercase text-xs rounded font-bold">{neighborDetails.relationshipStatus || 'Not Specified'}</span></p>
                      <p><span className="font-bold">Family Details / Emergency:</span> {neighborDetails.emergencyContact || 'None listed'}</p>
                    </div>
                  </div>

                  {/* Drive Folders indexer directories (Ability to Create, add, edit files inside drive directory) */}
                  <div className="bg-white border border-slate-200/80 rounded-lg p-4 shadow-sm flex flex-col space-y-3">
                    <div className="flex justify-between items-center border-b border-indigo-100 pb-1.5">
                      <h4 className="text-xs uppercase font-bold text-indigo-950 flex items-center gap-1.5">
                        <FolderOpen size={14} className="text-teal-600" />
                        <span>Shared Drive Directory</span>
                      </h4>
                      
                      <button 
                        onClick={() => setShowAddFolderInput(!showAddFolderInput)}
                        className="p-1 text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded flex items-center gap-1 text-xs font-black uppercase"
                      >
                        <FolderPlus size={12} />
                        <span>New Folder</span>
                      </button>
                    </div>

                    {/* New folder creation toolbar */}
                    {showAddFolderInput && (
                      <div className="p-2 border border-dashed border-teal-400 bg-teal-500/5 rounded flex items-center gap-2">
                        <input 
                          type="text" 
                          placeholder="e.g. Housing Affidavits"
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          className="flex-1 bg-white border border-slate-300 px-2 py-0.5 text-xs outline-none font-mono"
                        />
                        <button 
                          onClick={handleCreateFolder}
                          className="bg-indigo-900 border border-indigo-950 hover:bg-indigo-950 text-white text-xs font-bold px-2 py-0.5 rounded"
                        >
                          Add
                        </button>
                      </div>
                    )}

                    {/* Active Folder selection line pills */}
                    <div className="flex flex-wrap gap-1 border-b border-dashed border-slate-150 pb-2">
                      {folders.map(fName => (
                        <button
                          key={fName}
                          onClick={() => setSelectedFolder(fName)}
                          className={`text-xs px-2 py-0.5 rounded border uppercase font-mono tracking-tight font-bold transition-all ${
                            selectedFolder === fName 
                              ? 'bg-teal-700 text-white border-teal-700 shadow-sm' 
                              : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                          }`}
                        >
                          📁 {fName}
                        </button>
                      ))}
                    </div>

                    {/* Folder content listings & actions */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase font-bold text-slate-500 italic block">Location: neighbor-directory / {selectedFolder}</span>
                        <div className="flex gap-2">
                          {/* Sync option */}
                          <button
                            onClick={() => setShowEmailModal(true)}
            aria-label="Add attachment from email"
                            className="bg-green-100 hover:bg-green-200 border border-green-300 text-green-950 text-xs font-black uppercase px-2 py-0.5 rounded flex items-center gap-1.5 transition-all"
                          >
                            <Mail size={11} />
                            <span>Import from Email</span>
                          </button>
                          
                          <button 
                            onClick={() => {
                              setUploadFolder(selectedFolder);
                              setNewDocName('');
                              setNewDocText('');
                              setShowAddDocForm(!showAddDocForm);
                            }}
                            className="bg-indigo-900 hover:bg-indigo-950 text-white text-xs font-black uppercase px-2 py-0.5 rounded flex items-center gap-1 transition-all"
                          >
                            <Plus size={11} />
                            <span>Create Document</span>
                          </button>
                        </div>
                      </div>

                      {/* Add File/Document Form Inside directory location */}
                      {showAddDocForm && (
                        <div className="p-3 bg-indigo-50/50 border border-indigo-950/15 rounded space-y-2 font-mono text-xs">
                          <p className="font-bold underline uppercase text-xs tracking-widest text-indigo-950">Add File inside folder "{uploadFolder}"</p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[7.5px] uppercase font-bold opacity-60">File Name</label>
                              <input 
                                type="text" 
                                placeholder="lease_copy.pdf" 
                                value={newDocName}
                                onChange={(e) => setNewDocName(e.target.value)}
                                className="w-full bg-white border border-slate-300 px-2 py-0.5 text-xs outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[7.5px] uppercase font-bold opacity-60">Type</label>
                              <select 
                                value={newDocType}
                                onChange={(e) => setNewDocType(e.target.value)}
                                className="w-full bg-white border border-slate-300 px-2 py-0.5 text-xs cursor-pointer"
                              >
                                <option>PDF</option>
                                <option>Word Doc</option>
                                <option>Scanned JPEG</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[7.5px] uppercase font-bold opacity-60">Tags</label>
                            <input 
                              type="text" 
                              placeholder="Social Report, Housing Lease" 
                              value={newDocTags}
                              onChange={(e) => setNewDocTags(e.target.value)}
                              className="w-full bg-white border border-slate-300 px-2 py-0.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[7.5px] uppercase font-bold opacity-60 font-sans">Extracted Registry Metadata Text</label>
                            <textarea 
                              rows={2} 
                              placeholder="Type or paste doc body metadata here..." 
                              value={newDocText}
                              onChange={(e) => setNewDocText(e.target.value)}
                              className="w-full bg-white border border-slate-300 p-1.5 text-xs font-mono"
                            />
                          </div>

                          <div className="flex justify-end gap-2 text-xs">
                            <button 
                              onClick={() => setShowAddDocForm(false)}
                              className="border border-slate-300 px-2 py-0.5 rounded uppercase"
                            >
                              Cancel
                            </button>
                            <button 
                              disabled={!newDocName}
                              onClick={handleCommitDocument}
                              className="bg-indigo-950 text-white hover:bg-slate-900 border border-indigo-950 px-3 py-0.5 rounded uppercase font-bold"
                            >
                              Add File
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Display files in folder directories structure list */}
                      <div className="space-y-1.5 bg-slate-50 p-2.5 rounded border border-slate-150 min-h-[110px] max-h-[220px] overflow-y-auto">
                        {activeDocsInFolder.length === 0 ? (
                          <p className="text-xs text-slate-400 italic text-center py-6">Directory "{selectedFolder}" is currently empty.</p>
                        ) : (
                          activeDocsInFolder.map(doc => (
                            <div 
                              key={doc.id}
                              className="flex items-center justify-between p-2 bg-white border border-slate-200 text-xs rounded hover:border-indigo-900 transition-all font-mono"
                            >
                              <div className="flex items-center gap-2 truncate pr-4">
                                <FileText size={13} className="text-indigo-900 shrink-0" />
                                <div className="truncate">
                                  <span className="font-extrabold text-slate-800 truncate block">{doc.name}</span>
                                  <span className="text-[7.5px] opacity-50 block uppercase">{doc.tags.join(', ')} • {doc.type}</span>
                                </div>
                              </div>
                              <button 
                                onClick={(e) => handleDeleteDocument(doc.id, e)}
                                className="p-1 hover:bg-red-50 text-red-600 hover:text-red-700 transition-all rounded"
                                title="Delete file from directory"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                    </div>
                  </div>

                  {/* Predefined Local Harlem/Angels Resources Directories */}
                  <div className="bg-white border border-slate-200/80 rounded-lg p-4 shadow-sm space-y-3.5">
                    <h3 className="text-xs uppercase font-bold text-indigo-950 border-b border-indigo-150 pb-1 flex items-center gap-1.5">
                      <ExternalLink size={13} className="text-teal-600 animate-pulse" />
                      <span>Social Worker Resource References</span>
                    </h3>
                    
                    <p className="text-xs text-slate-500 font-mono italic leading-relaxed">
                      Select below to append referral link badges to the active case file note.
                    </p>

                    <div className="space-y-2 max-h-[140px] overflow-y-auto p-1 bg-slate-50 border rounded">
                      {CONSTANT_RESOURCES.map(res => {
                        const isLinked = Array.isArray(linkedResources) && linkedResources.some((r: any) => r.name === res.name);
                        return (
                          <div 
                            key={res.name}
                            onClick={() => handleToggleResourceLink(res)}
                            className={`p-2.5 rounded border transition-all cursor-pointer text-left ${isLinked ? 'bg-indigo-900 border-indigo-900 text-white' : 'bg-white hover:bg-indigo-50 text-slate-800'}`}
                          >
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-extrabold truncate">{res.name}</span>
                              <span className={`text-[7.5px] uppercase px-1 rounded ${isLinked ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-900 font-bold'}`}>{res.helpType}</span>
                            </div>
                            <p className="text-xs mt-0.5 opacity-85">{res.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* THE SOCIAL WORK CASE RECORDS FEED & CREATE FORM (Right 7 Cols) */}
                <div className="lg:col-span-7 flex flex-col space-y-6">
                  
                  {/* Create New Social Services Case Record Form */}
                  <div className="bg-white border-2 border-indigo-950 rounded-lg p-5 shadow">
                    <h3 className="font-serif italic font-extrabold text-sm text-indigo-950 border-b-2 border-indigo-950 pb-2 mb-4 flex items-center gap-2">
                      <Edit3 className="text-indigo-900" size={16} />
                      <span>Add Social Work Record & Observations</span>
                    </h3>

                    <form onSubmit={handleSaveCaseNote} className="space-y-4 text-xs font-mono">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase font-bold opacity-60 mb-1">Intern Name / Recorder</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Rachel Adams, MSW"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-350 px-2.5 py-1 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase font-bold opacity-60 mb-1">Author Role</label>
                          <input 
                            type="text" 
                            disabled
                            placeholder="Social Worker Intern"
                            className="w-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-slate-500 font-bold uppercase text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs uppercase font-black text-indigo-950 mb-1">Notes on Individual (aspects to keep in mind):</label>
                          <textarea 
                            rows={2}
                            required
                            placeholder="Describe physical/mental well-being, engagement behaviors and specifics to be mindful of..."
                            value={notesOnIndividual}
                            onChange={(e) => setNotesOnIndividual(e.target.value)}
                            className="w-full border border-slate-300 p-2 bg-slate-50"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase font-black text-indigo-950 mb-1">Particular Sensitivities:</label>
                          <textarea 
                            rows={2}
                            placeholder="e.g. PTSD triggers, language discomforts, shelter housing anxieties..."
                            value={particularSensitivities}
                            onChange={(e) => setParticularSensitivities(e.target.value)}
                            className="w-full border border-slate-300 p-2 bg-slate-50"
                          />
                        </div>
                      </div>

                      {/* CONFIDENTIAL SUSPICIONS & UNVERIFIED CONCERNS (RESTRICTED FOR SOCIAL WORKERS) */}
                      <div className="p-3 bg-rose-50 border border-rose-300/60 rounded">
                        <label className="block text-xs uppercase font-bold text-rose-900 mb-1 flex items-center gap-1.5 font-sans">
                          <ShieldAlert size={12} className="text-red-700" />
                          <span>Confidential Suspicions / Unverified Concerns (Restricted Intern Eyes Only)</span>
                        </label>
                        <textarea 
                          rows={1.5}
                          placeholder="Note any unverified vulnerabilities, suspicions, domestic abuse risks or trafficking warnings confidentially..."
                          value={suspicionsConcerns}
                          onChange={(e) => setSuspicionsConcerns(e.target.value)}
                          className="w-full border border-rose-200 p-2 text-rose-950 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-bold text-slate-600 mb-1">What Help Was Provided & Actions Taken:</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <span className="block text-[7.5px] uppercase opacity-55 mb-0.5">Actions Taken</span>
                            <textarea 
                              rows={1.5}
                              placeholder="e.g. Contacted central intake housing office"
                              value={actionsTaken}
                              onChange={(e) => setActionsTaken(e.target.value)}
                              className="w-full border border-slate-3 w-full bg-slate-50 px-2 py-1"
                            />
                          </div>
                          <div>
                            <span className="block text-[7.5px] uppercase opacity-55 mb-0.5">Proposed Actions</span>
                            <textarea 
                              rows={1.5}
                              placeholder="e.g. File housing affidavit Monday"
                              value={proposedActions}
                              onChange={(e) => setProposedActions(e.target.value)}
                              className="w-full border border-slate-3 w-full bg-slate-50 px-2 py-1"
                            />
                          </div>
                          <div>
                            <span className="block text-[7.5px] uppercase opacity-55 mb-0.5">Help Provided</span>
                            <textarea 
                              rows={1.5}
                              placeholder="e.g. Handed MetroCard & St. Edward food pantry referral"
                              value={helpProvided}
                              onChange={(e) => setHelpProvided(e.target.value)}
                              className="w-full border border-slate-3 w-full bg-slate-50 px-2 py-1"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Social Notes Tags Pool */}
                      <div>
                        <label className="block text-xs uppercase font-bold text-slate-600 mb-1.5">Configure Case Tags (Sought, Offered, Rendered):</label>
                        <div className="flex flex-wrap gap-1">
                          {SOCIAL_TAGS_POOL.map(tag => {
                            const isSelected = selectedNoteTags.includes(tag);
                            return (
                              <button
                                type="button"
                                key={tag}
                                onClick={() => handleToggleNoteTag(tag)}
                                className={`text-xs px-2 py-0.5 border rounded uppercase font-bold font-mono transition-all ${
                                  isSelected 
                                    ? 'bg-slate-900 border-slate-900 text-white' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isSelected ? '✓ ' : '+ '} {tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Display Selected Linked Resources preview inside creator */}
                      {linkedResources.length > 0 && (
                        <div className="p-2 border border-indigo-900/10 bg-indigo-50/20 rounded flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-extrabold text-indigo-900">Referrals Injected:</span>
                          {linkedResources.map(r => (
                            <span key={r.name} className="px-1.5 py-0.5 bg-indigo-900 text-white text-xs uppercase rounded font-bold">{r.name.substring(0, 15)}...</span>
                          ))}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submittingNote}
                        className="w-full py-2 bg-indigo-950 text-white font-serif italic text-xs font-bold uppercase rounded hover:bg-indigo-900 disabled:opacity-50 transition-all shadow flex items-center justify-center gap-2"
                      >
                        <Save size={13} />
                        <span>{submittingNote ? 'Storing Case Observations...' : 'Commit Work Record'}</span>
                      </button>

                    </form>
                  </div>

                  {/* Historical Cases Observation Notes Log Timeline feed */}
                  <div className="space-y-4 pr-1">
                    <h3 className="text-xs uppercase tracking-wider font-extrabold text-indigo-950 border-b border-indigo-150 pb-1.5 flex items-center gap-1.5">
                      <Archive size={14} className="text-purple-700" />
                      <span>Past Case Record Observations Entries ({socialNotes.length})</span>
                    </h3>

                    <div className="space-y-3.5 max-h-[300px] overflow-y-auto">
                      {socialNotes.length === 0 ? (
                        <p className="text-xs text-slate-400 italic py-10 text-center font-sans">No previous MSW/Social Work notes stored for this neighbor.</p>
                      ) : (
                        socialNotes.map((note) => (
                          <div 
                            key={note.id}
                            className="bg-white border border-slate-200 hover:border-slate-350 p-4 rounded-lg shadow-sm space-y-3 font-mono text-xs"
                          >
                            <div className="flex justify-between items-center bg-slate-50 px-2.5 py-1 text-xs rounded border border-slate-150">
                              <span className="font-black text-indigo-950">Recorded by: {note.author} ({note.authorRole})</span>
                              <span className="text-xs opacity-75">{new Date(note.date).toLocaleString()}</span>
                            </div>

                            <div className="space-y-2 text-slate-700 leading-normal font-sans">
                              {note.notesOnIndividual && (
                                <p>
                                  <span className="font-mono text-xs font-bold uppercase text-slate-550 block">📝 Notes on Individual:</span> 
                                  <span>{note.notesOnIndividual}</span>
                                </p>
                              )}
                              
                              {note.particularSensitivities && (
                                <p>
                                  <span className="font-mono text-xs font-bold uppercase text-slate-550 block">⚠️ Sensitivities Details:</span> 
                                  <span>{note.particularSensitivities}</span>
                                </p>
                              )}

                              {note.suspicionsConcerns && (
                                <div className="p-2 border border-rose-100 bg-rose-50 rounded text-rose-950 text-xs">
                                  <span className="font-mono text-xs font-bold uppercase text-rose-900 block flex items-center gap-1">
                                    <ShieldAlert size={11} className="text-rose-700 shrink-0" />
                                    <span>Suspicion or concerns warnings:</span>
                                  </span> 
                                  <p className="mt-1 font-mono italic">{note.suspicionsConcerns}</p>
                                </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-slate-100 pt-2.5 mt-2.5 text-xs">
                                {note.actionsTaken && (
                                  <div>
                                    <span className="font-mono text-xs font-bold uppercase text-indigo-800 tracking-tight block">Actions Taken:</span>
                                    <span className="text-slate-600 italic font-sans">{note.actionsTaken}</span>
                                  </div>
                                )}
                                {note.proposedActions && (
                                  <div>
                                    <span className="font-mono text-xs font-bold uppercase text-indigo-800 tracking-tight block">Proposed Next:</span>
                                    <span className="text-slate-600 italic font-sans">{note.proposedActions}</span>
                                  </div>
                                )}
                                {note.helpProvided && (
                                  <div>
                                    <span className="font-mono text-xs font-bold uppercase text-indigo-800 tracking-tight block">Help Rendered:</span>
                                    <span className="text-slate-600 italic font-sans">{note.helpProvided}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Tags and Resources Linked section */}
                            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-dashed border-slate-150 items-center">
                              {note.tags && note.tags.map(t => (
                                <span key={t} className="bg-slate-100 text-slate-700 text-xs font-bold uppercase px-1.5 py-0.5 rounded font-mono">
                                  #{t}
                                </span>
                              ))}

                              {note.resourceLinks && note.resourceLinks.map(r => (
                                <a 
                                  key={r.name}
                                  href={r.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="bg-indigo-50 border border-indigo-200 text-indigo-950 hover:bg-indigo-100 text-xs font-bold uppercase px-1.5 py-0.5 rounded flex items-center gap-1"
                                >
                                  <span>{r.name.substring(0, 18)}...</span>
                                  <ExternalLink size={9} />
                                </a>
                              ))}
                            </div>

                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 font-sans italic py-40">
              <ClipboardList size={40} className="text-slate-300 mb-2.5" />
              <h3 className="text-base font-bold text-slate-500 font-serif">Awaiting Neighbor Registry Selection</h3>
              <p className="text-xs max-w-sm mx-auto mt-1 leading-relaxed text-slate-400">
                Choose an active case file, or a waitlisted checked-in neighbor from the list to synchronize notes and files with MSW observers.
              </p>
            </div>
          )}
        </AnimatePresence>

        {/* Global Floating Email Sync modal Portal */}
        <AnimatePresence>
          {showEmailModal && (
            <EmailSyncModal 
              onClose={() => setShowEmailModal(false)}
              onImportAttachment={handleImportMailAttachment}
            />
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
