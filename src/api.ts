import { Visitor, Meeting, Reminder, FollowupLanguage } from "./types";

export async function fetchVisitors(): Promise<Visitor[]> {
  try {
    const res = await fetch("/api/visitors");
    if (!res.ok) throw new Error("Failed to fetch visitors");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function createVisitor(visitor: Partial<Visitor>): Promise<Visitor> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(visitor),
  });
  if (!res.ok) throw new Error("Failed to create visitor");
  return await res.json();
}

export async function updateVisitor(id: string, updates: Partial<Visitor>): Promise<Visitor> {
  const res = await fetch(`/api/visitors/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update visitor");
  return await res.json();
}

export async function deleteVisitor(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/visitors/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.error(err);
    return false;
  }
}

export async function fetchMeetings(): Promise<Meeting[]> {
  try {
    const res = await fetch("/api/meetings");
    if (!res.ok) throw new Error("Failed to fetch meetings");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function createMeeting(meeting: Partial<Meeting>): Promise<Meeting> {
  const res = await fetch("/api/meetings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(meeting),
  });
  if (!res.ok) throw new Error("Failed to log meeting notes");
  return await res.json();
}

export async function fetchReminders(): Promise<Reminder[]> {
  try {
    const res = await fetch("/api/reminders");
    if (!res.ok) throw new Error("Failed to fetch reminders");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function createReminder(reminder: Partial<Reminder>): Promise<Reminder> {
  const res = await fetch("/api/reminders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reminder),
  });
  if (!res.ok) throw new Error("Failed to create reminder");
  return await res.json();
}

export async function updateReminder(id: string, updates: Partial<Reminder>): Promise<Reminder> {
  const res = await fetch(`/api/reminders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update reminder");
  return await res.json();
}

export async function deleteReminder(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.error(err);
    return false;
  }
}

export interface AIAnalysisResult {
  sentiment: "Positive" | "Neutral" | "Negative";
  suggestedTags: string[];
  suggestedReminder: string;
  keyRequirements: string[];
  isMock: boolean;
}

export async function aiAnalyzeMeeting(payload: {
  notes: string;
  visitorName: string;
  businessName: string;
  interests: string[];
}): Promise<AIAnalysisResult> {
  const res = await fetch("/api/ai/analyze-meeting", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("AI analysis endpoint failed");
  return await res.json();
}

export async function aiDraftFollowup(payload: {
  notes: string;
  visitorName: string;
  businessName: string;
  language: FollowupLanguage;
  currentStatus: string;
}): Promise<{ draft: string; isMock: boolean }> {
  const res = await fetch("/api/ai/draft-followup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("AI follow-up drafting endpoint failed");
  return await res.json();
}
