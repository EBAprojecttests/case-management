import { useToast } from './Toast';
import { MeetingAgendaPanel, buildAgendaText } from './MeetingAgendaPanel';
import React, { useState, useEffect } from "react";
import { 
  Users, 
  Calendar as CalendarIcon, 
  Clock, 
  Settings, 
  FileText, 
  Mail, 
  Plus, 
  Trash2, 
  UserPlus, 
  CheckCircle2, 
  Clock3, 
  AlertTriangle, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  Send,
  Flag,
  Globe,
  Bell,
  ArrowRight,
  Filter,
  Check,
  Building,
  Briefcase,
  DollarSign,
  Printer,
  ShieldAlert,
  FolderSync,
  FileSpreadsheet,
  X,
  Upload,
  CalendarDays
} from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday } from "date-fns";

interface CollaborationHubProps {
  userRole: string; // 'manager' | 'lawyer' | 'director' | 'volunteer-manager' | 'content-manager' | 'contributor' | 'viewer'
  userEmail?: string;
}

interface Team {
  id: string;
  name: string;
  purpose: string;
  createdAt: string;
  memberEmails: string[];
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  type: 'neighbor' | 'grant' | 'internal';
  neighborId?: string;
  neighborName?: string;
  isCompleted?: boolean;
}

interface UserSchedule {
  id: string;
  email: string;
  date: string;
  status: 'in-person' | 'remote' | 'tentative-in-person' | 'tentative-remote' | 'vacation' | 'not-reachable' | 'dnd' | 'not-present';
}

interface CenterConfig {
  openDays: string[];
  openHours: string;
  deadlineNDaysBefore: number;
  designatedManagersToNotify: string[];
}

interface ReviewDocSettings {
  templateText: string;
  fields: string[];
}

interface ReviewEntryState {
  neighborId: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  notes: string;
  excludedFromBlast: boolean;
}

interface DriveLocation {
  id: string;
  name: string;
  path: string;
}

interface Reimbursement {
  id: string;
  requester: string;
  requesterEmail: string;
  amount: number;
  purpose: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  invoiceAttached: boolean;
  invoiceName: string | null;
  invoiceDataUrl: string | null;
  requiresInvoice: boolean;
  createdAt: string;
}

export function CollaborationHub({ userRole, userEmail = "director@yourdomain.org" }: CollaborationHubProps) {
  const { success, error: toastError, warning, info } = useToast();
  const [subTab, setSubTab] = useState<'calendar' | 'teams' | 'ops' | 'reviews' | 'reimbursements' | 'driveLocations' | 'meetings'>('calendar');
  
  // Backend States
  const [teams, setTeams] = useState<Team[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [schedules, setSchedules] = useState<UserSchedule[]>([]);
  const [centerConfig, setCenterConfig] = useState<CenterConfig>({
    openDays: ["Monday", "Wednesday", "Friday"],
    openHours: "09:00 - 17:00",
    deadlineNDaysBefore: 2,
    designatedManagersToNotify: ["director@yourdomain.org"]
  });
  const [docSettings, setDocSettings] = useState<ReviewDocSettings>({
    templateText: "[FULL_NAME], [COUNTRY_OF_ORIGIN], [A_NUMBER]\nProcess Notes: [PROCESS_NOTES]\nDeadlines: [FUTURE_DEADLINES]",
    fields: ["fullName", "countryOfOrigin", "aNumber", "processNotes", "futureDeadlines"]
  });
  const [reviewEntries, setReviewEntries] = useState<Record<string, ReviewEntryState>>({});
  const [neighbors, setNeighbors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [staffUsers, setStaffUsers] = useState<any[]>([]);

  // Drive locations & delegated users states
  const [driveLocations, setDriveLocations] = useState<DriveLocation[]>([]);
  const [delegatedDriveUser, setDelegatedDriveUser] = useState<string>("");
  const [delegatedEmailInput, setDelegatedEmailInput] = useState<string>("");
  const [newLocName, setNewLocName] = useState("");
  const [newLocPath, setNewLocPath] = useState("");
  const [driveSuccess, setDriveSuccess] = useState("");

  // Reimbursements states
  const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
  const [reimbAmount, setReimbAmount] = useState("");
  const [reimbPurpose, setReimbPurpose] = useState("");
  const [reimbDate, setReimbDate] = useState(new Date().toISOString().split('T')[0]);
  const [reimbInvoiceAttached, setReimbInvoiceAttached] = useState(false);
  const [reimbInvoiceName, setReimbInvoiceName] = useState("");
  const [reimbInvoiceDataUrl, setReimbInvoiceDataUrl] = useState("");
  const [reimbRequiresInvoiceOption, setReimbRequiresInvoiceOption] = useState(false);
  const [reimbFilterStart, setReimbFilterStart] = useState("");
  const [reimbFilterEnd, setReimbFilterEnd] = useState("");
  const [reimbSuccess, setReimbSuccess] = useState("");
  const [printSummary, setPrintSummary] = useState(false);
  const [printItem, setPrintItem] = useState<Reimbursement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Multi-date selection attendance states
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<UserSchedule['status']>('in-person');
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<number>(5); // 5 = June
  const [selectedDayString, setSelectedDayString] = useState("2026-06-01");

  // General forms / Modals
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamPurpose, setNewTeamPurpose] = useState("");
  const [newTeamMembers, setNewTeamMembers] = useState("");

  const [showEventModal, setShowEventModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventType, setNewEventType] = useState<'neighbor' | 'grant' | 'internal'>('internal');
  const [newEventNeighborId, setNewEventNeighborId] = useState("");

  // Email blast trigger configurations
  const [emailRecipients, setEmailRecipients] = useState("");
  const [savedMailingLists, setSavedMailingLists] = useState<{ id: string; name: string; recipients: string }[]>([]);
  const [newListName, setNewListName] = useState("");
  const [showSaveList, setShowSaveList] = useState(false);
  const [blastFrequency, setBlastFrequency] = useState("Weekly - Evening before meetings");
  const [blastSuccess, setBlastSuccess] = useState(false);
  const [compiledReviewContent, setCompiledReviewContent] = useState("");

  // Priority and schedule filter views
  const [eventFilter, setEventFilter] = useState<'all' | 'neighbor' | 'grant' | 'internal'>('all');

  // Load All Server Data on Mount
  useEffect(() => {
    fetchData();
  }, [subTab]);

  // Load saved mailing lists from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('elbarrio_mailing_lists');
      if (stored) setSavedMailingLists(JSON.parse(stored));
    } catch {}
  }, []);

  const saveMailingList = () => {
    if (!newListName.trim() || !emailRecipients.trim()) return;
    const list = { id: 'ml-' + Date.now(), name: newListName.trim(), recipients: emailRecipients.trim() };
    const updated = [...savedMailingLists, list];
    setSavedMailingLists(updated);
    try { localStorage.setItem('elbarrio_mailing_lists', JSON.stringify(updated)); } catch {}
    setNewListName("");
    setShowSaveList(false);
  };

  const deleteMailingList = (id: string) => {
    const updated = savedMailingLists.filter(l => l.id !== id);
    setSavedMailingLists(updated);
    try { localStorage.setItem('elbarrio_mailing_lists', JSON.stringify(updated)); } catch {}
  };


  const fetchData = async () => {
    setLoading(true);
    try {
      const [teamsRes, eventsRes, schedRes, configRes, settingsRes, entriesRes, neighborsRes, driveRes, reimbRes, staffRes] = await Promise.all([
        fetch("/api/collaboration/teams").then(r => r.json()),
        fetch("/api/collaboration/calendar").then(r => r.json()),
        fetch("/api/collaboration/schedules").then(r => r.json()).catch(() => []),
        fetch("/api/collaboration/config").then(r => r.json()),
        fetch("/api/collaboration/review-settings").then(r => r.json()),
        fetch("/api/collaboration/review-entries").then(r => r.json()),
        fetch("/api/intakes").then(r => r.json()),
        fetch("/api/settings/drive-locations").then(r => r.json()),
        fetch("/api/reimbursements").then(r => r.json()).catch(() => []),
        fetch("/api/settings/staff-users").then(r => r.json()).catch(() => [])
      ]);

      setTeams(teamsRes || []);
      setEvents(eventsRes || []);
      setSchedules(schedRes || []);
      setCenterConfig(configRes);
      setDocSettings(settingsRes);
      setReviewEntries(entriesRes || {});
      setNeighbors(neighborsRes || []);
      setDriveLocations(driveRes.driveLocations || []);
      setDelegatedDriveUser(driveRes.delegatedDriveUser || "");
      setDelegatedEmailInput(driveRes.delegatedDriveUser || "");
      setReimbursements(reimbRes || []);
    } catch (err) {
      console.error("Critical error fetching collaboration payload:", err);
    } finally {
      setLoading(false);
    }
  };

  // Check if current user is Whitelisted Delegated Admin
  const isDriveAdmin = userRole === 'director' || userRole === 'manager' || (userEmail && delegatedDriveUser && userEmail.toLowerCase().trim() === delegatedDriveUser.toLowerCase().trim());

  // Determine adaptiveness of deadlines based on Center Hours of Operation
  const calculateAdaptiveDeadline = (externalDateStr: string, offsetDays: number = 0): { date: string; explanation: string } => {
    if (!externalDateStr) return { date: "", explanation: "" };
    const date = new Date(externalDateStr + "T00:00:00");
    if (isNaN(date.getTime())) {
      return { date: externalDateStr, explanation: "Fallback" };
    }

    const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const openDaysList = centerConfig.openDays && centerConfig.openDays.length > 0 
      ? centerConfig.openDays 
      : ["Monday", "Wednesday", "Friday"];

    let adaptiveDate = new Date(date.getTime());
    adaptiveDate.setDate(adaptiveDate.getDate() - offsetDays);

    let safetyCounter = 25;
    while (safetyCounter > 0) {
      const dayName = DAYS_OF_WEEK[adaptiveDate.getDay()];
      if (openDaysList.includes(dayName)) {
        break; 
      }
      adaptiveDate.setDate(adaptiveDate.getDate() - 1);
      safetyCounter--;
    }

    const activeFormat = format(adaptiveDate, "yyyy-MM-dd");
    return {
      date: activeFormat,
      explanation: `Calculated from specified operational times context (Open days: ${openDaysList.join(', ')}). Adjusted internal target timeline maps to ${activeFormat}, ${format(adaptiveDate, "EEEE")} (${offsetDays} days safety offset).`
    };
  };

  // Save Drive configurations
  const handleSaveDriveSettings = async (locationsToSave?: DriveLocation[], delegatedToSave?: string) => {
    const backupLocations = locationsToSave || driveLocations;
    const backupDelegated = delegatedToSave !== undefined ? delegatedToSave : delegatedDriveUser;

    try {
      const res = await fetch("/api/settings/drive-locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driveLocations: backupLocations,
          delegatedDriveUser: backupDelegated
        })
      });
      if (res.ok) {
        const data = await res.json();
        setDriveLocations(data.driveLocations);
        setDelegatedDriveUser(data.delegatedDriveUser);
        setDriveSuccess("Shared drive mapping settings stored successfully!");
        setTimeout(() => setDriveSuccess(""), 4000);
      } else {
        const err = await res.json();
        toastError(err.message || "Failed to commit Google Drive settings");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDriveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName || !newLocPath) return;
    const newLoc: DriveLocation = {
      id: "loc_" + Date.now(),
      name: newLocName,
      path: newLocPath
    };
    const updated = [...driveLocations, newLoc];
    setDriveLocations(updated);
    setNewLocName("");
    setNewLocPath("");
    handleSaveDriveSettings(updated, delegatedDriveUser);
  };

  const handleRemoveDriveLocation = (id: string) => {
    const updated = driveLocations.filter(loc => loc.id !== id);
    setDriveLocations(updated);
    handleSaveDriveSettings(updated, delegatedDriveUser);
  };

  // Submit Reimbursements
  const handleFormReimbursementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseFloat(reimbAmount);
    if (isNaN(cleanAmount) || cleanAmount <= 0 || !reimbPurpose) {
      info("Please specify a valid positive amount and purpose.");
      return;
    }

    try {
      const res = await fetch("/api/reimbursements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: cleanAmount,
          purpose: reimbPurpose,
          date: reimbDate,
          invoiceAttached: reimbInvoiceAttached,
          invoiceName: reimbInvoiceAttached ? reimbInvoiceName || "invoice_receipt.pdf" : null,
          invoiceDataUrl: reimbInvoiceAttached ? reimbInvoiceDataUrl || "data:application/pdf;base64,SIMULATED..." : null,
          requiresInvoice: reimbRequiresInvoiceOption
        })
      });

      if (res.ok) {
        const newItem = await res.json();
        setReimbursements(prev => [newItem, ...prev]);
        setReimbAmount("");
        setReimbPurpose("");
        setReimbInvoiceAttached(false);
        setReimbInvoiceName("");
        setReimbInvoiceDataUrl("");
        setReimbRequiresInvoiceOption(false);
        setReimbSuccess("Reimbursement claim successfully registered for review!");
        setTimeout(() => setReimbSuccess(""), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveReimbursement = async (id: string) => {
    try {
      const res = await fetch(`/api/reimbursements/${id}/approve`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setReimbursements(prev => prev.map(r => r.id === id ? data : r));
      } else {
        const err = await res.json();
        toastError(err.message || "Failed to approve reimbursement request.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectReimbursement = async (id: string) => {
    try {
      const res = await fetch(`/api/reimbursements/${id}/reject`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setReimbursements(prev => prev.map(r => r.id === id ? data : r));
      } else {
        const err = await res.json();
        toastError(err.message || "Failed to reject reimbursement request.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleInvoiceRequired = async (id: string) => {
    try {
      const res = await fetch(`/api/reimbursements/${id}/toggle-invoice-required`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setReimbursements(prev => prev.map(r => r.id === id ? data : r));
      } else {
        const err = await res.json();
        toastError(err.message || "Failed to toggle invoice required status.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mock Invoice simulated attachments
  const simulateInvoiceSelect = (fileName: string) => {
    setReimbInvoiceAttached(true);
    setReimbInvoiceName(fileName);
    setReimbInvoiceDataUrl("data:application/pdf;base64,JVBERi0xLjQKJ..." + Math.random().toString(36).substring(3));
  };

  // Drag and drop attachment helper
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => {
    setDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      simulateInvoiceSelect(file.name);
    }
  };

  // Bulk Availability Scheduler Submit
  const handleSaveBulkAttendance = async () => {
    if (selectedDates.length === 0) {
      info("Please select dates in the calendar grid first by clicking on individual date squares!");
      return;
    }

    try {
      const res = await fetch("/api/collaboration/schedules/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          dates: selectedDates,
          status: bulkStatus
        })
      });

      if (res.ok) {
        const refreshedScheds = await fetch("/api/collaboration/schedules").then(r => r.json());
        setSchedules(refreshedScheds || []);
        setSelectedDates([]);
        toastError(`Successfully rostered ${selectedDates.length} days as "${bulkStatus.toUpperCase()}"! Logged on the secure workspace list.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Pre-configured ranges for multi-select
  const handleSelectAllWeekdays = () => {
    const days = getDaysInMonth(viewYear, viewMonth);
    const weekdays = days
      .filter(d => d.getDay() !== 0 && d.getDay() !== 6)
      .map(d => format(d, "yyyy-MM-dd"));
    setSelectedDates(weekdays);
  };

  const handleToggleDateSelection = (dateStr: string) => {
    setSelectedDates(prev => 
      prev.includes(dateStr) ? prev.filter(d => d !== dateStr) : [...prev, dateStr]
    );
  };

  // Calendar render math helper
  const getDaysInMonth = (year: number, month: number) => {
    const start = startOfMonth(new Date(year, month, 1));
    const end = endOfMonth(start);
    return eachDayOfInterval({ start, end });
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  // Team assemblies CRUD
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;
    try {
      const res = await fetch("/api/collaboration/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTeamName,
          purpose: newTeamPurpose,
          memberEmails: newTeamMembers.split(",").map(m => m.trim()).filter(Boolean)
        })
      });
      if (res.ok) {
        const data = await res.json();
        setTeams(prev => [...prev, data]);
        setNewTeamName("");
        setNewTeamPurpose("");
        setNewTeamMembers("");
        setShowTeamModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Review System & Email Blast triggers
  const compileReviewDraft = () => {
    let draft = `EL BARRIO ANGELS - CHRONOLOGICAL CASE STATUS REVIEW SHEET\n`;
    draft += `Report Generated At: ${new Date().toLocaleString()}\n`;
    draft += `===========================================================\n\n`;

    neighbors.forEach(n => {
      const entrySettings = reviewEntries[n.id] || { priority: 'medium', notes: '', excludedFromBlast: false };
      if (entrySettings.excludedFromBlast) return;

      let block = docSettings.templateText;
      block = block.replace("[FULL_NAME]", n.fullName || "N/A");
      block = block.replace("[COUNTRY_OF_ORIGIN]", n.countryOfOrigin || "N/A");
      block = block.replace("[A_NUMBER]", n.aNumber || "N/A");
      block = block.replace("[PROCESS_NOTES]", entrySettings.notes || "No pending status notes filed.");
      
      const mappedEvents = events.filter(e => e.neighborId === n.id);
      const datesText = mappedEvents.length > 0 
        ? mappedEvents.map(e => `${e.title} on ${e.date}`).join("; ")
        : "None registered.";
      block = block.replace("[FUTURE_DEADLINES]", datesText);

      draft += `[Neighbor ID: ${n.id}] [Priority: ${entrySettings.priority.toUpperCase()}]\n${block}\n`;
      draft += `-----------------------------------------------------------\n`;
    });
    setCompiledReviewContent(draft);
  };

  const handleSaveReviewEntry = async (neighborId: string, priority: string, notes: string, excludedFromBlast: boolean) => {
    try {
      const res = await fetch("/api/collaboration/review-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ neighborId, priority, notes, excludedFromBlast })
      });
      if (res.ok) {
        const saved = await res.json();
        setReviewEntries(prev => ({
          ...prev,
          [neighborId]: saved
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Calendar events handlers
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventDate) return;

    let targetNeighbor = neighbors.find(n => n.id === newEventNeighborId);

    try {
      const res = await fetch("/api/collaboration/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newEventTitle,
          date: newEventDate,
          description: newEventDesc,
          type: newEventType,
          neighborId: newEventNeighborId || undefined,
          neighborName: targetNeighbor ? targetNeighbor.fullName : undefined
        })
      });
      if (res.ok) {
        const event = await res.json();
        setEvents(prev => [...prev, event]);
        setNewEventTitle("");
        setNewEventDate("");
        setNewEventDesc("");
        setNewEventNeighborId("");
        setShowEventModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      const res = await fetch(`/api/collaboration/calendar/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEvents(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCenterConfig = async () => {
    try {
      const res = await fetch("/api/collaboration/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openDays: centerConfig.openDays,
          openHours: centerConfig.openHours,
          deadlineNDaysBefore: Number(centerConfig.deadlineNDaysBefore)
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCenterConfig(data);
        success("Operation Configurations saved successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Single Date Handler
  const handleSaveAttendanceSingle = async (status: UserSchedule['status']) => {
    try {
      const res = await fetch("/api/collaboration/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          date: selectedDayString,
          status
        })
      });
      if (res.ok) {
        const payload = await res.json();
        setSchedules(prev => {
          const removed = prev.filter(s => !(s.email === userEmail && s.date === selectedDayString));
          return [...removed, payload];
        });
        toastError(`Registered ${selectedDayString} as ${status.toUpperCase()}!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerBlast = async () => {
    setBlastSuccess(false);
    try {
      const res = await fetch("/api/collaboration/trigger-email-blast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients: emailRecipients.split(",").map(r => r.trim()),
          emailBody: compiledReviewContent,
          senderEmail: userEmail,
          triggerTime: new Date().toISOString()
        })
      });
      if (res.ok) {
        setBlastSuccess(true);
        setTimeout(() => setBlastSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter reimbursements by dates
  const filteredReimbursements = reimbursements.filter(r => {
    if (reimbFilterStart && r.date < reimbFilterStart) return false;
    if (reimbFilterEnd && r.date > reimbFilterEnd) return false;
    return true;
  });

  const totalFilteredAmount = filteredReimbursements.reduce((sum, item) => sum + item.amount, 0);

  // Calendar dates details lookup
  const monthDays = getDaysInMonth(viewYear, viewMonth);
  const formattedMonthName = format(new Date(viewYear, viewMonth, 1), "MMMM yyyy");

  return (
    <div className="space-y-8 font-mono">
      {/* Title block */}
      <div className="border border-slate-350 bg-slate-500/5 p-6 rounded flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-indigo-700 block mb-1">Collaboration & Operations Desk</span>
          <h1 className="text-xl font-serif italic font-bold text-slate-900 dark:text-zinc-100">Teams, Calendars & Financials Desk</h1>
          <p className="text-xs opacity-60 max-w-2xl mt-1 leading-relaxed">
            Register user schedules via multi-date calendar tools, handle financial reimbursement requests with receipt slips, and link folders to Whitelisted Google Drive shared paths.
          </p>
        </div>
        
        {/* Horizontal Navigation tabs */}
        <div className="flex flex-wrap gap-1 border border-slate-350 p-1 bg-white dark:bg-zinc-900 rounded shrink-0">
          {[
            { id: 'calendar', label: 'Operations Calendar', icon: CalendarIcon },
            { id: 'teams', label: 'Project Teams', icon: Users },
            { id: 'reimbursements', label: 'Reimbursements', icon: Briefcase },
            { id: 'driveLocations', label: 'Drive Locations', icon: FolderSync },
            { id: 'reviews', label: 'Weekly Reviews', icon: FileText },
            { id: 'meetings', label: 'Meetings & Agendas', icon: CalendarDays },
            ...((userRole === 'director' || userRole === 'manager') ? [
              { id: 'ops', label: 'Operational Setup', icon: Settings }
            ] : [])
          ].map((tab) => (
            <button
              id={`collab-hub-tab-${tab.id}`}
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3 py-1.5 uppercase font-bold text-xs tracking-tight transition-all flex items-center gap-1.5 ${subTab === tab.id ? 'bg-slate-900 text-white dark:bg-white dark:text-zinc-900' : 'hover:bg-slate-100 dark:hover:bg-zinc-800'}`}
            >
              <tab.icon size={11} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="p-12 text-center text-xs opacity-60">
          Loading synchronized operations databases...
        </div>
      )}

      {!loading && (
        <div className="space-y-6">
          {/* SUBTAB 1: OPERATIONS CALENDAR */}
          {subTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-4 sm:gap-5">
              {/* Left Side: Events List */}
              <div className="lg:col-span-2 border border-slate-350 bg-white dark:bg-zinc-900 p-3 sm:p-5 rounded space-y-3 sm:space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <CalendarIcon size={14} className="text-indigo-700" />
                    <h3 className="text-xs uppercase font-bold">Deadlines & Process Schedule</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={eventFilter}
                      onChange={(e) => setEventFilter(e.target.value as any)}
                      className="bg-slate-100 dark:bg-zinc-950 border border-slate-300 text-xs font-bold p-1 rounded font-mono outline-none"
                    >
                      <option value="all">All Deadlines</option>
                      <option value="neighbor">Neighbors</option>
                      <option value="grant">Grants</option>
                      <option value="internal">Staff Internal</option>
                    </select>
                    <button
                      onClick={() => setShowEventModal(true)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs uppercase font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={11} /> Add Event
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {events
                    .filter(ev => eventFilter === 'all' || ev.type === eventFilter)
                    .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .map((ev) => {
                      const adaptive = calculateAdaptiveDeadline(ev.date, centerConfig.deadlineNDaysBefore);
                      return (
                        <div 
                          key={ev.id} 
                          className={`p-3 border rounded flex flex-col md:flex-row justify-between items-start md:items-center gap-3 transition-all ${ev.type === 'grant' ? 'border-amber-300 bg-amber-500/5' : ev.type === 'neighbor' ? 'border-cyan-300 bg-cyan-500/5' : 'border-slate-200 bg-slate-50'}`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs uppercase font-extrabold px-1.5 py-0.5 rounded ${ev.type === 'grant' ? 'bg-amber-100 text-amber-800' : ev.type === 'neighbor' ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-200 text-slate-700'}`}>
                                {ev.type === 'grant' ? 'Grant Application' : ev.type === 'neighbor' ? 'Neighbor Track' : 'Internal Ops'}
                              </span>
                              <span className="font-bold text-xs">{ev.title}</span>
                            </div>
                            <p className="text-xs opacity-70 leading-relaxed font-sans">{ev.description}</p>
                            {ev.neighborName && (
                              <div className="text-xs text-cyan-700 font-semibold">
                                Mapped to Neighbor: <span className="underline">{ev.neighborName}</span>
                              </div>
                            )}
                            <div className="text-xs opacity-65 font-sans italic pt-0.5">
                              ⚠️ {adaptive.explanation}
                            </div>
                          </div>

                          <div className="flex items-end flex-col shrink-0 text-right gap-1">
                            <div>
                              <div className="text-xs uppercase tracking-wider opacity-50 block">External Target</div>
                              <span className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100">{ev.date}</span>
                            </div>
                            <div className="bg-white px-1.5 py-0.5 text-xs font-bold border border-slate-300 rounded text-indigo-700">
                              Review Phase: {adaptive.date}
                            </div>
                            <button
                              onClick={() => handleDeleteEvent(ev.id)}
                              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 p-1 rounded transition-all cursor-pointer mt-1"
                              title="Delete Event"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                  {events.filter(ev => eventFilter === 'all' || ev.type === eventFilter).length === 0 && (
                    <div className="p-8 text-center border border-dashed text-xs opacity-60">
                      No matching schedule entries. Click "Add Event" to insert.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Multi-Date Attendance Scheduler Board */}
              <div className="border border-slate-350 bg-white dark:bg-zinc-900 p-3 sm:p-5 rounded space-y-3 sm:space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b pb-3 justify-between">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-emerald-700" />
                    <h3 className="text-xs uppercase font-bold">Rostering & Attendance</h3>
                  </div>
                  <span className="text-xs font-bold text-slate-500 font-mono truncate max-w-[140px]" title={userEmail}>
                    User: {userEmail}
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Intuitive visual month layout picker */}
                  <div className="p-3 bg-indigo-50/50 border border-indigo-200/40 rounded space-y-3">
                    <div className="flex justify-between items-center">
                      <button onClick={handlePrevMonth} className="p-1 hover:bg-indigo-100 rounded text-indigo-850"><ChevronLeft size={14} /></button>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-950">{formattedMonthName}</span>
                      <button onClick={handleNextMonth} className="p-1 hover:bg-indigo-100 rounded text-indigo-850"><ChevronRight size={14} /></button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-xs uppercase text-center font-bold text-slate-450 border-b pb-1">
                      <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-xs sm:text-xs">
                      {monthDays.map((date) => {
                        const dateStr = format(date, "yyyy-MM-dd");
                        const isChosen = selectedDates.includes(dateStr);
                        
                        // Find current schedule status registered inside server for this user
                        const matchedStatus = schedules.find(s => s.email === userEmail && s.date === dateStr)?.status;
                        
                        let sColor = "bg-slate-50 hover:bg-slate-100 border border-slate-200";
                        if (matchedStatus === 'in-person') sColor = "bg-emerald-500 text-white font-bold border border-emerald-652";
                        else if (matchedStatus === 'remote') sColor = "bg-blue-500 text-white font-bold border border-blue-652";
                        else if (matchedStatus === 'vacation') sColor = "bg-purple-500 text-white font-bold border border-purple-652";
                        else if (matchedStatus === 'not-reachable') sColor = "bg-yellow-500 text-zinc-950 font-bold border border-yellow-652";
                        else if (matchedStatus === 'dnd') sColor = "bg-rose-500 text-white font-bold border border-rose-652";
                        else if (matchedStatus === 'not-present') sColor = "bg-slate-200 text-slate-550 border border-slate-300";

                        const isCurrentDay = isToday(date);

                        return (
                          <button
                            key={dateStr}
                            type="button"
                            onClick={() => handleToggleDateSelection(dateStr)}
                            className={`p-1.5 flex flex-col justify-between aspect-square rounded select-none cursor-pointer text-center relative ${isChosen ? 'ring-2 ring-indigo-600 ring-offset-1 text-indigo-950 font-black' : ''} ${sColor}`}
                          >
                            <span className="text-xs block font-mono">{format(date, "d")}</span>
                            {isCurrentDay && <span className="absolute bottom-1 right-1 w-1 h-1 bg-rose-600 rounded-full"></span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Pre-select shortcuts help */}
                    <div className="flex gap-2 justify-center">
                      <button 
                        type="button" 
                        onClick={handleSelectAllWeekdays}
                        className="text-xs bg-indigo-50 border border-indigo-200 uppercase font-bold py-1 px-2 hover:bg-indigo-100 text-indigo-900 rounded"
                      >
                        Select Weekdays
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setSelectedDates([])}
                        className="text-xs bg-slate-50 border border-slate-200 uppercase font-bold py-1 px-2 hover:bg-slate-100 text-slate-700 rounded"
                      >
                        Reset Selection
                      </button>
                    </div>
                  </div>

                  {/* Range planning compiler details */}
                  <div className="p-3.5 border border-slate-200 bg-slate-500/5 rounded space-y-3.5 text-xs">
                    <div>
                      <span className="text-xs uppercase font-bold opacity-75 block mb-1">1. Selected Days: {selectedDates.length} days selected</span>
                      {selectedDates.length > 0 ? (
                        <div className="text-xs bg-white border p-1 rounded font-mono break-all max-h-16 overflow-y-auto leading-relaxed">
                          {selectedDates.sort().join(" | ")}
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-500">No days selected. Click date numbers above to multi-select dynamically</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs uppercase font-bold opacity-75 block">2. Status choice to apply</label>
                      <select
                        value={bulkStatus}
                        onChange={(e) => setBulkStatus(e.target.value as any)}
                        className="w-full bg-white border border-slate-350 p-2 text-xs font-bold font-mono outline-none"
                      >
                        <option value="in-person">🏢 In-Person @ Center</option>
                        <option value="remote">🏠 Remote Session (Active)</option>
                        <option value="tentative-in-person">🏢 Tentative In-Person</option>
                        <option value="tentative-remote">🏠 Tentative Remote</option>
                        <option value="vacation">🌴 Going on Vacation (OOO)</option>
                        <option value="not-reachable">📵 Won&apos;t be Reachable</option>
                        <option value="dnd">🤫 Do-Not-Disturb / Focus block</option>
                        <option value="not-present">❌ Not Present</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={selectedDates.length === 0}
                      onClick={handleSaveBulkAttendance}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-950 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider rounded"
                    >
                      ✔ Submit Availability Plan
                    </button>
                  </div>

                  {/* Active logs for date selection quick review */}
                  <div className="space-y-2">
                    <span className="text-xs uppercase font-bold opacity-75 block">Target Single Day Focus: {selectedDayString}</span>
                    <input 
                      type="date" 
                      value={selectedDayString} 
                      onChange={e => setSelectedDayString(e.target.value)}
                      className="w-full p-1.5 bg-slate-50 border border-slate-300 text-xs font-mono outline-none rounded"
                    />

                    <div className="grid grid-cols-3 gap-1 pt-0.5">
                      <button onClick={() => handleSaveAttendanceSingle('in-person')} className="p-1 border border-emerald-300 bg-emerald-50 text-emerald-800 uppercase text-xs font-bold rounded">In-Person</button>
                      <button onClick={() => handleSaveAttendanceSingle('remote')} className="p-1 border border-blue-300 bg-blue-50 text-blue-800 uppercase text-xs font-bold rounded">Remote</button>
                      <button onClick={() => handleSaveAttendanceSingle('not-reachable')} className="p-1 border border-yellow-300 bg-yellow-50 text-yellow-905 uppercase text-xs font-bold rounded">Reachable</button>
                    </div>

                    <div className="bg-slate-50 border rounded p-2 text-xs font-mono select-none max-h-36 overflow-y-auto">
                      <div className="font-bold border-b pb-1 mb-1 flex justify-between">
                        <span>Staff Email Statuses for {selectedDayString}</span>
                        <span className="text-xs text-indigo-700 bg-indigo-50 border px-1 rounded">Rostered</span>
                      </div>
                      
                      {schedules.filter(s => s.date === selectedDayString).map(s => (
                        <div key={s.id} className="flex justify-between py-1 border-b border-slate-100 last:border-b-0 text-xs">
                          <span className="truncate max-w-[140px] font-semibold">{s.email}</span>
                          <span className="uppercase text-xs font-black">{s.status}</span>
                        </div>
                      ))}
                      {schedules.filter(s => s.date === selectedDayString).length === 0 && (
                        <p className="text-xs italic opacity-60 text-center py-2">No schedules registered on this day.</p>
                      )}
                    </div>
                  </div>
                </div>

              {/* 30-Day Mini Calendar Widget */}
              <div className="border border-slate-350 bg-white dark:bg-zinc-900 p-4 rounded space-y-3 shadow-sm">
                <div className="flex items-center gap-2 border-b pb-2.5 justify-between">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-indigo-700" />
                    <h3 className="text-xs uppercase font-bold">Next 30 Days</h3>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                    {format(new Date(), 'MMM yyyy')}
                  </span>
                </div>

                {/* Day-by-day 30-day view */}
                <div className="space-y-1 overflow-y-auto" style={{ maxHeight: '520px' }}>
                  {Array.from({ length: 30 }, (_, i) => {
                    const day = addDays(new Date(), i);
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const dayEvents = events.filter(ev => ev.date === dateStr);
                    const daySchedules = schedules.filter(s => s.date === dateStr);
                    const isWeekend = [0, 6].includes(day.getDay());
                    const isTodayDay = isToday(day);

                    return (
                      <div
                        key={dateStr}
                        className={`rounded p-1.5 ${isTodayDay ? 'bg-indigo-50 border border-indigo-200' : isWeekend ? 'bg-slate-50/50' : ''}`}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[10px] font-mono font-bold w-14 shrink-0 ${isTodayDay ? 'text-indigo-700' : 'text-slate-500'}`}>
                            {format(day, 'EEE d')}
                            {isTodayDay && <span className="ml-1 text-[8px] bg-indigo-600 text-white px-1 rounded">TODAY</span>}
                          </span>
                          {/* Status dots for scheduled staff */}
                          <div className="flex gap-0.5">
                            {daySchedules.map(s => (
                              <span
                                key={s.id}
                                title={`${s.email}: ${s.status}`}
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  s.status === 'in-person' ? 'bg-emerald-500' :
                                  s.status === 'remote' ? 'bg-blue-500' :
                                  s.status === 'dnd' ? 'bg-rose-500' :
                                  s.status === 'vacation' ? 'bg-purple-500' :
                                  s.status === 'not-reachable' ? 'bg-yellow-500' :
                                  'bg-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {/* Events for this day */}
                        {dayEvents.map(ev => (
                          <div
                            key={ev.id}
                            className={`text-[9px] font-semibold truncate px-1 py-0.5 rounded mt-0.5 ${
                              ev.type === 'grant' ? 'bg-amber-100 text-amber-800' :
                              ev.type === 'neighbor' ? 'bg-cyan-100 text-cyan-800' :
                              'bg-slate-200 text-slate-700'
                            }`}
                            title={ev.title}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length === 0 && daySchedules.length === 0 && !isWeekend && (
                          <div className="text-[9px] text-slate-300 italic pl-0.5">free</div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="border-t pt-2 space-y-1 flex-shrink-0">
                  <div className="text-[9px] uppercase font-bold text-slate-400 mb-1">Status key</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {[
                      { color: 'bg-emerald-500', label: 'In-person' },
                      { color: 'bg-blue-500',    label: 'Remote' },
                      { color: 'bg-rose-500',    label: 'DnD' },
                      { color: 'bg-purple-500',  label: 'Vacation' },
                      { color: 'bg-yellow-500',  label: 'Unreachable' },
                      { color: 'bg-slate-300',   label: 'Not present' },
                    ].map(({ color, label }) => (
                      <div key={label} className="flex items-center gap-1">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${color}`} />
                        <span className="text-[9px] text-slate-500">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              </div>
            </div>
          )}

          {/* SUBTAB 2: PROJECT TEAMS PLANNER */}
          {subTab === 'teams' && (
            <div className="border border-slate-350 bg-white dark:bg-zinc-900 p-6 rounded space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <Users size={15} className="text-emerald-700" />
                  <h3 className="text-xs uppercase font-bold">Asylum & Grant Application Teams</h3>
                </div>
                <button
                  onClick={() => setShowTeamModal(true)}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs uppercase font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={11} /> Assemble Team
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {teams.map((t) => (
                  <div key={t.id} className="border border-slate-300 bg-slate-50 p-4 rounded space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="bg-indigo-50 text-indigo-850 border border-indigo-200 text-xs font-bold uppercase rounded px-1.5 py-0.5 leading-none">
                          Team Active Group
                        </span>
                      </div>
                      <h4 className="text-xs font-bold font-serif text-slate-900 mt-2">{t.name}</h4>
                      <p className="text-xs opacity-70 leading-relaxed font-sans mt-0.5">{t.purpose}</p>

                      <div className="space-y-1 mt-4">
                        <span className="text-xs uppercase tracking-wider font-extrabold text-slate-500 block">Assigned Staff Members</span>
                        <div className="flex flex-col gap-1">
                          {t.memberEmails && t.memberEmails.map((email) => (
                            <div key={email} className="text-xs font-mono py-1 border-b border-slate-200/40 last:border-0 opacity-80 truncate" title={email}>
                              👤 {email}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-mono text-slate-500 border-t pt-2 mt-3 flex justify-between">
                      <span>Created: {format(new Date(t.createdAt), "yyyy-MM-dd")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBTAB 3: REIMBURSEMENTS SYSTEM */}
          {subTab === 'reimbursements' && (
            <div className="space-y-6">
              {/* Form & List configuration Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Save Claim Form */}
                <div className="border border-slate-350 bg-white p-5 rounded space-y-4 shadow-sm font-sans shrink-0">
                  <div className="flex items-center gap-1.5 border-b pb-2">
                    <DollarSign size={15} className="text-emerald-700" />
                    <h3 className="text-xs uppercase font-extrabold font-mono">File New Reimbursement Claim</h3>
                  </div>

                  <form onSubmit={handleFormReimbursementSubmit} className="space-y-3.5 font-mono text-xs">
                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Expense Amount ($ USD) *</label>
                      <input
                        type="number"
                        required
                        step="0.01"
                        value={reimbAmount}
                        onChange={(e) => setReimbAmount(e.target.value)}
                        placeholder="e.g. 54.20"
                        className="w-full bg-slate-50 border border-slate-300 p-2 text-xs font-mono outline-none rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Purpose / General Explanation *</label>
                      <textarea
                        required
                        rows={2}
                        value={reimbPurpose}
                        onChange={(e) => setReimbPurpose(e.target.value)}
                        placeholder="e.g. Travel tickets to Federal Court, Printing paper supplies..."
                        className="w-full bg-slate-50 border border-slate-300 p-2 text-xs outline-none rounded font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Expense Timestamp *</label>
                      <input
                        type="date"
                        required
                        value={reimbDate}
                        onChange={(e) => setReimbDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 p-2 text-xs font-mono outline-none rounded"
                      />
                    </div>

                    {/* Drag and Drop Invoice upload target panel */}
                    <div className="space-y-2">
                      <span className="block text-xs uppercase font-bold text-slate-600">Attach Invoice Receipt Booklet</span>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed p-4 rounded text-center transition-all ${dragOver ? 'border-indigo-600 bg-indigo-50/20' : 'border-slate-305 bg-slate-50 hover:bg-slate-100'}`}
                      >
                        <Upload size={18} className="mx-auto text-slate-400 mb-1.5" />
                        <label className="cursor-pointer font-bold text-xs uppercase bg-white border px-2.5 py-1.5 hover:bg-slate-50 block w-full rounded text-center mb-1">
                          Select Invoice File
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) simulateInvoiceSelect(f.name);
                            }}
                          />
                        </label>
                        <p className="text-[7.5px] opacity-65 font-sans">Or Drag &amp; Drop invoice file directly here</p>
                      </div>

                      {reimbInvoiceAttached && (
                        <div className="p-2 border border-green-200 bg-green-50 text-green-950 rounded text-xs flex items-center justify-between font-mono">
                          <span className="truncate">📎 {reimbInvoiceName}</span>
                          <button 
                            type="button" 
                            onClick={() => { setReimbInvoiceAttached(false); setReimbInvoiceName(""); setReimbInvoiceDataUrl(""); }}
                            className="text-rose-600 hover:text-rose-800 font-extrabold pl-1 cursor-pointer"
                          >
                            X
                          </button>
                        </div>
                      )}

                      {/* Mock presets helper triggers */}
                      <div className="space-y-1">
                        <span className="text-[7.5px] opacity-60 uppercase block">Simulate Scanning Presets:</span>
                        <div className="flex flex-wrap gap-1">
                          <button type="button" onClick={() => simulateInvoiceSelect("staples_paper_invoice.pdf")} className="p-1 border text-[7.5px] bg-white rounded uppercase font-bold text-slate-705">Staples Invoice</button>
                          <button type="button" onClick={() => simulateInvoiceSelect("metroticket_receipt.jpg")} className="p-1 border text-[7.5px] bg-white rounded uppercase font-bold text-slate-705">Transit Receipt</button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <input 
                        type="checkbox" 
                        id="reimbRequiresInvoiceOption" 
                        checked={reimbRequiresInvoiceOption} 
                        onChange={e => setReimbRequiresInvoiceOption(e.target.checked)}
                        className="cursor-pointer"
                      />
                      <label htmlFor="reimbRequiresInvoiceOption" className="text-xs uppercase font-bold text-slate-650 cursor-pointer select-none">
                        Label claim as requiring Invoice attached *
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-650 hover:bg-indigo-705 text-white font-bold uppercase text-xs tracking-wider rounded"
                    >
                      📁 Commit Reimbursement Claim
                    </button>

                    {reimbSuccess && (
                      <p className="p-2 border border-green-200 bg-green-50 text-green-800 rounded font-bold text-xs text-center">{reimbSuccess}</p>
                    )}
                  </form>
                </div>

                {/* Spreadsheet ledger of claim lists */}
                <div className="lg:col-span-2 border border-slate-350 bg-white p-5 rounded space-y-4 shadow-sm font-sans flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-3 gap-3">
                      <div className="flex items-center gap-1.5">
                        <FileSpreadsheet size={15} className="text-emerald-700" />
                        <h4 className="text-xs uppercase font-extrabold font-mono">Staff Reimbursements Registry Ledger</h4>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPrintSummary(true)}
                          className="flex items-center gap-1 text-xs uppercase font-bold bg-slate-900 border text-white py-1 px-2 hover:bg-slate-950 font-mono"
                          title="Generate printed reimbursement reports for accounting"
                        >
                          <Printer size={11} />
                          <span>Print Summary Statement</span>
                        </button>
                      </div>
                    </div>

                    {/* Filters form */}
                    <div className="p-3 bg-slate-500/5 rounded font-mono text-xs flex flex-wrap gap-4 items-center">
                      <div className="flex items-center gap-1.5">
                        <Filter size={10} className="text-indigo-800" />
                        <span className="font-bold uppercase opacity-65">Accounting Statement Range:</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="opacity-60 uppercase font-bold">Start:</label>
                        <input type="date" value={reimbFilterStart} onChange={e => setReimbFilterStart(e.target.value)} className="p-1 px-1.5 bg-white border border-slate-300 text-xs font-mono rounded" />
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="opacity-60 uppercase font-bold">End:</label>
                        <input type="date" value={reimbFilterEnd} onChange={e => setReimbFilterEnd(e.target.value)} className="p-1 px-1.5 bg-white border border-slate-300 text-xs font-mono rounded" />
                      </div>
                      {(reimbFilterStart || reimbFilterEnd) && (
                        <button onClick={() => { setReimbFilterStart(""); setReimbFilterEnd(""); }} className="p-1 bg-white text-xs font-bold text-rose-600 border border-slate-200">Reset Range</button>
                      )}
                    </div>

                    <div className="border border-slate-250/70 rounded overflow-hidden">
                      <table className="w-full text-left font-mono text-xs sm:text-xs divide-y border-collapse">
                        <thead className="bg-slate-50 border-b font-extrabold uppercase text-xs select-none text-slate-800">
                          <tr>
                            <th className="p-2.5">Date</th>
                            <th className="p-2.5">Requester Description</th>
                            <th className="p-2.5">Expense Reason</th>
                            <th className="p-2.5 text-right">Amount</th>
                            <th className="p-2.5 text-center">Invoice Attached?</th>
                            <th className="p-2.5 text-center">Compliance Status</th>
                            <th className="p-2.5 text-right">Action Desk</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y text-slate-900">
                          {filteredReimbursements.map((item) => {
                            const isCompliant = !item.requiresInvoice || item.invoiceAttached;

                            return (
                              <tr key={item.id} className="hover:bg-slate-50 transition-all font-mono leading-none">
                                <td className="p-2.5 font-mono truncate max-w-[80px]">{item.date}</td>
                                <td className="p-2.5 truncate max-w-[140px] text-zinc-950 font-bold" title={`${item.requester} (${item.requesterEmail})`}>
                                  {item.requester}
                                  <div className="text-xs opacity-50 truncate leading-none font-mono font-normal">{item.requesterEmail}</div>
                                </td>
                                <td className="p-2.5 truncate max-w-[160px] font-sans" title={item.purpose}>{item.purpose}</td>
                                <td className="p-2.5 font-bold font-mono text-indigo-900 text-right text-xs">${item.amount.toFixed(2)}</td>
                                <td className="p-2.5 text-center">
                                  {item.invoiceAttached ? (
                                    <span className="text-xs text-green-700 bg-green-50 border font-bold px-1 py-0.5 rounded" title={item.invoiceName || "Receipt PDF"}>
                                      ✔ Present
                                    </span>
                                  ) : (
                                    <span className="text-xs text-rose-600 bg-rose-50 border font-bold px-1 py-0.5 rounded">
                                      ❌ Missing
                                    </span>
                                  )}
                                </td>
                                <td className="p-2.5 text-center font-bold">
                                  {item.status === 'approved' ? (
                                    <span className="text-emerald-700 font-extrabold uppercase text-xs text-center">Approved</span>
                                  ) : item.status === 'rejected' ? (
                                    <span className="text-rose-600 font-extrabold uppercase text-xs text-center">Rejected</span>
                                  ) : (
                                    <span className="text-indigo-650 opacity-80 uppercase text-xs text-center">Pending</span>
                                  )}
                                  
                                  {item.requiresInvoice && !item.invoiceAttached && (
                                    <div className="text-[7.5px] font-black text-rose-650 leading-none mt-1 animate-bounce">⚠️ INVOICE REQUIRED</div>
                                  )}
                                </td>
                                <td className="p-2.5 text-right space-y-1 space-x-1 shrink-0 font-mono">
                                  {/* Direct approval rules: Director check */}
                                  {userRole === 'director' && item.status === 'pending' && (
                                    <div className="flex gap-1 justify-end">
                                      <button
                                        onClick={() => handleApproveReimbursement(item.id)}
                                        disabled={!isCompliant}
                                        title={!isCompliant ? "Disabled: Invoice mandatory to clear this claim ledger" : "Director clear claim"}
                                        className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-1 rounded disabled:opacity-30 uppercase leading-none"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        onClick={() => handleRejectReimbursement(item.id)}
                                        className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold p-1 rounded uppercase leading-none"
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  )}
                                  
                                  {(userRole === 'director' || userRole === 'manager') && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleInvoiceRequired(item.id)}
                                      className="text-xs border border-slate-300 p-1 rounded opacity-90 block hover:bg-slate-100 uppercase text-center w-full max-w-[110px] ml-auto leading-none font-bold"
                                    >
                                      {item.requiresInvoice ? "Requires Invoice" : "Toggle Invoice"}
                                    </button>
                                  )}

                                  <button
                                    onClick={() => setPrintItem(item)}
                                    className="p-1 text-xs border hover:bg-indigo-50 leading-none text-indigo-700 rounded-sm font-bold uppercase"
                                    title="Print single reimbursement voucher slip"
                                  >
                                    Voucher Print
                                  </button>
                                </td>
                              </tr>
                            );
                          })}

                          {filteredReimbursements.length === 0 && (
                            <tr>
                              <td colSpan={7} className="p-8 text-center opacity-60 text-xs">
                                No reimbursement logs fits this accounting statement filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-500/5 rounded font-mono text-xs flex justify-between items-center select-none border border-slate-200 mt-4 leading-none">
                    <span>Active Selection Total Counter: {filteredReimbursements.length} Statements Ledgered</span>
                    <span className="font-bold text-indigo-905">Total Claims cleared: <strong className="text-[12px] font-mono">${totalFilteredAmount.toFixed(2)} USD</strong></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 4: DRIVE DELEGATED DIRECTORIES INDICES */}
          {subTab === 'driveLocations' && (
            <div className="border border-slate-350 bg-white dark:bg-zinc-900 p-6 rounded space-y-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b pb-3.5 flex-col sm:flex-row justify-between">
                <div className="flex items-center gap-2">
                  <FolderSync size={16} className="text-emerald-700" />
                  <div>
                    <h3 className="text-xs uppercase font-extrabold text-emerald-950 dark:text-emerald-300 leading-none">Google Drive Shared Directories Allocation Administrator</h3>
                    <p className="text-xs opacity-60 mt-1 leading-relaxed font-sans">
                      Verify default locations on the organizational shared drive. Whitelisted paths are used automatically when adding new data and intakes.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 font-mono">
                  {isDriveAdmin ? (
                    <span className="bg-emerald-50 border border-emerald-300 text-emerald-805 text-xs font-extrabold px-2 py-1 uppercase rounded-full">
                      👑 Authorized Shared Drive Manager
                    </span>
                  ) : (
                    <span className="bg-amber-50 border border-amber-300 text-amber-805 text-xs font-extrabold px-2 py-1 uppercase rounded-full">
                      ⚠️ Read-Only Directory View (Not Delegated)
                    </span>
                  )}
                </div>
              </div>

              {/* Administrator features block */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
                {/* Save forms block */}
                <div className="bg-slate-50/50 p-4 rounded border border-slate-300 space-y-4">
                  <div>
                    <h4 className="text-xs uppercase font-bold text-indigo-900 border-b border-indigo-200 pb-1 flex items-center gap-1">
                      <ShieldAlert size={12} className="text-red-650" />
                      <span>Delegate Directory Management</span>
                    </h4>
                    <p className="text-xs opacity-75 font-sans leading-relaxed mt-1">
                      Directors and Managers can delegate shared drive mappings configuration to any whitelists email address without granting them higher supervisor roles.
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Target Whitelisted Delegate Email</label>
                      <input
                        type="email"
                        disabled={userRole !== 'director' && userRole !== 'manager'}
                        value={delegatedEmailInput}
                        onChange={(e) => setDelegatedEmailInput(e.target.value)}
                        placeholder="e.g. advocate@elbarrioangels.org"
                        className="w-full bg-white border border-slate-305 p-2 font-mono text-xs outline-none rounded disabled:opacity-50"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={userRole !== 'director' && userRole !== 'manager'}
                      onClick={() => handleSaveDriveSettings(driveLocations, delegatedEmailInput)}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-950 disabled:opacity-40 text-white font-bold uppercase text-xs tracking-wide rounded"
                    >
                      Commit Delegation Status
                    </button>
                    
                    {delegatedDriveUser && (
                      <div className="p-3 bg-indigo-50 border border-indigo-200 text-xs text-indigo-905 flex items-start gap-1 rounded font-mono">
                        <Check size={11} className="text-emerald-700 font-extrabold shrink-0 mt-0.5" />
                        <span>Registered whitelisted delegate is: <strong className="underline font-bold text-indigo-950">{delegatedDriveUser}</strong></span>
                      </div>
                    )}
                  </div>

                  <hr className="border-slate-300/60" />

                  {/* Register Location form */}
                  <form onSubmit={handleAddDriveLocation} className="space-y-3">
                    <div>
                      <h4 className="text-xs uppercase font-bold text-emerald-950">Add Default Data Type Path</h4>
                      <p className="text-xs opacity-65 font-sans">Whitelists custom storage location for new document types on the Google shared drive.</p>
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">New Data Type Label</label>
                      <input
                        type="text"
                        required
                        disabled={!isDriveAdmin}
                        value={newLocName}
                        onChange={(e) => setNewLocName(e.target.value)}
                        placeholder="e.g. Invoices &amp; Receipts"
                        className="w-full bg-white border border-slate-305 p-2 font-mono text-xs outline-none rounded disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-600 mb-1">Shared Drive Path Allocation</label>
                      <input
                        type="text"
                        required
                        disabled={!isDriveAdmin}
                        value={newLocPath}
                        onChange={(e) => setNewLocPath(e.target.value)}
                        placeholder="root-legal-aid-drive/neighbors/medicals"
                        className="w-full bg-white border border-slate-305 p-2 font-mono text-xs outline-none rounded disabled:opacity-50"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!isDriveAdmin}
                      className="w-full py-2 bg-indigo-650 hover:bg-indigo-705 disabled:opacity-45 text-white font-bold uppercase text-xs tracking-widest rounded"
                    >
                      ➕ Map Data Type Location
                    </button>

                    {driveSuccess && (
                      <p className="p-2 border border-green-200 bg-green-50 text-green-800 rounded font-bold text-xs text-center">{driveSuccess}</p>
                    )}
                  </form>
                </div>

                {/* Locations registry database */}
                <div className="lg:col-span-2 space-y-4">
                  <span className="text-xs uppercase font-bold opacity-60 text-indigo-850 block border-b pb-1">Default locations Whitelisted ({driveLocations.length} Mappings)</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {driveLocations.map((item) => (
                      <div key={item.id} className="p-3.5 border border-slate-320 bg-slate-50 hover:bg-slate-100 transition-all rounded flex justify-between items-start">
                        <div className="space-y-1 overflow-hidden font-mono">
                          <span className="text-xs uppercase font-extrabold px-1.5 py-0.5 bg-zinc-200 text-zinc-900 rounded font-mono">
                            Type: {item.name}
                          </span>
                          <span className="text-xs font-semibold block pt-1.5">{item.name} Directories</span>
                          <span className="text-xs opacity-75 block truncate text-emerald-800" title={item.path}>
                            📂 {item.path}
                          </span>
                        </div>

                        {isDriveAdmin && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDriveLocation(item.id)}
                            className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded italic text-xs uppercase"
                            title="Remove allocations"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-sky-50 border border-sky-200 text-sky-905 text-xs rounded font-mono">
                    <div className="font-bold border-b pb-1 mb-1.5 flex items-center gap-1 text-sky-950 uppercase">
                      <ShieldAlert size={12} className="text-sky-700" />
                      <span>Zero-Trust Shared Drive Compliance Mandates Enforcer</span>
                    </div>
                    <p className="font-sans leading-relaxed">
                      El Barrio Angels policy dictates that all neighborhood assets be allocated in the shared organization workspace. When uploading files, we block writing to personal drives to prevent data leaks. Use the document attachment panel inside neighbor folders to automatically verify the Whitelisted shared destination path compliance checker.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 5: WEEKLY REVIEWS EXPORT SYSTEM */}
          {subTab === 'meetings' && (
            <MeetingAgendaPanel
              userRole={userRole}
              userEmail={userEmail}
              staffUsers={staffUsers}
              onTriggerBlast={(meetingId, content) => {
                // Pre-fill the email blast content with this meeting's agenda
                setCompiledReviewContent(content);
                setSubTab('reviews');
                setTimeout(() => {
                  success('Agenda loaded into email blast. Review and send when ready.');
                }, 100);
              }}
            />
          )}

          {subTab === 'reviews' && (
            <div className="border border-slate-350 bg-white dark:bg-zinc-900 p-6 rounded space-y-6 shadow-sm">
              <div className="flex items-center gap-2 border-b pb-3.5 flex-col md:flex-row justify-between">
                <div className="flex items-center gap-1.5">
                  <FileText className="text-indigo-700" size={15} />
                  <div>
                    <h3 className="text-xs uppercase font-extrabold text-slate-900">Neighbor Case Reviews Compiler</h3>
                    <p className="text-xs opacity-60 mt-0.5 leading-relaxed font-sans">
                      Annotate chronological summaries of neighbor progress. Formats notes of selected applicants into templates for regional email blasts.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={compileReviewDraft}
                    className="flex items-center gap-1 text-xs uppercase font-bold bg-slate-950 border border-slate-950 text-white rounded py-2 px-3 hover:opacity-90 font-mono cursor-pointer"
                  >
                    🚀 Compile Chronological Sheet
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs font-mono">
                {/* Neighbors checklist with inline edits */}
                <div className="lg:col-span-7 space-y-4 font-sans">
                  <span className="text-xs uppercase font-bold opacity-60 font-mono tracking-wider block">Applicants Database Checklist ({neighbors.length} Neighbors)</span>

                  <div className="border border-slate-200 rounded overflow-hidden divide-y divide-slate-100 max-h-96 overflow-y-auto bg-slate-100/50">
                    {neighbors.map((n) => {
                      const entryState = reviewEntries[n.id] || { priority: 'medium', notes: '', excludedFromBlast: false };
                      return (
                        <div key={n.id} className="p-3.5 flex items-start gap-3 justify-between bg-white hover:bg-slate-50 transition-all font-sans">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap text-xs">
                              <span className="font-extrabold text-slate-950 truncate max-w-[140px]">{n.fullName}</span>
                              <span className="bg-slate-100 text-xs font-mono px-1.5 rounded uppercase">{n.aNumber || 'No-A#'}</span>
                              <span className="text-xs font-bold text-slate-500 font-serif italic truncate max-w-[100px]">{n.countryOfOrigin}</span>
                            </div>

                            <div className="grid grid-cols-[1fr_2.5fr] gap-3 pt-1 text-xs font-mono items-center">
                              <div>
                                <label className="block text-xs uppercase tracking-wider font-bold opacity-60 mb-0.5">Priority Label</label>
                                <select
                                  value={entryState.priority}
                                  onChange={(e) => handleSaveReviewEntry(n.id, e.target.value as any, entryState.notes, entryState.excludedFromBlast)}
                                  className="p-1 px-1.5 bg-slate-50 border border-slate-300 font-bold outline-none font-mono"
                                >
                                  <option value="critical">🔴 Critical</option>
                                  <option value="high">🟠 High</option>
                                  <option value="medium">🟡 Medium</option>
                                  <option value="low">🟢 Low</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs uppercase tracking-wider font-bold opacity-60 mb-0.5">Weekly Progress Review Notes</label>
                                <input
                                  type="text"
                                  value={entryState.notes}
                                  placeholder="Review details compiled in chronological meetings..."
                                  onChange={(e) => handleSaveReviewEntry(n.id, entryState.priority, e.target.value, entryState.excludedFromBlast)}
                                  className="w-full bg-slate-55 border border-slate-300 p-1 font-mono text-xs outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-center shrink-0 self-center border-l pl-3 gap-2 ml-2 select-none font-mono">
                            <input
                              type="checkbox"
                              id={`reviewedExc_${n.id}`}
                              checked={!!entryState.excludedFromBlast}
                              onChange={(e) => handleSaveReviewEntry(n.id, entryState.priority, entryState.notes, e.target.checked)}
                              className="w-3 h-3 cursor-pointer"
                            />
                            <label htmlFor={`reviewedExc_${n.id}`} className="text-xs font-semibold text-rose-700 tracking-tighter cursor-pointer text-center select-none uppercase block w-10">
                              Hide Email
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sheet live output preview & emails triggering */}
                <div className="lg:col-span-5 bg-slate-50 border border-slate-300 p-4 rounded space-y-4 shadow flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div className="border-b pb-2">
                      <span className="text-xs uppercase font-bold text-slate-500 tracking-wider">Sheet Live Export Compiler</span>
                      <h4 className="font-serif italic font-extrabold text-xs text-indigo-950 pt-0.5">Draft Email & Trigger System</h4>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs uppercase font-bold opacity-75 block">Live Chronological Output</label>
                      <textarea
                        value={compiledReviewContent}
                        readOnly
                        rows={8}
                        placeholder="Click [Compile Chronological Sheet] above to render meetings notes automatically according to specified template fields matches..."
                        className="w-full bg-slate-100 border p-2 text-xs leading-relaxed font-mono resize-none focus:outline-none"
                      />
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs uppercase font-bold opacity-65">Recipients (CSV)</label>
                          <button
                            type="button"
                            onClick={() => setShowSaveList(s => !s)}
                            className="text-[10px] text-indigo-600 underline cursor-pointer font-bold"
                          >
                            {showSaveList ? 'Cancel' : '+ Save as mailing list'}
                          </button>
                        </div>
                        <input
                          type="text"
                          value={emailRecipients}
                          onChange={(e) => setEmailRecipients(e.target.value)}
                          placeholder="email@org.org, volunteer@gmail.com, ..."
                          className="w-full bg-white border border-slate-300 p-1.5 font-mono text-xs"
                        />
                        {/* Save list form */}
                        {showSaveList && (
                          <div className="flex gap-2 mt-1.5">
                            <input
                              type="text"
                              value={newListName}
                              onChange={e => setNewListName(e.target.value)}
                              placeholder="List name (e.g. Weekly volunteers)"
                              className="flex-1 bg-white border border-slate-300 p-1.5 font-mono text-xs"
                            />
                            <button
                              type="button"
                              onClick={saveMailingList}
                              className="px-3 bg-indigo-600 text-white text-xs font-bold rounded"
                            >
                              Save
                            </button>
                          </div>
                        )}
                        {/* Saved mailing lists */}
                        {savedMailingLists.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <div className="text-[10px] uppercase font-bold opacity-50">Saved mailing lists</div>
                            {savedMailingLists.map(list => (
                              <div key={list.id} className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded">
                                <div className="flex-1 min-w-0">
                                  <div className="font-bold text-[11px] truncate">{list.name}</div>
                                  <div className="font-mono text-[9px] text-slate-400 truncate">{list.recipients}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEmailRecipients(list.recipients)}
                                  className="text-[10px] text-indigo-600 font-bold underline shrink-0"
                                >
                                  Use
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteMailingList(list.id)}
                                  className="text-[10px] text-rose-500 font-bold underline shrink-0"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs uppercase font-bold opacity-65 mb-0.5">Rostered Blast Frequency</label>
                        <select
                          value={blastFrequency}
                          onChange={(e) => setBlastFrequency(e.target.value)}
                          className="p-1 px-1.5 bg-white border outline-none font-bold text-xs"
                        >
                          <option value="weekly">Weekly - Evening before meetings (Default)</option>
                          <option value="daily">Daily digest</option>
                          <option value="manual">Manual Trigger Only</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border p-3 rounded space-y-3 mt-4">
                    <button
                      onClick={handleTriggerBlast}
                      disabled={!compiledReviewContent}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white uppercase text-xs font-bold tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send size={11} /> <span>Trigger Regional Email Blast</span>
                    </button>
                    {blastSuccess && (
                      <div className="p-2 border border-green-200 bg-green-50 text-xs text-green-800 text-center font-bold">
                        🎉 regional Email Blast triggered successfully! Logs appended to server reports register.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 6: OPERATIONAL HOURS SETUP */}
          {subTab === 'ops' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none font-mono text-xs">
              <div className="border border-slate-350 bg-white p-5 rounded space-y-4 shadow-sm">
                <div className="flex items-center gap-1.5 border-b pb-3">
                  <Clock size={14} className="text-emerald-700" />
                  <h3 className="text-xs uppercase font-extrabold text-slate-900">Center Operating Hours Allocation</h3>
                </div>

                <p className="text-xs opacity-75 font-sans leading-relaxed">
                  Define the legal center&apos;s active times. Deadlines created for neighbors are computed automatically as the last working day before the external deadline.
                </p>

                <div className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-xs uppercase font-bold opacity-60 block font-mono">Center Open Days</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                        const active = centerConfig.openDays && centerConfig.openDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              const updatedDays = active 
                                ? centerConfig.openDays.filter(d => d !== day)
                                : [...(centerConfig.openDays || []), day];
                              setCenterConfig(prev => ({ ...prev, openDays: updatedDays }));
                            }}
                            className={`px-2.5 py-1 text-xs uppercase font-bold border transition-all ${active ? 'bg-indigo-600 text-white border-indigo-650' : 'hover:bg-slate-100 border-slate-300 text-slate-705'}`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-1 font-mono">
                    <div>
                      <label className="block text-xs uppercase font-bold opacity-60 mb-1">Open Hours Timestamp</label>
                      <input 
                        type="text"
                        value={centerConfig.openHours}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCenterConfig(prev => ({ ...prev, openHours: val }));
                        }}
                        className="w-full bg-slate-50 border border-slate-300 p-2 font-mono outline-none text-xs rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-bold opacity-60 mb-1">Offset N Working Days Before</label>
                      <input 
                        type="number"
                        value={centerConfig.deadlineNDaysBefore}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCenterConfig(prev => ({ ...prev, deadlineNDaysBefore: val }));
                        }}
                        max={14}
                        min={0}
                        className="w-full bg-slate-50 border border-slate-300 p-2 font-mono outline-none text-xs rounded"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveCenterConfig}
                    className="px-5 py-2 w-full bg-indigo-650 hover:bg-indigo-705 text-white font-bold uppercase text-xs tracking-wide rounded"
                  >
                    Save Operation Settings
                  </button>
                </div>
              </div>

              {/* Calculator Simulator widget */}
              <div className="border border-slate-350 bg-white p-5 rounded space-y-4 shadow-sm">
                <h3 className="text-xs uppercase font-extrabold text-slate-900 border-b pb-2 flex items-center gap-1">
                  <Globe size={13} className="text-sky-700" />
                  <span>Adaptive Timeline logic Simulator</span>
                </h3>

                <p className="text-xs opacity-75 font-sans leading-relaxed">
                  Simulate external deadlines (such as a Saturday court target) to verify how they adapt back automatically to compliant workspace opening days inside El Barrio Angels:
                </p>

                <div className="p-3.5 bg-slate-50 border rounded space-y-3 font-mono text-xs">
                  <div className="text-slate-900 font-bold border-b pb-1 mb-1">Interactive Sandbox Run</div>
                  
                  <div className="space-y-1">
                    <label className="text-xs uppercase font-semibold text-slate-500">Pick External target Date:</label>
                    <input 
                      type="date" 
                      value={selectedDayString} 
                      onChange={e => setSelectedDayString(e.target.value)} 
                      className="p-1 px-1.5 bg-white border rounded text-[10.5px] font-mono outline-none w-full"
                    />
                  </div>

                  {(() => {
                    const sim = calculateAdaptiveDeadline(selectedDayString, centerConfig.deadlineNDaysBefore);
                    return (
                      <div className="space-y-1.5 pt-1.5">
                        <div className="font-semibold text-indigo-905">Result: Assigned review deadline is {sim.date}</div>
                        <p className="text-xs leading-relaxed opacity-65 font-sans">{sim.explanation}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TEAM ASSEMBLY MODAL CONTAINER */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-mono">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md border border-slate-350 p-6 rounded shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="text-xs uppercase font-bold text-slate-900">Assemble Division Taskforce</h4>
              <button onClick={() => setShowTeamModal(false)} className="opacity-6 opacity-100 text-slate-400 font-bold select-none text-xs">Cerrar</button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs uppercase font-bold opacity-60">Team Designation Name</label>
                <input 
                  type="text" 
                  value={newTeamName} 
                  required
                  placeholder="e.g. Grant Application Taskforce"
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full bg-slate-50 border p-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold opacity-60">Main purpose / Focus Action</label>
                <input 
                  type="text" 
                  value={newTeamPurpose} 
                  placeholder="e.g. Filing Asylum reviews for East Harlem children"
                  onChange={(e) => setNewTeamPurpose(e.target.value)}
                  className="w-full bg-slate-50 border p-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold opacity-60">Members emails (separated by commas)</label>
                <textarea 
                  rows={2}
                  value={newTeamMembers} 
                  placeholder="e.g. advocate@yourdomain.org, coordinator@yourdomain.org"
                  onChange={(e) => setNewTeamMembers(e.target.value)}
                  className="w-full bg-slate-50 border p-2 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-650 hover:bg-indigo-750 text-white font-bold uppercase text-xs"
              >
                Assemble Team Division
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CALENDAR APPOINTMENT SUB-MODAL */}
      {showEventModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-mono">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md border border-slate-350 p-6 rounded shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="text-xs uppercase font-bold text-slate-900">Add Calendar Event / Deadline</h4>
              <button onClick={() => setShowEventModal(false)} className="opacity-60 text-slate-400 hover:opacity-100 text-xs font-bold">Cerrar</button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold opacity-60">Category Type</label>
                  <select
                    value={newEventType}
                    onChange={(e) => setNewEventType(e.target.value as any)}
                    className="w-full bg-slate-50 border p-2 outline-none"
                  >
                    <option value="neighbor">Neighbor Track</option>
                    <option value="grant">Grant Application</option>
                    <option value="internal">Staff Operations</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold opacity-60">External Target Date</label>
                  <input 
                    type="date" 
                    value={newEventDate} 
                    required
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-slate-50 border p-2 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold opacity-60">Event Document Title</label>
                <input 
                  type="text" 
                  value={newEventTitle} 
                  required
                  placeholder="e.g. Asylum I-589 filing submission"
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full bg-slate-50 border p-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold opacity-60">Description Matters</label>
                <textarea 
                  value={newEventDesc} 
                  rows={2}
                  placeholder="Describe process requirements or notes..."
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full bg-slate-50 border p-2 outline-none"
                />
              </div>

              {newEventType === 'neighbor' && (
                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold opacity-60">Associate to Neighbor file</label>
                  <select
                    value={newEventNeighborId}
                    onChange={(e) => setNewEventNeighborId(e.target.value)}
                    className="w-full bg-slate-50 border p-2 outline-none"
                  >
                    <option value="">-- Choose Neighbor --</option>
                    {neighbors.map(n => (
                      <option key={n.id} value={n.id}>{n.fullName} ({n.countryOfOrigin || 'N/A'})</option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-755 text-white font-bold uppercase text-xs"
              >
                Commit Deadline to Calendar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SINGLE VOUCHER PRINT MODAL */}
      {printItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-55 flex items-center justify-center p-4 font-mono select-text print:bg-white print:text-black">
          <div className="bg-white text-zinc-950 w-full max-w-2xl border-4 border-slate-950 p-8 rounded shadow-2xl relative space-y-6">
            <button 
              onClick={() => setPrintItem(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-rose-600 font-extrabold print:hidden cursor-pointer"
            >
              <X size={15} />
            </button>

            {/* Letterhead header */}
            <div className="text-center space-y-2 border-b-4 border-slate-950 pb-4">
              <h2 className="text-lg font-black uppercase tracking-widest text-[#1E293B]">EL BARRIO ANGELS SANCTUARY</h2>
              <p className="text-xs uppercase opacity-75 font-serif leading-none">Legal Aid, Advocacy &amp; Sanctuary Services</p>
              <p className="text-xs font-mono">East Harlem New York - Director Office Desk</p>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="flex justify-between items-center bg-slate-100 p-2 border border-slate-300">
                <span className="font-extrabold uppercase">Voucher Slip Identifer:</span>
                <span className="font-bold text-indigo-905">{printItem.id}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p><span className="font-bold uppercase opacity-60 text-xs block">Requester:</span> {printItem.requester}</p>
                  <p><span className="font-bold uppercase opacity-60 text-xs block">Contact Email:</span> {printItem.requesterEmail}</p>
                  <p><span className="font-bold uppercase opacity-60 text-xs block">Claim Date:</span> {printItem.date}</p>
                </div>
                <div className="space-y-2 bg-indigo-50/20 border border-slate-200 p-3 rounded">
                  <p><span className="font-bold uppercase opacity-60 text-xs block text-indigo-900">Cleared Amount:</span> <span className="text-lg font-black text-indigo-950">${printItem.amount.toFixed(2)} USD</span></p>
                  <p><span className="font-bold uppercase opacity-60 text-xs block">Filing Timestamp:</span> {format(new Date(printItem.createdAt), "yyyy-MM-dd HH:mm")}</p>
                </div>
              </div>

              <div className="p-3 border rounded text-xs select-text">
                <span className="font-bold uppercase tracking-wider block border-b pb-1 text-xs opacity-65 mb-1.5">Direct Expense Purpose description</span>
                <p className="leading-relaxed whitespace-pre-wrap">{printItem.purpose}</p>
              </div>

              <div className="flex justify-between items-center border border-slate-300 bg-slate-50 p-2 text-xs">
                <span className="font-bold">Claim Compliance State:</span>
                <span className="uppercase font-extrabold text-indigo-905">{printItem.status.toUpperCase()}</span>
              </div>

              {printItem.invoiceAttached && (
                <div className="p-2 border border-green-200 bg-green-50 text-xs text-green-950 rounded">
                  ✔ Supporting Invoice Slip Attached &amp; Verified: <strong>{printItem.invoiceName}</strong>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-dashed border-slate-350 text-center text-xs">
              <div className="space-y-8">
                <p className="italic">I hereby declare that this expense was requested on behalf of El Barrio Angels legal advocacy efforts.</p>
                <div className="border-t border-slate-950 pt-1 font-extrabold uppercase">Claimant Signature</div>
              </div>
              <div className="space-y-8">
                <p className="italic">Authorized, cleared, and statement resolved according to budget allocation limits.</p>
                <div className="border-t border-slate-950 pt-1 font-extrabold uppercase">Director Desk Signature</div>
              </div>
            </div>

            <div className="flex justify-end gap-3 print:hidden pt-4">
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1 bg-slate-900 text-white font-bold py-1.5 px-4 text-xs font-mono rounded hover:bg-slate-950 uppercase cursor-pointer"
              >
                <Printer size={13} />
                <span>Trigger Slip Print</span>
              </button>
              <button 
                onClick={() => setPrintItem(null)}
                className="bg-slate-100 font-bold border py-1.5 px-4 text-xs font-mono rounded hover:bg-slate-200 uppercase cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REIMBURSEMENTS SUMMARY LIST PRINT MODAL */}
      {printSummary && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-55 flex items-center justify-center p-4 font-mono select-text print:bg-white print:text-black">
          <div className="bg-white text-zinc-950 w-full max-w-4xl border-4 border-slate-950 p-8 rounded shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setPrintSummary(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-rose-600 font-extrabold print:hidden cursor-pointer"
            >
              <X size={15} />
            </button>

            {/* Letterhead header */}
            <div className="text-center space-y-2 border-b-4 border-slate-950 pb-4">
              <h2 className="text-lg font-black uppercase tracking-widest">EL BARRIO ANGELS FINANCIALS DESK</h2>
              <p className="text-xs uppercase opacity-75 font-serif leading-none">Organizational Claims Ledger Summary Statement</p>
              <p className="text-xs font-mono leading-none pt-0.5">Report Period: {reimbFilterStart || "ALL AVAILABLE"} to {reimbFilterEnd || "LATEST"}</p>
            </div>

            <div className="space-y-4">
              <table className="w-full text-left font-mono text-xs sm:text-xs divide-y border">
                <thead className="bg-slate-100 font-extrabold uppercase">
                  <tr>
                    <th className="p-2">Date</th>
                    <th className="p-2">Requester Name</th>
                    <th className="p-2">Purpose Description</th>
                    <th className="p-2 text-right">Amount</th>
                    <th className="p-2 text-center">Invoice Attached</th>
                    <th className="p-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-900">
                  {filteredReimbursements.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="p-2 font-mono">{item.date}</td>
                      <td className="p-2 font-bold">{item.requester} ({item.requesterEmail})</td>
                      <td className="p-2 font-sans truncate max-w-[240px] whitespace-normal leading-tight">{item.purpose}</td>
                      <td className="p-2 font-bold font-mono text-indigo-900 text-right">${item.amount.toFixed(2)}</td>
                      <td className="p-2 text-center">{item.invoiceAttached ? "✔ YES" : "❌ NO"}</td>
                      <td className="p-2 text-center font-bold uppercase text-xs">{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-3 bg-slate-150 border-4 border-slate-950 text-xs font-bold flex justify-between tracking-wide">
                <span>Summary statement Counter: {filteredReimbursements.length} Claims listed</span>
                <span className="text-[12px]">Cumulative cleared Total: <strong className="text-[14px] font-black">${totalFilteredAmount.toFixed(2)} USD</strong></span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-10 text-center text-xs">
              <div className="space-y-8">
                <p>Generated by Program Director / Financial Desk</p>
                <div className="border-t border-slate-950 pt-1 font-extrabold uppercase">Audit Representative Signature</div>
              </div>
              <div className="space-y-8">
                <p>Reviewed, certified, and cleared for internal audits.</p>
                <div className="border-t border-slate-950 pt-1 font-extrabold uppercase">Program Director Signature</div>
              </div>
            </div>

            <div className="flex justify-end gap-3 print:hidden pt-4">
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1 bg-slate-900 text-white font-bold py-1.5 px-4 text-xs font-mono rounded hover:bg-slate-950 uppercase cursor-pointer"
              >
                <Printer size={13} />
                <span>Trigger Summary Print</span>
              </button>
              <button 
                onClick={() => setPrintSummary(false)}
                className="bg-slate-100 font-bold border py-1.5 px-4 text-xs font-mono rounded hover:bg-slate-200 uppercase cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
