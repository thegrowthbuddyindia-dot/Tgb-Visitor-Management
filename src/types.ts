export interface Visitor {
  id: string;
  name: string;
  phone: string;
  email: string;
  businessName: string;
  interests: string[];
  referredBy: string;
  status: "New" | "Meeting Scheduled" | "Meeting Done" | "Followup Needed" | "Joined" | "Lost";
  tags: string[];
  createdAt: string;
  updatedAt: string;
  assignedTo: string;
}

export interface Meeting {
  id: string;
  visitorId: string;
  meetingDate: string;
  notes: string;
  budgetProposed: string;
  sentiment: "Positive" | "Neutral" | "Negative";
  keyRequirements: string[];
  employeeName: string;
}

export interface Reminder {
  id: string;
  visitorId: string;
  dueDate: string;
  remindText: string;
  completed: boolean;
  completedAt: string | null;
  reminderType: "Call" | "WhatsApp" | "Email";
}

export type FollowupLanguage = "Gujarati" | "Hinglish" | "English";
