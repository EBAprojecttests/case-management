import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Mail, Paperclip, ChevronDown, ChevronUp, Download, Check, Sparkles } from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  size: string;
  contentType: string;
  extractedText: string;
  subjectHeading: string;
}

interface EmailThread {
  id: string;
  date: string;
  from: string;
  fromName: string;
  subject: string;
  body: string;
  attachments: Attachment[];
}

interface EmailSyncModalProps {
  onClose: () => void;
  onImportAttachment: (attachment: Attachment) => void;
}

export function EmailSyncModal({ onClose, onImportAttachment }: EmailSyncModalProps) {
  const [emails, setEmailsofUser] = useState<EmailThread[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [importedAttachmentIds, setImportedAttachmentIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadEmails() {
      try {
        const res = await fetch('/api/user/emails');
        if (res.ok) {
          const data = await res.json();
          setEmailsofUser(data);
        }
      } catch (err) {
        console.error('Failed to load email attachments:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadEmails();
  }, []);

  const filteredEmails = emails.filter(email => 
    email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.fromName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
    email.attachments.some(att => att.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleImport = (attachment: Attachment, threadId: string) => {
    onImportAttachment(attachment);
    setImportedAttachmentIds(prev => [...prev, attachment.id]);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/50 backdrop-blur-sm font-mono text-slate-900">
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.99 }}
        className="bg-white border border-[var(--line)] shadow-2xl w-full max-w-4xl h-[90vh] sm:h-[80vh] flex flex-col overflow-hidden rounded-none sm:rounded-xl"
      >
        {/* Header toolbar */}
        <div className="bg-indigo-900 text-white p-4 flex items-center justify-between border-b-2 border-indigo-950">
          <div className="flex items-center gap-2">
            <Mail className="text-white fill-current animate-pulse" size={18} />
            <div>
              <h3 className="font-serif italic font-extrabold text-sm md:text-base">Google Workspace Inbox Attachment Scraper</h3>
              <p className="text-[10px] text-indigo-200">Inbox synchronization active</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 px-2.5 rounded border border-indigo-700 bg-indigo-950 hover:bg-indigo-850 text-white font-bold"
          >
            ✕
          </button>
        </div>

        {/* Search row */}
        <div className="p-3 border-b border-indigo-950/20 bg-slate-50 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="Search synced inbox threads, senders, subjects, or attachments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-indigo-950/30 pl-9 pr-4 py-1.5 text-xs outline-none focus:border-indigo-900 font-mono"
            />
          </div>
          {searchTerm && (
            <button 
              type="button" 
              onClick={() => setSearchTerm('')} 
              className="text-[10px] text-indigo-900 uppercase font-black px-2 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Main core split view */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Email threads list sidebar (6 cols) */}
          <div className="md:col-span-5 border-r border-indigo-950/15 overflow-y-auto divide-y divide-slate-150">
            {isLoading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-indigo-900 border-t-transparent animate-spin mx-auto" />
                <p className="text-[10px] uppercase font-bold text-slate-500">Querying Workspace APIs...</p>
              </div>
            ) : filteredEmails.length === 0 ? (
              <div className="p-8 text-center text-slate-400 italic text-xs py-20">
                No matched email threads found with active document attachments.
              </div>
            ) : (
              filteredEmails.map((email) => {
                const isSelected = selectedThreadId === email.id;
                const dateObj = new Date(email.date);
                const isImported = email.attachments.every(att => importedAttachmentIds.includes(att.id));

                return (
                  <div 
                    key={email.id}
                    onClick={() => setSelectedThreadId(email.id)}
                    className={`p-4 text-left cursor-pointer transition-all ${isSelected ? 'bg-indigo-50 border-l-4 border-indigo-900' : 'hover:bg-slate-50'} ${isImported ? 'opacity-65' : ''}`}
                  >
                    <div className="flex justify-between items-start text-[10px] mb-1">
                      <span className="font-extrabold text-indigo-950 max-w-[150px] truncate">{email.fromName}</span>
                      <span className="text-[8.5px] opacity-60 font-sans">{dateObj.toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-[11px] font-serif font-extrabold text-slate-800 line-clamp-1 mb-1">{email.subject}</h4>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mb-2.5 font-sans">{email.body}</p>
                    
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[8px] bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                        <Paperclip size={9} />
                        {email.attachments.length} Attachment{email.attachments.length > 1 ? 's' : ''}
                      </span>

                      {isImported && (
                        <span className="text-[8px] bg-green-100 text-green-900 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                          <Check size={9} strokeWidth={3} />
                          ALL IMPORTED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Expanded Selected Email details and attachment import workbench (7 cols) */}
          <div className="md:col-span-7 bg-slate-50 overflow-y-auto p-5 flex flex-col justify-start">
            <AnimatePresence mode="wait">
              {selectedThreadId ? (() => {
                const email = emails.find(e => e.id === selectedThreadId);
                if (!email) return null;

                const dateObj = new Date(email.date);

                return (
                  <motion.div 
                    key={email.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4"
                  >
                    {/* Header info */}
                    <div className="bg-white p-4 border border-indigo-950/15 rounded shadow-sm space-y-2">
                      <div className="flex justify-between items-start text-[10px]">
                        <div>
                          <span className="opacity-50 uppercase block">Sender:</span>
                          <span className="font-extrabold text-indigo-900">{email.fromName}</span>
                          <span className="opacity-70 text-[9px] block">({email.from})</span>
                        </div>
                        <div className="text-right">
                          <span className="opacity-50 uppercase block">Date Scoped:</span>
                          <span className="font-bold">{dateObj.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="border-t border-slate-100 pt-2">
                        <span className="opacity-50 text-[10px] uppercase block">Subject:</span>
                        <h3 className="font-serif italic font-extrabold text-slate-900 text-sm">{email.subject}</h3>
                      </div>
                    </div>

                    {/* Email message body */}
                    <div className="bg-white p-4 border border-indigo-950/10 rounded shadow-sm text-xs leading-relaxed max-h-[160px] overflow-y-auto">
                      <p className="whitespace-pre-line font-sans text-slate-700">{email.body}</p>
                    </div>

                    {/* Attachments Work Area */}
                    <div className="space-y-3">
                      <h4 className="text-[11px] uppercase font-bold text-indigo-950 border-b border-indigo-950/15 pb-1 flex items-center gap-1.5">
                        <Paperclip size={13} className="text-indigo-800" />
                        <span>Email Attachments ({email.attachments.length})</span>
                      </h4>

                      <div className="grid grid-cols-1 gap-3">
                        {email.attachments.map((att) => {
                          const alreadyImported = importedAttachmentIds.includes(att.id);

                          return (
                            <div 
                              key={att.id}
                              className={`bg-white border rounded p-4 flex flex-col justify-between transition-all ${alreadyImported ? 'border-green-300 bg-green-500/5' : 'border-indigo-950/15 hover:border-indigo-950'}`}
                            >
                              <div className="flex justify-between items-start gap-3">
                                <div>
                                  <span className="font-serif font-extrabold text-xs text-indigo-950 line-clamp-1 block">{att.name}</span>
                                  <span className="text-[9px] opacity-50 uppercase mt-0.5 block font-bold">{att.size} • {att.contentType}</span>
                                </div>
                                <span className="bg-amber-100 text-amber-900 border border-amber-300 px-1 text-[8.5px] uppercase font-bold rounded shrink-0">
                                  {att.name.endsWith('.pdf') ? 'Secure PDF' : 'Scanned Image'}
                                </span>
                              </div>

                              <div className="my-3 p-3 bg-indigo-50/40 rounded border border-indigo-800/10 text-[10px] leading-relaxed">
                                <span className="text-[8.5px] uppercase font-bold text-indigo-900 block flex items-center gap-1">
                                  <Sparkles size={10} className="text-indigo-800" />
                                  <span>Simulated Extraction / Metadata Preview</span>
                                </span>
                                <p className="mt-1 italic text-slate-600">"{att.extractedText}"</p>
                              </div>

                              <div className="flex items-center justify-between mt-1 pt-3 border-t border-slate-100 gap-4">
                                <span className="text-[10px] font-sans font-bold text-slate-500">
                                  Category: <span className="text-indigo-900 uppercase font-mono">{att.subjectHeading}</span>
                                </span>
                                {alreadyImported ? (
                                  <button 
                                    type="button" 
                                    disabled={true} 
                                    className="px-3 py-1.5 bg-green-600 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 rounded cursor-not-allowed shadow"
                                  >
                                    <Check size={11} strokeWidth={3} />
                                    <span>Imported</span>
                                  </button>
                                ) : (
                                  <button 
                                    type="button" 
                                    onClick={() => handleImport(att, email.id)}
                                    className="px-4.5 py-1.5 bg-indigo-900 text-white hover:bg-indigo-950 text-[10.5px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 rounded transition-all shadow-md hover:shadow-lg"
                                  >
                                    <Download size={11} />
                                    <span>Import File</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                );
              })() : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 italic">
                  <Mail size={32} className="opacity-25 text-indigo-950 mb-3" />
                  <p className="text-xs">Select an email thread from the left portal to inspect available folder documents and trigger instant sanctuary database import.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-indigo-950/15 bg-slate-50 flex justify-end gap-2 shrink-0">
          <button 
            type="button" 
            onClick={onClose}
            className="px-5 py-1.5 border border-indigo-950 rounded text-xs uppercase font-extrabold tracking-wider bg-white hover:bg-slate-100"
          >
            Close Scraper Panel
          </button>
        </div>
      </motion.div>
    </div>
  );
}
