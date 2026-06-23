import React, { useState } from "react";
import { Visitor, Reminder } from "../types";
import { 
  Bell, CheckCircle, Clock, Calendar, CheckSquare, Trash2, 
  Send, PhoneCall, Mail, MessageSquare, AlertCircle, Sparkles 
} from "lucide-react";

interface RemindersSectionProps {
  reminders: Reminder[];
  visitors: Visitor[];
  onCompleteReminder: (id: string, completed: boolean) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
}

export default function RemindersSection({
  reminders,
  visitors,
  onCompleteReminder,
  onDeleteReminder
}: RemindersSectionProps) {
  const [tab, setTab] = useState<"pending" | "completed">("pending");

  // Get active visitor details mapping for quick details
  const getVisitorInfo = (visitorId: string) => {
    return visitors.find(v => v.id === visitorId) || { name: "Unknown Client", businessName: "", phone: "" };
  };

  const getRemStyle = (type: Reminder["reminderType"]) => {
    switch (type) {
      case "WhatsApp":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-100", label: "WhatsApp" };
      case "Call":
        return { bg: "bg-blue-50 text-blue-700 border-blue-100", label: "Call Client" };
      case "Email":
        return { bg: "bg-purple-50 text-purple-700 border-purple-100", label: "Email Pitch" };
    }
  };

  // Filter reminders based on completed tabs
  const filteredReminders = reminders.filter((rem) => {
    if (tab === "pending") return !rem.completed;
    return rem.completed;
  });

  const checkIsOverdue = (dueDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  return (
    <div id="reminders_manager_container" className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-[#0A1140] tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#FF0C1A] animate-bounce" />
            Automatic Follow-up Reminders
          </h2>
          <p className="text-xs text-gray-400">Keep track of client responses, phone deadlines, and proposals timeline</p>
        </div>

        {/* Tab filters */}
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setTab("pending")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              tab === "pending"
                ? "bg-white text-[#0A1140] shadow-sm font-bold"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Pending ({reminders.filter(r => !r.completed).length})
          </button>
          <button
            onClick={() => setTab("completed")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              tab === "completed"
                ? "bg-white text-[#0A1140] shadow-sm font-bold"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Completed ({reminders.filter(r => r.completed).length})
          </button>
        </div>
      </div>

      {/* Grid reminders listing */}
      {filteredReminders.length === 0 ? (
        <div className="text-center py-10">
          <CheckSquare className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-xs font-bold text-gray-500">Everything up to date!</p>
          <p className="text-[10px] text-gray-400 mt-0.5">No alarms found in this slot. Alarms trigger automations of schedule tasks.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          {filteredReminders.map((rem) => {
            const client = getVisitorInfo(rem.visitorId);
            const rStyle = getRemStyle(rem.reminderType);
            const isOverdue = !rem.completed && checkIsOverdue(rem.dueDate);

            return (
              <div
                key={rem.id}
                id={`reminder_card_${rem.id}`}
                className={`p-4 rounded-xl border transition hover:shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isOverdue 
                    ? "bg-rose-50/50 border-rose-200" 
                    : rem.completed 
                      ? "bg-gray-50 border-gray-100 text-gray-500" 
                      : "bg-white border-gray-100"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Action completion button */}
                  <button
                    onClick={() => onCompleteReminder(rem.id, !rem.completed)}
                    className="p-1 mt-0.5 text-gray-400 hover:text-[#0A1140] bg-white border border-gray-200 rounded-lg hover:border-[#0A1140] transition cursor-pointer flex-shrink-0"
                    title={rem.completed ? "Mark pending" : "Mark completed"}
                  >
                    <CheckCircle className={`w-5 h-5 ${rem.completed ? "text-emerald-500 fill-emerald-50" : ""}`} />
                  </button>

                  <div className="space-y-1">
                    <p className={`text-xs font-bold ${rem.completed ? "line-through text-gray-400" : "text-gray-800"}`}>
                      {rem.remindText}
                    </p>
                    
                    {/* Visitor meta parameters */}
                    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px] text-gray-500">
                      <span className="font-bold text-[#0A1140] hover:underline cursor-pointer">
                        Client: {client.name}
                      </span>
                      {client.businessName && (
                        <span className="italic text-gray-400">
                          ({client.businessName})
                        </span>
                      )}
                      {client.phone && (
                        <span>
                          • Call: {client.phone}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider ${rStyle.bg}`}>
                        {rStyle.label}
                      </span>
                      
                      {/* Date Indicator info */}
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Due: {new Date(rem.dueDate).toLocaleDateString()}
                      </span>

                      {/* Overdue Alert banner */}
                      {isOverdue && (
                        <span className="text-[10px] text-red-600 font-bold bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                          <AlertCircle className="w-3.5 h-3.5" />
                          OVERDUE
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right actions delete */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {/* WhatsApp Quick Link */}
                  {!rem.completed && rem.reminderType === "WhatsApp" && client.phone && (
                    <a
                      href={`https://wa.me/91${client.phone}?text=${encodeURIComponent(
                        `Hello ${client.name},\nWe're following up from Team "The Growth Buddy" digital marketing agency.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-[#25D366] hover:bg-[#20ba5a] text-white text-[10px] font-bold rounded-lg flex items-center gap-1 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Direct WhatsApp
                    </a>
                  )}

                  <button
                    onClick={() => onDeleteReminder(rem.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-gray-100 transition cursor-pointer"
                    title="Delete Reminder"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
