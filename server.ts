import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "src", "database.json");

// Ensure database file exists
function initDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      visitors: [
        {
          id: "vis_1",
          name: "Rajesh Bhai Patel",
          phone: "9876543210",
          email: "rajesh.patel@example.com",
          businessName: "Patel Agro Industries",
          interests: ["Google Ads", "SEO"],
          referredBy: "Henil Patel (Employee)",
          status: "Meeting Scheduled",
          tags: ["High Budget", "Agriculture"],
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          assignedTo: "Henil Patel"
        },
        {
          id: "vis_2",
          name: "Pooja Shah",
          phone: "8765432109",
          email: "pooja.shah@example.com",
          businessName: "Pooja's Boutique",
          interests: ["SMM", "Branding"],
          referredBy: "Instagram Ad",
          status: "Followup Needed",
          tags: ["Regular Client", "Fashion"],
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          assignedTo: "Tirth Savaj"
        },
        {
          id: "vis_3",
          name: "Amit Mehta",
          phone: "7654321098",
          email: "amit.mehta@example.com",
          businessName: "Mehta Sweet Mart",
          interests: ["SMM", "Web Design", "Google Ads"],
          referredBy: "Google Search",
          status: "Joined",
          tags: ["Local Business", "Food"],
          createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          assignedTo: "Henil Patel"
        }
      ],
      meetings: [
        {
          id: "meet_1",
          visitorId: "vis_2",
          meetingDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          notes: "Pooja wants a full Instagram branding package with 15 posts and 5 reels per month. She also needs a fresh logo and brand book. Budget is around 18,000 to 20,000 INR per month.",
          budgetProposed: "₹18,000 / month",
          sentiment: "Positive",
          keyRequirements: ["Instagram SMM", "Logo Design", "Reel Production"],
          employeeName: "Tirth Savaj"
        },
        {
          id: "meet_2",
          visitorId: "vis_3",
          meetingDate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          notes: "Had a great discussion with Amitbhai about sweet mart delivery website. They need WhatsApp order integration, beautiful product photoshoot list, and local Google Ads in a 5km radius.",
          budgetProposed: "₹35,000 (One-time) + ₹8,000/mo",
          sentiment: "Positive",
          keyRequirements: ["E-commerce website", "Google Local Ads", "Photoshoot"],
          employeeName: "Henil Patel"
        }
      ],
      reminders: [
        {
          id: "rem_1",
          visitorId: "vis_1",
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          remindText: "Call Rajesh Bhai to confirm Google Ads budget breakdown.",
          completed: false,
          completedAt: null,
          reminderType: "Call"
        },
        {
          id: "rem_2",
          visitorId: "vis_2",
          dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          remindText: "Send tailored SMM Proposal and sample reel layouts to Pooja Shah.",
          completed: false,
          completedAt: null,
          reminderType: "WhatsApp"
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
  }
}

initDb();

// Helper to read and write database
function readDb() {
  try {
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading db.json", error);
    return { visitors: [], meetings: [], reminders: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing db.json", error);
  }
}

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Express middlewares
app.use(express.json());

// API Routes

// Retrieve all visitors
app.get("/api/visitors", (req, res) => {
  const db = readDb();
  res.json(db.visitors);
});

// Create a new visitor entry (usually filled by employee/reception/sales team)
app.post("/api/visitors", (req, res) => {
  const db = readDb();
  const { name, phone, email, businessName, interests, referredBy, assignedTo, status, tags } = req.body;
  
  if (!name || !phone) {
    return res.status(400).json({ error: "Name and Phone are required." });
  }

  const newVis = {
    id: "vis_" + Date.now(),
    name,
    phone,
    email: email || "",
    businessName: businessName || "",
    interests: interests || [],
    referredBy: referredBy || "Direct Walk-in",
    status: status || "New",
    tags: tags || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignedTo: assignedTo || "Admin"
  };

  db.visitors.unshift(newVis);
  writeDb(db);
  res.status(201).json(newVis);
});

// Update an existing visitor (tags, status, or any other properties)
app.patch("/api/visitors/:id", (req, res) => {
  const db = readDb();
  const targetId = req.params.id;
  const index = db.visitors.findIndex((v: any) => v.id === targetId);

  if (index === -1) {
    return res.status(404).json({ error: "Visitor not found" });
  }

  const updatedVisitor = {
    ...db.visitors[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  db.visitors[index] = updatedVisitor;
  writeDb(db);
  res.json(updatedVisitor);
});

// Retrieve meetings
app.get("/api/meetings", (req, res) => {
  const db = readDb();
  res.json(db.meetings);
});

// Add a meeting note
app.post("/api/meetings", (req, res) => {
  const db = readDb();
  const { visitorId, notes, budgetProposed, sentiment, keyRequirements, employeeName, meetingDate } = req.body;

  if (!visitorId || !notes) {
    return res.status(400).json({ error: "visitorId and notes are required." });
  }

  const newMeet = {
    id: "meet_" + Date.now(),
    visitorId,
    meetingDate: meetingDate || new Date().toISOString(),
    notes,
    budgetProposed: budgetProposed || "",
    sentiment: sentiment || "Neutral",
    keyRequirements: keyRequirements || [],
    employeeName: employeeName || "Admin"
  };

  db.meetings.unshift(newMeet);

  // Automatically transition visitor's status to "Followup Needed" if they are updated
  const visitorIndex = db.visitors.findIndex((v: any) => v.id === visitorId);
  if (visitorIndex !== -1) {
    db.visitors[visitorIndex].status = "Followup Needed";
    db.visitors[visitorIndex].updatedAt = new Date().toISOString();
  }

  writeDb(db);
  res.status(201).json(newMeet);
});

// Get reminders
app.get("/api/reminders", (req, res) => {
  const db = readDb();
  res.json(db.reminders);
});

// Add reminder
app.post("/api/reminders", (req, res) => {
  const db = readDb();
  const { visitorId, dueDate, remindText, reminderType } = req.body;

  if (!visitorId || !dueDate || !remindText) {
    return res.status(400).json({ error: "visitorId, dueDate, and remindText are required." });
  }

  const newRem = {
    id: "rem_" + Date.now(),
    visitorId,
    dueDate,
    remindText,
    completed: false,
    completedAt: null,
    reminderType: reminderType || "Call"
  };

  db.reminders.unshift(newRem);
  writeDb(db);
  res.status(201).json(newRem);
});

// Update/complete reminder
app.patch("/api/reminders/:id", (req, res) => {
  const db = readDb();
  const targetId = req.params.id;
  const index = db.reminders.findIndex((r: any) => r.id === targetId);

  if (index === -1) {
    return res.status(404).json({ error: "Reminder not found" });
  }

  db.reminders[index] = {
    ...db.reminders[index],
    ...req.body,
    completedAt: req.body.completed ? new Date().toISOString() : null
  };

  writeDb(db);
  res.json(db.reminders[index]);
});

// Delete reminder
app.delete("/api/reminders/:id", (req, res) => {
  const db = readDb();
  const targetId = req.params.id;
  const filtered = db.reminders.filter((r: any) => r.id !== targetId);
  db.reminders = filtered;
  writeDb(db);
  res.json({ success: true });
});

// Delete visitor and their associated meetings/reminders (for CRM management cleanliness)
app.delete("/api/visitors/:id", (req, res) => {
  const db = readDb();
  const targetId = req.params.id;
  
  db.visitors = db.visitors.filter((v: any) => v.id !== targetId);
  db.meetings = db.meetings.filter((m: any) => m.visitorId !== targetId);
  db.reminders = db.reminders.filter((r: any) => r.visitorId !== targetId);
  
  writeDb(db);
  res.json({ success: true });
});

// 🧠 AI Endpoint: Generate Smart Tags & Reminders from Meeting Notes using Gemini
app.post("/api/ai/analyze-meeting", async (req, res) => {
  const { notes, visitorName, businessName, interests } = req.body;

  if (!notes) {
    return res.status(400).json({ error: "Meeting notes are required for AI analysis." });
  }

  if (!ai) {
    // If Gemini key is missing, provide simulated but highly detailed realistic marketing response
    // to keep user experience perfect.
    console.warn("GEMINI_API_KEY not defined. Simulating smart analysis response...");
    const simulatedSentiment = notes.toLowerCase().includes("great") || notes.toLowerCase().includes("good") || notes.toLowerCase().includes("positive") || notes.toLowerCase().includes("interested") ? "Positive" : "Neutral";
    const simulatedTags = ["Marketing Int.", "Lead"];
    if (interests && interests.length > 0) {
      simulatedTags.push(...interests);
    }
    const simulatedRemText = `Follow up with ${visitorName || "client"} from ${businessName || "business"} regarding progress.`;
    return res.json({
      sentiment: simulatedSentiment,
      suggestedTags: simulatedTags,
      suggestedReminder: simulatedRemText,
      keyRequirements: interests || ["Digital Marketing Consult"],
      isMock: true
    });
  }

  try {
    const prompt = `
You are the AI Assistant for "The Growth Buddy", a premier Digital Marketing Agency.
You need to analyze the following meeting notes for a visitor and suggest tags, budget status, sentiment, and a follow-up action plan.

Visitor Name: ${visitorName || "N/A"}
Business Name: ${businessName || "N/A"}
Pre-selected Interests: ${JSON.stringify(interests || [])}

Meeting Notes:
"${notes}"

Analyze the notes and return a JSON object with:
1. "sentiment" (choose one: "Positive", "Neutral", "Negative") based on client interest.
2. "suggestedTags" (an array of short, impactful tags like "High Budget", "Urgent", "SMM", "E-commerce Website", "Local Ads", etc., up to 4 tags).
3. "suggestedReminder" (a single, direct, actionable follow-up task description; keep it brief, e.g. "Send SMM quotation with 15 proposed reels").
4. "keyRequirements" (an array of core services requested, e.g., ["SEO", "AdWords", "Website Dev"]).

Return strictly standard JSON matching this schema. No markdown formatting markers except pure JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, description: "Positive, Neutral, or Negative" },
            suggestedTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Short marketing/CRM tags"
            },
            suggestedReminder: {
              type: Type.STRING,
              description: "Actionable direct follow-up text"
            },
            keyRequirements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Core digital marketing service tags"
            }
          },
          required: ["sentiment", "suggestedTags", "suggestedReminder", "keyRequirements"]
        }
      }
    });

    const resultText = response.text || "{}";
    const resultJson = JSON.parse(resultText);
    res.json({ ...resultJson, isMock: false });
  } catch (error: any) {
    console.error("Gemini meeting analysis failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze notes" });
  }
});

// 🧠 AI Endpoint: Draft Custom Follow-up Message in requested language (English, Gujarati, or Hinglish)
app.post("/api/ai/draft-followup", async (req, res) => {
  const { notes, visitorName, businessName, language, currentStatus } = req.body;

  if (!visitorName) {
    return res.status(400).json({ error: "Visitor name is required to draft custom follow-up." });
  }

  const selectedLang = language || "Gujarati"; // Defaults to warm, professional Gujarati tone representing local brand

  if (!ai) {
    console.warn("GEMINI_API_KEY not defined. Simulating follow-up draft...");
    let simulatedDraft = "";
    if (selectedLang === "Gujarati") {
      simulatedDraft = `નમસ્તે ${visitorName} જી,\n\n"The Growth Buddy" તરફથી આપનો ખુબ ખુબ આભાર. આપના બિઝનેસ ${businessName || ""} ના ડિજિટલ માર્કેટિંગ પ્લાન અંગે મુલાકાત ખુબ સરસ રહી. આપના પ્લાનનું પ્રોપોઝલ જલ્દી જ મોકલી આપવામાં આવશે.\n\nઆપનો દિવસ શુભ રહે,\nટીમ The Growth Buddy`;
    } else if (selectedLang === "Hinglish") {
      simulatedDraft = `Hi ${visitorName} bhai,\n\nThanks for visiting "The Growth Buddy" today to discuss digital marketing plans for ${businessName || "your business"}.\n\nHum aapse jaldi hi customized proposal and SMM structure share karenge.\n\nBest regards,\nTeam The Growth Buddy`;
    } else {
      simulatedDraft = `Hello ${visitorName},\n\nThank you for visiting "The Growth Buddy" today. It was great discussing the digital marketing goals for ${businessName || "your brand"}. We will share the customized pitch shortly.\n\nBest regards,\nTeam The Growth Buddy`;
    }
    return res.json({ draft: simulatedDraft, isMock: true });
  }

  try {
    const prompt = `
You are the master Copywriter for "The Growth Buddy", a high-end Digital Marketing Agency based in Gujarat.
The user wants to send a warm, extremely polite, professional, and convincing follow-up message to a prospect who visited their office.

Prospective Client Name: ${visitorName}
Business Name: ${businessName || "N/A"}
Client's Status: ${currentStatus || "N/A"}
Brief Meeting Notes:
"${notes || "Discussed overall marketing solutions."}"

Prepare an elegant pitch-style follow-up message in the following format: Language: "${selectedLang}" (it must write in this specific script/vibe: Gujarati, Hinglish, or English).

Guidelines for the chosen language:
- Gujarati script: Use pure, warm, respectful Gujarati (using words like 'માનનીય', 'આપનો ખુબ આભાર', 'શુભકામનાઓ'). Write in Gujarati script!
- Hinglish/Gujlish: Write in Gujarati/Hindi using Latin/English characters (e.g., "Namaste, Aaapka bohot bohot dhanyawad The Growth Buddy ki office visit karne ke liye. Aapke business ka SMM profile bohot badhiya grow ho sakta hai").
- English: Professional, results-driven, and proactive agency communications style.

The message should thank them, summarize what was discussed (mentioning their business), highlight how "The Growth Buddy" is excited to help them grow, and outline the immediate next step. Keep the tone friendly, humble, and persuasive. Do not overflow the text; keep it around 3-4 paragraphs (perfect for a WhatsApp message or brief Email).

Return ONLY the message text. No brackets, no JSON, no introduction like "Sure, here's..." — write the literal copy so it can be copied directly in one click!
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    res.json({ draft: response.text || "", isMock: false });
  } catch (error: any) {
    console.error("Gemini follow-up generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate follow-up" });
  }
});


// Serve Vite or static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
