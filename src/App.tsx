import React, { useState, useEffect, useCallback } from "react";
import Logo from "./components/Logo";
import DashboardStats from "./components/DashboardStats";
import VisitorForm from "./components/VisitorForm";
import VisitorList from "./components/VisitorList";
import MeetingHandler from "./components/MeetingHandler";
import RemindersSection from "./components/RemindersSection";
import { Visitor, Meeting, Reminder } from "./types";
import { 
  fetchVisitors, fetchMeetings, fetchReminders, updateVisitor, 
  deleteVisitor, createVisitor, updateReminder, deleteReminder 
} from "./api";
import { 
  UserCheck, Bell, ShieldCheck, Power, RefreshCw, Layers, 
  Briefcase, Star, Info, HelpCircle
} from "lucide-react";

export default function App() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);
  
  // Active log employee context setup
  const EMPLOYEES = ["Henil Patel", "Tirth Savaj", "Krishna Gohil", "Dharmik Khambhadiya", "Admin"];
  const [currentEmployee, setCurrentEmployee] = useState(EMPLOYEES[0]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Sync data from database
  const loadAllData = useCallback(async (showIndicator = false) => {
    if (showIndicator) setRefreshing(true);
    try {
      const [visList, meetList, remList] = await Promise.all([
        fetchVisitors(),
        fetchMeetings(),
        fetchReminders()
      ]);
      setVisitors(visList);
      setMeetings(meetList);
      setReminders(remList);
      
      // Update selected visitor reference if active
      if (selectedVisitor) {
        const freshSelected = visList.find(v => v.id === selectedVisitor.id);
        if (freshSelected) {
          setSelectedVisitor(freshSelected);
        }
      }
    } catch (err) {
      console.error("Error loaded application database", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedVisitor]);

  useEffect(() => {
    loadAllData();
  }, []);

  // CRUD actions mapping

  const handleAddVisitor = async (visitorData: Partial<Visitor>) => {
    try {
      const newVisitor = await createVisitor(visitorData);
      setVisitors([newVisitor, ...visitors]);
      await loadAllData();
    } catch (err) {
      console.error("Failed to add new visitor record:", err);
      throw err;
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: Visitor["status"]) => {
    try {
      const updated = await updateVisitor(id, { status: newStatus });
      setVisitors(visitors.map(v => v.id === id ? updated : v));
      await loadAllData();
    } catch (err) {
      console.error("Failed to update visitor status:", err);
    }
  };

  const handlePatchTags = async (id: string, tagsList: string[]) => {
    try {
      const updated = await updateVisitor(id, { tags: tagsList });
      setVisitors(visitors.map(v => v.id === id ? updated : v));
      await loadAllData();
    } catch (err) {
      console.error("Failed to update client tags list:", err);
    }
  };

  const handleDeleteVisitorEntry = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this visitor? This will remove all associated meetings and reminder alarms.")) {
      return;
    }
    try {
      const ok = await deleteVisitor(id);
      if (ok) {
        setVisitors(visitors.filter(v => v.id !== id));
        if (selectedVisitor?.id === id) {
          setSelectedVisitor(null);
        }
        await loadAllData();
      }
    } catch (err) {
      console.error("Failed to delete visitor:", err);
    }
  };

  const handleCompleteReminder = async (id: string, completed: boolean) => {
    try {
      const updated = await updateReminder(id, { completed });
      setReminders(reminders.map(r => r.id === id ? updated : r));
      await loadAllData();
    } catch (err) {
      console.error("Failed to update reminder status:", err);
    }
  };

  const handleDeleteReminderEntry = async (id: string) => {
    try {
      const ok = await deleteReminder(id);
      if (ok) {
        setReminders(reminders.filter(r => r.id !== id));
        await loadAllData();
      }
    } catch (err) {
      console.error("Failed to delete reminder:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased pb-12 selection:bg-[#FF0C1A]/20">
      
      {/* Upper Navigation Header bar conforming to branding parameters */}
      <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
          </div>

          <div className="flex items-center gap-4">
            {/* Display active employee dropdown to simulate who's login */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-gray-200">
              <UserCheck className="w-4 h-4 text-[#0A1140]" />
              <div className="text-left text-[11px] leading-tight">
                <span className="text-gray-400 block font-semibold">Active Member:</span>
                <select
                  value={currentEmployee}
                  onChange={(e) => setCurrentEmployee(e.target.value)}
                  className="bg-transparent font-bold text-[#0A1140] focus:outline-none pr-2 text-xs"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp} (Agency)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Refresh database state actions button */}
            <button
              onClick={() => loadAllData(true)}
              disabled={refreshing}
              className="p-2 text-gray-500 hover:text-[#0A1140] hover:bg-slate-50 rounded-xl border border-gray-200 bg-white transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold shadow-xs"
              title="Sync Pipeline Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[#FF0C1A]" : ""}`} />
              <span className="hidden md:inline">Sync Data</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full flex-grow">
        
        {/* Statistics highlights grids row */}
        <DashboardStats 
          visitors={visitors}
          meetings={meetings}
          reminders={reminders}
        />

        {/* Active Consultation logger module (triggers on visitor selection) */}
        {selectedVisitor ? (
          <MeetingHandler
            visitor={selectedVisitor}
            meetings={meetings}
            reminders={reminders}
            onRefreshData={loadAllData}
            onClose={() => setSelectedVisitor(null)}
            employees={EMPLOYEES}
          />
        ) : (
          <div className="mb-6 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <span className="p-2 bg-blue-100 text-[#0A1140] rounded-xl flex-shrink-0 mt-0.5">
                <Info className="w-5 h-5 text-[#0A1140]" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-[#0A1140]">Office Meeting Logger Active</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Click on <strong>"Log Custom Meeting"</strong> within any visitor card below to enter notes, draft proposals, auto-extract tags, and generate Gemini follow-up messages!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden lg:inline">
                Supported Languages:
              </span>
              <span className="text-[10px] font-semibold bg-white border px-2 py-1 rounded-lg shadow-2xs">
                ગુજરાતી
              </span>
              <span className="text-[10px] font-semibold bg-white border px-2 py-1 rounded-lg shadow-2xs">
                Hinglish
              </span>
              <span className="text-[10px] font-semibold bg-white border px-2 py-1 rounded-lg shadow-2xs">
                English
              </span>
            </div>
          </div>
        )}

        {/* Dynamic Split Screen Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column blocks: form logins & upcoming tasks alarms */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* New visitor log-in entry form */}
            <VisitorForm
              onAddVisitor={handleAddVisitor}
              employees={EMPLOYEES}
            />

            {/* Task reminders section alarm grids */}
            <RemindersSection
              reminders={reminders}
              visitors={visitors}
              onCompleteReminder={handleCompleteReminder}
              onDeleteReminder={handleDeleteReminderEntry}
            />
          </div>

          {/* Right Column: principal client database pipeline search explorer */}
          <div className="lg:col-span-8">
            <VisitorList
              visitors={visitors}
              meetings={meetings}
              reminders={reminders}
              onSelectVisitor={(v) => {
                setSelectedVisitor(v);
                // Scroll up automatically to meet panel
                window.scrollTo({ top: 120, behavior: "smooth" });
              }}
              onUpdateStatus={handleUpdateStatus}
              onDeleteVisitor={handleDeleteVisitorEntry}
              onAddTag={handlePatchTags}
            />
          </div>

        </div>

      </main>

      {/* Footer copyright */}
      <footer className="mt-16 text-center text-xs text-gray-400 border-t border-gray-100 pt-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>© 2026 The Growth Buddy Agency. Internal Visitor Booking & automated follow-up scheduling panel.</p>
          <div className="flex items-center gap-3 justify-center text-gray-300">
            <span className="hover:text-gray-500 cursor-pointer">Security</span>
            <span>•</span>
            <span className="hover:text-gray-500 cursor-pointer">CRM Log</span>
            <span>•</span>
            <span className="hover:text-gray-500 cursor-pointer">Guaranteed Growth</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
