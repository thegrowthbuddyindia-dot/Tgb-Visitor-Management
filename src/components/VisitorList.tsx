import React, { useState } from "react";
import { Visitor, Meeting, Reminder } from "../types";
import { 
  Building2, Phone, Mail, Clock, Calendar, CheckCircle, ArrowRight, 
  Trash2, Filter, AlertTriangle, ArrowUpRight, Plus, Eye, MessageSquareCode
} from "lucide-react";

interface VisitorListProps {
  visitors: Visitor[];
  meetings: Meeting[];
  reminders: Reminder[];
  onSelectVisitor: (visitor: Visitor) => void;
  onUpdateStatus: (id: string, status: Visitor["status"]) => Promise<void>;
  onDeleteVisitor: (id: string) => Promise<void>;
  onAddTag: (visitorId: string, tags: string[]) => Promise<void>;
}

export default function VisitorList({
  visitors,
  meetings,
  reminders,
  onSelectVisitor,
  onUpdateStatus,
  onDeleteVisitor,
  onAddTag
}: VisitorListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [employeeFilter, setEmployeeFilter] = useState<string>("All");
  const [tagInput, setTagInput] = useState<{ [id: string]: string }>({});

  // Helper status color classes
  const getStatusStyle = (status: Visitor["status"]) => {
    switch (status) {
      case "New":
        return { text: "text-blue-700 bg-blue-50 border-blue-100", label: "Greeting / Just Arrived" };
      case "Meeting Scheduled":
        return { text: "text-amber-700 bg-amber-50 border-amber-200", label: "Meeting Scheduled" };
      case "Meeting Done":
        return { text: "text-indigo-700 bg-indigo-50 border-indigo-100", label: "Meeting Completed" };
      case "Followup Needed":
        return { text: "text-[#FF0C1A] bg-rose-50 border-rose-100", label: "Followup Required" };
      case "Joined":
        return { text: "text-emerald-700 bg-emerald-50 border-emerald-100", label: "Client Joined" };
      case "Lost":
        return { text: "text-gray-500 bg-gray-50 border-gray-200", label: "Cold / Lost" };
    }
  };

  const activeEmployees = Array.from(new Set(visitors.map((v) => v.assignedTo).filter(Boolean)));

  // Filter visitors list based on selections
  const filteredVisitors = visitors.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.phone.includes(searchTerm) ||
      (v.email && v.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === "All" || v.status === statusFilter;
    const matchesEmployee = employeeFilter === "All" || v.assignedTo === employeeFilter;

    return matchesSearch && matchesStatus && matchesEmployee;
  });

  const handleCreateTagSubmit = async (e: React.FormEvent, visitor: Visitor) => {
    e.preventDefault();
    const tagVal = tagInput[visitor.id]?.trim();
    if (!tagVal) return;

    if (!visitor.tags.includes(tagVal)) {
      const updatedTags = [...visitor.tags, tagVal];
      await onAddTag(visitor.id, updatedTags);
    }
    setTagInput({ ...tagInput, [visitor.id]: "" });
  };

  const handleRemoveTag = async (visitor: Visitor, tagToRemove: string) => {
    const updatedTags = visitor.tags.filter(t => t !== tagToRemove);
    await onAddTag(visitor.id, updatedTags);
  };

  return (
    <div id="visitor_list_panel" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-[#0A1140] tracking-tight">Active Visitor CRM Pipeline</h2>
          <p className="text-xs text-gray-400">Track arrivals, scheduling, tags, and digital services interest metrics</p>
        </div>
        
        {/* Statistics total indicators */}
        <div className="flex gap-2">
          <span className="text-xs bg-[#0A1140] text-white px-3 py-1 font-semibold rounded-full flex items-center gap-1">
            {filteredVisitors.length} Prospects Found
          </span>
          {searchTerm && (
            <button
              onClick={() => { setSearchTerm(""); setStatusFilter("All"); setEmployeeFilter("All"); }}
              className="text-xs underline text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Inputs Filters Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="relative">
          <Filter className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search Name, Business or Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] bg-gray-50/50"
          />
        </div>

        {/* Filter Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140]"
        >
          <option value="All">All Pipeline Statuses</option>
          <option value="New">Greeting / Just Arrived</option>
          <option value="Meeting Scheduled">Meeting Scheduled</option>
          <option value="Meeting Done">Meeting Completed</option>
          <option value="Followup Needed">Followup Required</option>
          <option value="Joined">Client Joined (Deal Won)</option>
          <option value="Lost">Cold / Lost Leads</option>
        </select>

        {/* Filter Employee */}
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140]"
        >
          <option value="All">All Assigned Employees</option>
          {activeEmployees.map((emp) => (
            <option key={emp} value={emp}>
              Assigned to: {emp}
            </option>
          ))}
        </select>
      </div>

      {/* Grid List Visitors */}
      {filteredVisitors.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-gray-700">No visitors match this query</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">Try clearing search phrases or choosing direct pipeline filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredVisitors.map((visitor) => {
            const hasActivity = meetings.filter(m => m.visitorId === visitor.id).length;
            const openReminders = reminders.filter(r => r.visitorId === visitor.id && !r.completed);
            const statusStyle = getStatusStyle(visitor.status);

            return (
              <div
                key={visitor.id}
                id={`visitor_${visitor.id}`}
                className="group relative border border-gray-200 bg-white rounded-2xl p-5 hover:border-[#0A1140]/40 transition hover:shadow-md flex flex-col justify-between"
              >
                {/* Upper card section */}
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <span className={`inline-flex px-2 py-1 text-[10px] sm:text-xs font-semibold rounded-lg border ${statusStyle.text}`}>
                      {statusStyle.label}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">
                      Assigned to: <strong className="text-[#0A1140]">{visitor.assignedTo}</strong>
                    </span>
                  </div>

                  {/* Principal Details */}
                  <h3 className="text-base font-bold text-gray-900 group-hover:text-[#0A1140] transition">
                    {visitor.name}
                  </h3>

                  {visitor.businessName ? (
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1">
                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                      {visitor.businessName}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 italic mt-1">Individual Prospect</p>
                  )}

                  {/* Contacts layout */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 pt-2 border-t border-gray-50 text-[11px] sm:text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      {visitor.phone}
                    </span>
                    {visitor.email && (
                      <span className="flex items-center gap-1 select-all" title="Click to copy email">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {visitor.email}
                      </span>
                    )}
                  </div>

                  {/* Interests Badge Blocks */}
                  {visitor.interests.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                        Inquired Interests
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {visitor.interests.map((int) => (
                          <span
                            key={int}
                            className="text-[10px] font-semibold bg-gray-50 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-lg"
                          >
                            {int}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tags Section with click-to-remove tags */}
                  <div className="mt-3">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      Visitor tags (click to remove)
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {visitor.tags.map((tag) => (
                        <span
                          key={tag}
                          onClick={() => handleRemoveTag(visitor, tag)}
                          className="text-[10px] font-bold bg-[#FF0C1A]/5 text-[#FF0C1A] hover:bg-red-50 hover:text-red-700 border border-[#FF0C1A]/10 px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer transition select-none"
                          title="Click to remove tag"
                        >
                          #{tag} <span className="opacity-60 text-[8px]">✕</span>
                        </span>
                      ))}

                      {/* Inline quick tag input form */}
                      <form
                        onSubmit={(e) => handleCreateTagSubmit(e, visitor)}
                        className="inline-flex items-center"
                      >
                        <input
                          type="text"
                          placeholder="+ Tag"
                          value={tagInput[visitor.id] || ""}
                          onChange={(e) =>
                            setTagInput({ ...tagInput, [visitor.id]: e.target.value })
                          }
                          className="px-1.5 py-0.5 border border-dashed border-gray-300 rounded text-[9px] w-14 focus:outline-none focus:border-[#0A1140] bg-gray-50"
                        />
                      </form>
                    </div>
                  </div>

                  {/* Mini-reminders or activity notifications */}
                  {openReminders.length > 0 && (
                    <div className="mt-3 p-2 bg-rose-50/50 rounded-xl border border-rose-100 flex items-center gap-1.5 text-[11px] text-red-700 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#FF0C1A] animate-pulse" />
                      Pending Followups ({openReminders.length}) overdue soon
                    </div>
                  )}
                </div>

                {/* Lower Action Row buttons inside cards */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
                  <div className="flex items-center gap-1">
                    {/* Status updater */}
                    <select
                      value={visitor.status}
                      onChange={(e) => onUpdateStatus(visitor.id, e.target.value as Visitor['status'])}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:ring-1 focus:ring-[#0A1140] focus:outline-none font-medium"
                    >
                      <option value="New">Status: New</option>
                      <option value="Meeting Scheduled">Status: Meeting Sched.</option>
                      <option value="Meeting Done">Status: Meeting Done</option>
                      <option value="Followup Needed">Status: Followup Needed</option>
                      <option value="Joined">Status: Joined (Client) 🎉</option>
                      <option value="Lost">Status: Cold/Lost</option>
                    </select>

                    <button
                      onClick={() => onDeleteVisitor(visitor.id)}
                      className="p-1 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition cursor-pointer"
                      title="Remove Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Primary Select/View Button */}
                  <button
                    onClick={() => onSelectVisitor(visitor)}
                    className="px-3.5 py-1.5 bg-[#0A1140] hover:bg-[#FF0C1A] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors shadow duration-150 select-none"
                  >
                    {hasActivity > 0 ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Engage Meeting Logs
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Log Custom Meeting
                      </>
                    )}
                    <ArrowUpRight className="w-3.5 h-3.5" />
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
