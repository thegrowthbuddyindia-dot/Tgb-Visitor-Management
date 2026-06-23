import React from "react";
import { Visitor, Reminder, Meeting } from "../types";
import { Users, FileText, PhoneCall, CheckCircle2, TrendingUp, Sparkles } from "lucide-react";

interface StatsProps {
  visitors: Visitor[];
  meetings: Meeting[];
  reminders: Reminder[];
}

export default function DashboardStats({ visitors, meetings, reminders }: StatsProps) {
  const totalVisitors = visitors.length;
  const pendingMeetings = visitors.filter(v => v.status === "Meeting Scheduled").length;
  const followupCount = visitors.filter(v => v.status === "Followup Needed").length;
  const joinedCount = visitors.filter(v => v.status === "Joined").length;
  const conversionRate = totalVisitors > 0 ? Math.round((joinedCount / totalVisitors) * 100) : 0;
  
  // Pending active reminders
  const activeReminders = reminders.filter(r => !r.completed).length;

  const cards = [
    {
      id: "stats_visitors",
      title: "Total Office Visitors",
      value: totalVisitors,
      subtitle: "Prospects registered",
      icon: Users,
      colorClass: "bg-blue-50 text-blue-700 border-blue-100",
      iconColor: "text-blue-600"
    },
    {
      id: "stats_scheduled",
      title: "Meeting Scheduled",
      value: pendingMeetings,
      subtitle: "Currently scheduled/waiting",
      icon: FileText,
      colorClass: "bg-amber-50 text-amber-700 border-amber-100",
      iconColor: "text-amber-600"
    },
    {
      id: "stats_followup",
      title: "Follow-up Reminders",
      value: activeReminders,
      subtitle: `${followupCount} visitors need contact`,
      icon: PhoneCall,
      colorClass: "bg-rose-50 text-[#FF0C1A] border-rose-100",
      iconColor: "text-[#FF0C1A]"
    },
    {
      id: "stats_conversion",
      title: "Lead Joined (Deals)",
      value: `${joinedCount} / ${totalVisitors}`,
      subtitle: `${conversionRate}% Agency Conversion Rate`,
      icon: CheckCircle2,
      colorClass: "bg-emerald-50 text-emerald-800 border-emerald-100",
      iconColor: "text-emerald-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            id={card.id}
            className={`p-4 rounded-2xl border bg-white flex items-center justify-between shadow-sm transition hover:shadow-md`}
          >
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {card.title}
              </p>
              <h3 className="text-2xl font-bold text-[#0A1140] mt-1">
                {card.value}
              </h3>
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                {card.id === "stats_conversion" && (
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                )}
                {card.title.includes("Follow") && (
                  <Sparkles className="w-3 h-3 text-[#FF0C1A]" />
                )}
                {card.subtitle}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${card.colorClass} flex-shrink-0`}>
              <Icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
