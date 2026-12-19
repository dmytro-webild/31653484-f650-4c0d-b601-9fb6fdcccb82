export type LeadStatus = "New" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
export type LeadService = "Web Design" | "App Development" | "Content Creation" | "Media Production" | "3D Experience";

export interface LeadNote {
  id: string;
  text: string;
  createdAt: string;
  author: string;
}

export interface LeadActivity {
  id: string;
  description: string;
  timestamp: string;
  type: "status_change" | "note_added" | "created" | "system";
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  service: LeadService | string;
  budget: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
  notes: LeadNote[];
  activities: LeadActivity[];
  tags?: string[];
}

const STORAGE_KEY = "trumble_leads_v2";

const DEFAULT_LEADS: Lead[] = [
  {
    id: "lead_101",
    name: "Sarah Jenkins",
    email: "",
    company: "TechCorp Solutions",
    phone: "",
    service: "Web Design",
    budget: "Custom Quote",
    message: "We need a complete redesign of our enterprise SaaS landing page and web application UI with interactive 3D particle elements.",
    status: "New",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    notes: [
      {
        id: "note_1",
        text: "Inquired through website contact form. High intent client looking to start Q2.",
        createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
        author: "System Auto-Capture",
      },
    ],
    activities: [
      {
        id: "act_1",
        description: "Lead captured via Web Estimate Funnel",
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        type: "created",
      },
    ],
    tags: ["High Priority", "SaaS", "3D Web"],
  },
  {
    id: "lead_102",
    name: "Alex Rivera",
    email: "",
    company: "Apex Ventures",
    phone: "",
    service: "App Development",
    budget: "Flexible",
    message: "Looking for a high-performance cross-platform mobile application for real-time portfolio management and analytics.",
    status: "Qualified",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    notes: [
      {
        id: "note_2",
        text: "Discovery call completed on Thursday. Budget approved by board. Sent technical requirements document.",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
        author: "Nicholas Trumble",
      },
    ],
    activities: [
      {
        id: "act_2",
        description: "Lead status changed from Contacted to Qualified",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
        type: "status_change",
      },
      {
        id: "act_2b",
        description: "Lead captured via Direct Inquiry",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        type: "created",
      },
    ],
    tags: ["Fintech", "Mobile App"],
  },
  {
    id: "lead_103",
    name: "Elena Vance",
    email: "",
    company: "Obsidian Fashion",
    phone: "",
    service: "Media Production",
    budget: "Custom Quote",
    message: "Seeking cinematic product promo video and motion design assets for our upcoming autumn fashion collection launch.",
    status: "Contacted",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    notes: [
      {
        id: "note_3",
        text: "Sent initial email reply with portfolio reel and pricing packages.",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
        author: "Nicholas Trumble",
      },
    ],
    activities: [
      {
        id: "act_3",
        description: "Initial outreach response sent to client email",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
        type: "status_change",
      },
    ],
    tags: ["Video Production", "Fashion"],
  },
  {
    id: "lead_104",
    name: "Marcus Thorne",
    email: "",
    company: "Velocity Auto Group",
    phone: "",
    service: "3D Experience",
    budget: "Custom Quote",
    message: "We want an immersive WebGL 3D interactive vehicle customizer for our luxury showroom website.",
    status: "Proposal Sent",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    notes: [
      {
        id: "note_4",
        text: "Proposal PDF version 1.2 sent containing full 3D pipeline timeline and milestone delivery schedule.",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        author: "Nicholas Trumble",
      },
    ],
    activities: [
      {
        id: "act_4",
        description: "Proposal sent for client review",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        type: "status_change",
      },
    ],
    tags: ["3D Interactive", "Automotive", "High Value"],
  },
  {
    id: "lead_105",
    name: "David Chen",
    email: "",
    company: "Lumina Health",
    phone: "",
    service: "Web Design",
    budget: "Flexible",
    message: "Need a modern, accessible web portal for patient onboarding and telehealth appointment scheduling.",
    status: "Won",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(), // 5 days ago
    notes: [
      {
        id: "note_5",
        text: "Contract signed! Deposit invoice sent and initial kickoff scheduled for Monday.",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        author: "Nicholas Trumble",
      },
    ],
    activities: [
      {
        id: "act_5",
        description: "Deal closed! Status set to Won",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        type: "status_change",
      },
    ],
    tags: ["Healthcare", "Closed Deal"],
  },
];

export function getLeads(): Lead[] {
  if (typeof window === "undefined") return DEFAULT_LEADS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_LEADS));
      return DEFAULT_LEADS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_LEADS;
  } catch {
    return DEFAULT_LEADS;
  }
}

export function saveLeads(leads: Lead[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch (err) {
    console.error("Failed to save leads to localStorage", err);
  }
}

export function addLead(data: {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  service?: LeadService | string;
  budget?: string;
  message: string;
  status?: LeadStatus;
}): Lead {
  const leads = getLeads();
  const now = new Date().toISOString();
  const newLead: Lead = {
    id: `lead_${Date.now().toString(36)}`,
    name: data.name,
    email: data.email,
    company: data.company || "Independent Client",
    phone: data.phone || "",
    service: data.service || "Web Design",
    budget: data.budget || "TBD",
    message: data.message,
    status: data.status || "New",
    createdAt: now,
    notes: [
      {
        id: `note_${Date.now()}`,
        text: "New inquiry recorded.",
        createdAt: now,
        author: "System",
      },
    ],
    activities: [
      {
        id: `act_${Date.now()}`,
        description: "Lead created",
        timestamp: now,
        type: "created",
      },
    ],
    tags: ["Inquiry"],
  };

  const updated = [newLead, ...leads];
  saveLeads(updated);
  return newLead;
}

export function updateLeadStatus(id: string, newStatus: LeadStatus): Lead | null {
  const leads = getLeads();
  let updatedLead: Lead | null = null;

  const updatedLeads = leads.map((lead) => {
    if (lead.id !== id) return lead;
    const now = new Date().toISOString();
    const activity: LeadActivity = {
      id: `act_${Date.now()}`,
      description: `Status updated from "${lead.status}" to "${newStatus}"`,
      timestamp: now,
      type: "status_change",
    };
    updatedLead = {
      ...lead,
      status: newStatus,
      activities: [activity, ...(lead.activities || [])],
    };
    return updatedLead;
  });

  if (updatedLead) {
    saveLeads(updatedLeads);
  }
  return updatedLead;
}

export function addLeadNote(id: string, noteText: string, author = "Nicholas Trumble"): Lead | null {
  const leads = getLeads();
  let updatedLead: Lead | null = null;

  const updatedLeads = leads.map((lead) => {
    if (lead.id !== id) return lead;
    const now = new Date().toISOString();
    const newNote: LeadNote = {
      id: `note_${Date.now()}`,
      text: noteText,
      createdAt: now,
      author,
    };
    const activity: LeadActivity = {
      id: `act_${Date.now()}`,
      description: `Note added by ${author}`,
      timestamp: now,
      type: "note_added",
    };
    updatedLead = {
      ...lead,
      notes: [newNote, ...(lead.notes || [])],
      activities: [activity, ...(lead.activities || [])],
    };
    return updatedLead;
  });

  if (updatedLead) {
    saveLeads(updatedLeads);
  }
  return updatedLead;
}

export function deleteLead(id: string): void {
  const leads = getLeads();
  const filtered = leads.filter((l) => l.id !== id);
  saveLeads(filtered);
}

export function exportLeadsToCSV(leads: Lead[]): void {
  if (typeof window === "undefined" || !leads.length) return;
  const headers = ["ID", "Name", "Email", "Company", "Phone", "Service", "Budget", "Status", "Date Created", "Message"];
  const rows = leads.map((l) => [
    l.id,
    `"${(l.name || "").replace(/"/g, '""')}"`,
    `"${(l.email || "").replace(/"/g, '""')}"`,
    `"${(l.company || "").replace(/"/g, '""')}"`,
    `"${(l.phone || "").replace(/"/g, '""')}"`,
    `"${(l.service || "").replace(/"/g, '""')}"`,
    `"${(l.budget || "").replace(/"/g, '""')}"`,
    `"${(l.status || "").replace(/"/g, '""')}"`,
    `"${new Date(l.createdAt).toLocaleDateString()}"`,
    `"${(l.message || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `trumble_leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
