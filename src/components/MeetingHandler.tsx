import React, { useState } from "react";
import { Visitor, Meeting, Reminder, FollowupLanguage } from "../types";
import { 
  createMeeting, aiAnalyzeMeeting, aiDraftFollowup, createReminder 
} from "../api";
import { 
  Compass, FileText, ClipboardList, PenTool, Sparkles, Languages, 
  Copy, Calendar, CheckSquare, ShieldCheck, Tag, Heart, MessageCircle, AlertTriangle 
} from "lucide-react";

interface MeetingHandlerProps {
  visitor: Visitor;
  meetings: Meeting[];
  reminders: Reminder[];
  onRefreshData: () => Promise<void>;
  onClose: () => void;
  employees: string[];
}

export default function MeetingHandler({
  visitor,
  meetings,
  reminders,
  onRefreshData,
  onClose,
  employees
}: MeetingHandlerProps) {
  // New Meeting Log Form State
  const [notes, setNotes] = useState("");
  const [budgetProposed, setBudgetProposed] = useState("");
  const [sentiment, setSentiment] = useState<Meeting["sentiment"]>("Neutral");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(visitor.interests);
  const [employeeName, setEmployeeName] = useState(employees[0] || "Admin");

  // AI states
  const [analyzingNotes, setAnalyzingNotes] = useState(false);
  const [draftingMessage, setDraftingMessage] = useState(false);
  const [draftedLanguage, setDraftedLanguage] = useState<FollowupLanguage>("Gujarati");
  const [aiDraftedResponse, setAiDraftedResponse] = useState("");
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{
    sentiment: "Positive" | "Neutral" | "Negative";
    suggestedTags: string[];
    suggestedReminder: string;
    keyRequirements: string[];
  } | null>(null);

  // Quick Reminder Scheduler Form State
  const [schedReminderText, setSchedReminderText] = useState("");
  const [schedDueDate, setSchedDueDate] = useState(() => {
    // defaults to 2 days in the future
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split("T")[0];
  });
  const [schedType, setSchedType] = useState<"Call" | "WhatsApp" | "Email">("WhatsApp");

  const [savingNotes, setSavingNotes] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  // Interest list
  const interestOptions = [
    "SMM/Social Media", "SEO Optimization", "Google & Meta Ads", 
    "Website Design & Dev", "Brand Identity & Logo", "Content Marketing"
  ];

  const handleInterestToggle = (item: string) => {
    if (selectedInterests.includes(item)) {
      setSelectedInterests(selectedInterests.filter(i => i !== item));
    } else {
      setSelectedInterests([...selectedInterests, item]);
    }
  };

  // 1. Submit Meeting notes to Database
  const handleSaveMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      setErrorMsg("Please fill in the details of the discussion notes.");
      return;
    }

    setSavingNotes(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      // Save meeting notes to backend
      const meet = await createMeeting({
        visitorId: visitor.id,
        notes: notes.trim(),
        budgetProposed,
        sentiment,
        keyRequirements: selectedInterests,
        employeeName
      });

      // Update local storage visitor's cached state and tags too if analysis parsed anything!
      if (aiAnalysisResult?.suggestedTags && aiAnalysisResult.suggestedTags.length > 0) {
        const currentTagsList = [...visitor.tags];
        aiAnalysisResult.suggestedTags.forEach(t => {
          if (!currentTagsList.includes(t)) {
            currentTagsList.push(t);
          }
        });
        
        // Push tags to visitor patch
        await fetch(`/api/visitors/${visitor.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tags: currentTagsList,
            interests: selectedInterests
          })
        });
      }

      // Check if they want to scheduler an automatic reminder too
      if (schedReminderText.trim()) {
        await createReminder({
          visitorId: visitor.id,
          dueDate: new Date(schedDueDate).toISOString(),
          remindText: schedReminderText.trim(),
          reminderType: schedType
        });
      }

      setNotes("");
      setBudgetProposed("");
      setSchedReminderText("");
      setAiAnalysisResult(null);
      setSuccessMsg("✓ Meeting logged and pipeline transitioned successfully!");
      await onRefreshData();
      
      setTimeout(() => {
        setSuccessMsg("");
      }, 3000);
    } catch (err: any) {
      setErrorMsg("Failed to log meeting details: " + err.message);
    } finally {
      setSavingNotes(false);
    }
  };

  // 2. Trigger Gemini Smart Analysis
  const handleAiAnalyze = async () => {
    if (!notes.trim()) {
      setErrorMsg("Please enter some meeting notes first to run smart-analysis.");
      return;
    }

    setAnalyzingNotes(true);
    setErrorMsg("");
    try {
      const response = await aiAnalyzeMeeting({
        notes: notes.trim(),
        visitorName: visitor.name,
        businessName: visitor.businessName,
        interests: selectedInterests
      });

      setSentiment(response.sentiment);
      setAiAnalysisResult(response);
      setSchedReminderText(response.suggestedReminder);
    } catch (err: any) {
      setErrorMsg("AI Analysis temporarily busy. You can save manual parameters: " + err.message);
    } finally {
      setAnalyzingNotes(false);
    }
  };

  // 3. Draft AI Follow-up Copywriter
  const handleDraftFollowup = async (langChoice: FollowupLanguage) => {
    setDraftedLanguage(langChoice);
    setDraftingMessage(true);
    setErrorMsg("");
    setCopied(false);

    // Get notes context (current text input, or fall back to previous meetings context)
    const contextNotes = notes.trim() || meetings[0]?.notes || "Discussed overall branding and SMM packages.";

    try {
      const response = await aiDraftFollowup({
        notes: contextNotes,
        visitorName: visitor.name,
        businessName: visitor.businessName,
        language: langChoice,
        currentStatus: visitor.status
      });

      setAiDraftedResponse(response.draft);
    } catch (err: any) {
      setErrorMsg("Failed to draft AI copywriting: " + err.message);
    } finally {
      setDraftingMessage(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(aiDraftedResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter existing meetings of this visitor only
  const visitorMeetings = meetings.filter((m) => m.visitorId === visitor.id);

  return (
    <div id="meeting_handler_container" className="bg-slate-50 rounded-2xl border border-gray-100 p-4 md:p-6 mb-6 animate-fade-in shadow-inner">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#0A1140] text-white flex items-center justify-center font-black text-lg">
            {visitor.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-black text-[#0A1140]">{visitor.name}</h2>
            <p className="text-xs text-gray-500">
              {visitor.businessName ? `Brand: ${visitor.businessName}` : "Individual Client"} • {visitor.phone}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold scroll-smooth cursor-pointer"
        >
          ✕ Close Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: forms for logging current meeting notes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0A1140] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Compass className="w-4.5 h-4.5 text-[#FF0C1A]" />
              Log Live Meeting discussion & proposed plan
            </h3>

            <form onSubmit={handleSaveMeeting} className="space-y-4">
              {successMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg font-medium">
                  {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="p-3 bg-rose-50 text-red-600 text-xs rounded-lg font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Notes Area with inline running of AI analysis */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-gray-500 uppercase">
                    Meeting Discussion Notes *
                  </label>
                  <button
                    type="button"
                    onClick={handleAiAnalyze}
                    disabled={analyzingNotes || !notes.trim()}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md transition cursor-pointer ${
                      notes.trim()
                        ? "bg-[#FF0C1A] text-white hover:bg-[#FF0C1A]/90 animate-pulse"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    title="Let Gemini extract tags, requirements, sentiments & setup reminders for you!"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {analyzingNotes ? "AI Extraction..." : "Gemini Smart Extract"}
                  </button>
                </div>
                <textarea
                  rows={4}
                  placeholder="Paste discussion outlines here (e.g., Raju bhai needs complete local Instagram and Facebook SMM portfolio branding, requires 12 premium posts, wants local Google Ads in visual locations. Propose budget 15,000 INR. He wants to starts from next Monday.)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140]"
                  required
                />
              </div>

              {/* Interests checklist in meeting */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Re-evaluate Service Requirements
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {interestOptions.map(option => {
                    const checked = selectedInterests.includes(option);
                    return (
                      <button
                        type="button"
                        key={option}
                        onClick={() => handleInterestToggle(option)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer transition-all ${
                          checked
                            ? "bg-[#0A1140] text-white border-[#0A1140]"
                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {checked ? "✓ " : ""}
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Proposed Budget */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                    Proposed Budget Plan
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ₹15,000/mo"
                    value={budgetProposed}
                    onChange={(e) => setBudgetProposed(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10"
                  />
                </div>

                {/* Sentiment selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                    Client's Vibe / Sentiment
                  </label>
                  <select
                    value={sentiment}
                    onChange={(e) => setSentiment(e.target.value as Meeting["sentiment"])}
                    className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-xl text-xs focus:outline-none"
                  >
                    <option value="Positive">🤩 Positive / Hot Lead</option>
                    <option value="Neutral">😐 Neutral / Mild Interest</option>
                    <option value="Negative">😓 Negative / Reluctant</option>
                  </select>
                </div>

                {/* Employee logging */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                    Meeting Taken By
                  </label>
                  <select
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-xl text-xs focus:outline-none"
                  >
                    {employees.map((emp) => (
                      <option key={emp} value={emp}>
                        {emp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Gemini extracted information preview */}
              {aiAnalysisResult && (
                <div className="p-3 bg-indigo-50 border border-indigo-100 text-slate-800 rounded-xl text-xs space-y-2 mt-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0A1140] uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    Gemini Auto Extracted Insights:
                  </span>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <div>
                      <p className="font-semibold text-slate-500 text-[10px] uppercase">Detected Sentiment</p>
                      <p className="font-bold text-[#0A1140]">{aiAnalysisResult.sentiment}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-500 text-[10px] uppercase">Core Requirements</p>
                      <p className="font-semibold">{aiAnalysisResult.keyRequirements.join(", ") || "None"}</p>
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500 text-[10px] uppercase">Suggested Tag Reminders</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {aiAnalysisResult.suggestedTags.map(tag => (
                        <span key={tag} className="bg-white border border-indigo-200 px-1.5 py-0.5 rounded text-[10px] font-semibold text-[#0A1140]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Automatic Follow-up reminder scheduler card */}
              <div className="p-4 bg-[#FAF9F6] border border-gray-200 rounded-xl space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0A1140] tracking-wide uppercase">
                  <Calendar className="w-4 h-4 text-[#FF0C1A]" />
                  Schedule Direct Follow-up Alarms
                </div>
                
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">
                    Reminder Alarm Message / Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Call Raju bhai to finalize proposals budget"
                    value={schedReminderText}
                    onChange={(e) => setSchedReminderText(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Action Due Date
                    </label>
                    <input
                      type="date"
                      value={schedDueDate}
                      onChange={(e) => setSchedDueDate(e.target.value)}
                      className="w-full px-2 py-1.5 border border-gray-200 bg-white rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Alarm Media
                    </label>
                    <select
                      value={schedType}
                      onChange={(e) => setSchedType(e.target.value as any)}
                      className="w-full px-2 py-1.5 border border-gray-200 bg-white rounded-lg text-xs focus:outline-none"
                    >
                      <option value="WhatsApp">🟢 WhatsApp Push</option>
                      <option value="Call">📞 Call Task</option>
                      <option value="Email">📧 Email Send</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit panel Buttons */}
              <button
                type="submit"
                disabled={savingNotes}
                className={`w-full py-2.5 rounded-xl text-xs font-bold tracking-wider text-white bg-[#0A1140] hover:bg-[#FF0C1A] duration-150 transition cursor-pointer ${
                  savingNotes ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {savingNotes ? "Saving Meeting logs..." : "Save Meeting Notes & Schedule Reminder Alarm"}
              </button>
            </form>
          </div>

          {/* Timeline of client's meeting history log */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0A1140] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-[#0A1140]" />
              Visitor Meeting Log History ({visitorMeetings.length})
            </h3>

            {visitorMeetings.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No notes logged for this visitor yet. Complete the form above to add notes.</p>
            ) : (
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {visitorMeetings.map((meet, index) => (
                  <div key={meet.id} className="relative pl-4 border-l-2 border-[#0A1140]/10 pb-2">
                    <div className="absolute -left-[6px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#0A1140]" />
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1 font-semibold">
                      <span>{new Date(meet.meetingDate).toLocaleDateString()}</span>
                      <span className="text-[#0A1140]">By: {meet.employeeName}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                      <p className="text-xs text-gray-700 leading-normal">{meet.notes}</p>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-[#0A1140]">
                        {meet.budgetProposed && (
                          <span className="bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
                            Proposed: {meet.budgetProposed}
                          </span>
                        )}
                        <span className={`px-1.5 py-0.5 rounded ${
                          meet.sentiment === "Positive"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-gray-100 text-gray-600 border border-gray-200"
                        }`}>
                          Sentiment: {meet.sentiment}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Gemini AI personalized copywriter sandbox */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-neutral-900 text-white rounded-xl p-5 shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-28 h-28 bg-[#FF0C1A]/10 rounded-full blur-xl" />
            
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF0C1A]" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-100">AI Copywriting Sandbox</h3>
                  <p className="text-[10px] text-gray-400">Generate warm digital-marketing pitches in one click</p>
                </div>
              </div>
            </div>

            {/* Language Selector */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1">
                <Languages className="w-3.5 h-3.5 text-[#FF0C1A]" /> Choose Pitch Language/script
              </label>
              
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: "Gujarati", label: "Pure Gujarati", desc: "ગુજરાતી સ્ક્રિપ્ટ" },
                  { key: "Hinglish", label: "Hinglish/Latin", desc: "Mouth-Word" },
                  { key: "English", label: "Agency English", desc: "Professional Pitch" }
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleDraftFollowup(item.key as FollowupLanguage)}
                    disabled={draftingMessage}
                    className={`p-2.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center ${
                      draftedLanguage === item.key
                        ? "bg-[#FF0C1A] border-[#FF0C1A] text-white font-bold shadow-lg"
                        : "bg-neutral-800 border-neutral-700 text-gray-300 hover:bg-neutral-800/80"
                    }`}
                  >
                    <span className="text-xs">{item.label}</span>
                    <span className="text-[9px] opacity-70 mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Outlined Area for Crafted Draft Copy */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Personalized Followup Pitch
                </span>
                {aiDraftedResponse && (
                  <button
                    onClick={handleCopyText}
                    className="text-[10px] font-bold text-white hover:text-[#FF0C1A] bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 px-2 py-1 rounded flex items-center gap-1 cursor-pointer transition"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? "Copied!" : "Copy Pitch"}
                  </button>
                )}
              </div>

              <div className="relative">
                {draftingMessage ? (
                  <div className="h-[260px] bg-neutral-850 rounded-xl border border-neutral-800/80 flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <span className="border-4 border-t-[#FF0C1A] border-neutral-800 rounded-full w-10 h-10 animate-spin"></span>
                    <div>
                      <p className="text-xs text-gray-300 font-semibold">Gemini is drafting your proposal pitch...</p>
                      <p className="text-[10px] text-gray-400 italic mt-0.5">Crafting agency wording in {draftedLanguage} tone</p>
                    </div>
                  </div>
                ) : aiDraftedResponse ? (
                  <div className="h-[260px] bg-neutral-800/80 rounded-xl border border-neutral-700 text-xs text-gray-200 leading-relaxed overflow-y-auto p-4 select-text whitespace-pre-line border-l-4 border-l-[#FF0C1A]">
                    {aiDraftedResponse}
                  </div>
                ) : (
                  <div className="h-[260px] bg-neutral-80/50 rounded-xl border-2 border-dashed border-neutral-800/80 flex flex-col items-center justify-center p-6 text-center text-gray-500">
                    <PenTool className="w-10 h-10 mb-2 text-neutral-700" />
                    <p className="text-xs font-semibold">Ready to draft pitch copy</p>
                    <p className="text-[10px] text-neutral-600 max-w-xs mt-1">Select a language above. Gemini will parse client's meeting notes and create direct-copy pitches!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Helper Tips for the copywriter */}
            <div className="mt-4 p-3 bg-neutral-800/40 rounded-xl border border-neutral-800 flex items-center gap-2.5 text-[10px] text-gray-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              Tip: Copy and paste directly into WhatsApp or Email. It mentions their business name and specific discussions automatically!
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
