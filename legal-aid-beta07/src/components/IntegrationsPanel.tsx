import { useToast } from './Toast';
import React, { useState, useEffect } from "react";
import { 
  Slack, 
  Calendar, 
  Network, 
  Mail, 
  Power, 
  Send, 
  Check, 
  AlertCircle,
  HelpCircle, 
  Info,
  ChevronRight,
  Database,
  ArrowRight,
  Plus
} from "lucide-react";

interface IntegrationsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: string;
}

interface IntegrationItem {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "draft" | "development";
  description: string;
  category: "Messaging" | "Productivity" | "Storage" | "Compliance";
  icon: React.ComponentType<any>;
  lastSync?: string;
  configUrl?: string;
}

export function IntegrationsPanel({ isOpen, onClose, userRole }: IntegrationsPanelProps) {
  const { info } = useToast();
  const [slackWebhook, setSlackWebhook] = useState("");
  const [slackEnabled, setSlackEnabled] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; msg: string } | null>(null);
  const [activeSyncing, setActiveSyncing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Fetch Slack Configuration from Backend to Sync
    fetch("/api/slack/config")
      .then(r => r.json())
      .then(data => {
        if (data) {
          setSlackWebhook(data.webhookUrl || "");
          setSlackEnabled(!!data.enabled);
        }
      })
      .catch(err => console.error("Error loading slack config:", err));
  }, []);

  const handleSaveSlack = async () => {
    try {
      const res = await fetch("/api/slack/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhookUrl: slackWebhook, enabled: slackEnabled })
      });
      if (res.ok) {
        setTestResult({ success: true, msg: "Slack notifications updated!" });
        setTimeout(() => setTestResult(null), 3000);
      }
    } catch (err) {
      setTestResult({ success: false, msg: "Failed to save configuration." });
    }
  };

  const handleSendTestSlack = async () => {
    if (!slackWebhook) {
      setTestResult({ success: false, msg: "Webhook URL is blank!" });
      return;
    }
    setTestSending(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/slack/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhookUrl: slackWebhook })
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({ success: true, msg: "Test message routed to Slack channel!" });
      } else {
        setTestResult({ success: false, msg: data.message || "Routing error" });
      }
    } catch (err) {
      setTestResult({ success: false, msg: "Network pipeline dispatch failed" });
    } finally {
      setTestSending(false);
    }
  };

  const triggerSync = (id: string) => {
    setActiveSyncing(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setActiveSyncing(prev => ({ ...prev, [id]: false }));
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-80 bg-white dark:bg-zinc-900 border-l border-slate-300 dark:border-zinc-800 shadow-2xl flex flex-col font-mono text-slate-900 dark:text-zinc-100 animate-slide-in">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-950">
        <div className="flex items-center gap-2 text-indigo-650 dark:text-indigo-400">
          <Network size={16} />
          <h2 className="text-xs uppercase font-bold tracking-wider">Connected Channels</h2>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded transition-all cursor-pointer"
          title="Close panel"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Info Card */}
      <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border-b border-indigo-100 dark:border-indigo-900/40 text-[10px] leading-relaxed text-indigo-900 dark:text-indigo-300">
        <div className="flex gap-2">
          <Info size={12} className="shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
          <span>
            These integration pipelines connect external services to the <strong>Zero-Trust Case Vault</strong>. Standard files, event triggers, and audit listings sync securely.
          </span>
        </div>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Active Integration: Slack */}
        <div className="border border-slate-250 dark:border-zinc-800 p-3.5 rounded bg-slate-50/30 dark:bg-zinc-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-purple-100 dark:bg-purple-950/50 text-purple-650 rounded">
                <Slack size={14} />
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold block">Slack Notifications</span>
                <span className="text-[8.5px] opacity-60">Instant advocate activity alerts</span>
              </div>
            </div>
            <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded ${slackEnabled ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400" : "bg-slate-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"}`}>
              {slackEnabled ? "Connected" : "Inactive"}
            </span>
          </div>

          <div className="space-y-2">
            <label className="block text-[8px] uppercase font-bold opacity-60">Webhook Endpoint URL</label>
            <input 
              type="text"
              value={slackWebhook}
              onChange={(e) => setSlackWebhook(e.target.value)}
              placeholder="https://hooks.slack.com/services/..."
              className="w-full bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-850 px-2.5 py-1.5 text-[10px] font-mono outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-[9px]">
              <input 
                type="checkbox"
                checked={slackEnabled}
                onChange={(e) => {
                  setSlackEnabled(e.target.checked);
                  // Auto save on toggle
                  setTimeout(() => handleSaveSlack(), 100);
                }}
                className="rounded border-slate-300"
              />
              <span>Enable Routing</span>
            </label>

            <div className="flex gap-1.5">
              <button
                onClick={handleSendTestSlack}
                disabled={testSending || !slackWebhook}
                className="px-2 py-1 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 text-[8.5px] uppercase font-bold transition-all"
              >
                {testSending ? "Pinging..." : "Test Link"}
              </button>
              <button
                onClick={handleSaveSlack}
                className="px-2 py-1 bg-indigo-650 hover:bg-indigo-700 text-white text-[8.5px] uppercase font-bold transition-all"
              >
                Save
              </button>
            </div>
          </div>

          {testResult && (
            <div className={`p-2 text-[8px] flex items-center gap-1 font-semibold ${testResult.success ? "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20" : "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-955/20"}`}>
              {testResult.success ? <Check size={10} /> : <AlertCircle size={10} />}
              <span>{testResult.msg}</span>
            </div>
          )}
        </div>

        {/* Integration: Google Calendar */}
        <div className="border border-slate-250 dark:border-zinc-800 p-3.5 rounded bg-slate-50/30 dark:bg-zinc-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 dark:bg-blue-950/50 text-blue-650 rounded">
                <Calendar size={14} />
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold block">Google Calendar Sync</span>
                <span className="text-[8.5px] opacity-60">Auto-inject hearing & grant deadlines</span>
              </div>
            </div>
            <span className="text-[8px] uppercase font-bold bg-green-150 text-green-700 dark:bg-green-950/40 dark:text-green-400 px-1.5 py-0.5 rounded">
              Connected
            </span>
          </div>
          <p className="text-[8.5px] opacity-70 leading-relaxed">
            Deadlines created within El Barrio Angels are automatically provisioned and managed on the El Barrio Shared Organizational Calendar.
          </p>
          <div className="flex justify-between items-center bg-slate-100 dark:bg-zinc-950 p-2 text-[8.5px] font-mono border border-slate-200 dark:border-zinc-850">
            <span className="opacity-60">Auto-Update Offset:</span>
            <span className="font-bold text-indigo-650 dark:text-indigo-400">Adaptive (Center Hours)</span>
          </div>
          <button 
            type="button"
            onClick={() => triggerSync("gcal")}
            className="w-full py-1 bg-slate-200 dark:bg-zinc-800 text-[8.5px] uppercase font-bold hover:bg-slate-300 dark:hover:bg-zinc-700 font-mono transition-all text-center flex items-center justify-center gap-1"
          >
            {activeSyncing["gcal"] ? "Refreshing Shared Drive Calendar..." : "Manual Clean Resync"}
          </button>
        </div>

        {/* Integration: Google Drive Storage */}
        <div className="border border-slate-250 dark:border-zinc-800 p-3.5 rounded bg-slate-50/30 dark:bg-zinc-900/40 space-y-3 opacity-80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-cyan-100 dark:bg-cyan-950/50 text-cyan-650 rounded">
                <Database size={14} />
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold block">Secure Document Storage</span>
                <span className="text-[8.5px] opacity-60">Bi-directional Folder Indexer</span>
              </div>
            </div>
            <span className="text-[8px] uppercase font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-1.5 py-0.5 rounded">
              Encrypted
            </span>
          </div>
          <p className="text-[8.5px] opacity-70">
            Automatically reads files from pre-registered claimant affidavit paths to sync content.
          </p>
        </div>

        {/* Integration: WhatsApp Service (Draft/Coming Soon) */}
        <div className="border border-slate-200 dark:border-zinc-800 border-dashed p-3.5 rounded bg-slate-50/10 dark:bg-zinc-900/10 space-y-2 opacity-55">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded">
                <Mail size={14} />
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold block">WhatsApp Dispatcher</span>
                <span className="text-[8.5px] opacity-60">Follow-up notifications</span>
              </div>
            </div>
            <span className="text-[8.5px] uppercase font-mono tracking-tighter opacity-60">
              Future Slot
            </span>
          </div>
          <p className="text-[8px] leading-relaxed opacity-70">
            Integrates neighbor updates via WhatsApp templates once compliance check passes.
          </p>
        </div>

        {/* Integration: Twilio Email Broadcasts (Active/Ready) */}
        <div className="border border-slate-250 dark:border-zinc-800 p-3.5 rounded bg-slate-50/20 dark:bg-zinc-900/20 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-orange-100 dark:bg-orange-955/50 text-orange-650 rounded">
                <Mail size={14} />
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold block">El Barrio Broadcasts</span>
                <span className="text-[8.5px] opacity-60">Email blast gateway for reviews</span>
              </div>
            </div>
            <span className="text-[8px] uppercase font-bold bg-green-150 text-green-700 dark:bg-green-950/40 dark:text-green-400 px-1.5 py-0.5 rounded">
              Ready
            </span>
          </div>
          <p className="text-[8.5px] opacity-70 leading-relaxed">
            Powers the director's weekly meetings summaries email blasts. Backed by standard SMTP relay.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-center">
        <button
          onClick={() => info("To add integrations, register custom OAuth pipelines or REST webhooks inside server.ts. See IMPLEMENTATION_GUIDE.md §4.")}
          className="text-[9px] uppercase font-bold text-slate-500 hover:text-indigo-600 transition-all flex items-center justify-center gap-1.5 mx-auto"
        >
          <Plus size={11} /> Create custom API hook
        </button>
      </div>
    </div>
  );
}
