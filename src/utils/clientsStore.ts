export interface ClientNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Client {
  id: string;
  leadId?: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  status: "Active" | "Inactive" | "VIP";
  contactDates: {
    created: string;
    lastContacted: string;
  };
  notes: ClientNote[];
  createdAt: string;
}

const STORAGE_KEY = "trumble_clients_v1";

const DEFAULT_CLIENTS: Client[] = [
  {
    id: "cli_101",
    leadId: "lead_105",
    name: "David Chen",
    company: "Lumina Health",
    email: "",
    phone: "",
    services: ["Web Design", "App Development"],
    status: "Active",
    contactDates: {
      created: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
      lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
    notes: [
      {
        id: "cnote_1",
        text: "Converted from qualified lead. Contract signed for Patient Telehealth Web Portal.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      },
      {
        id: "cnote_2",
        text: "Initial kickoff meeting went exceptionally well. Design wireframes approved.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
  },
  {
    id: "cli_102",
    leadId: "lead_101",
    name: "Sarah Jenkins",
    company: "TechCorp Solutions",
    email: "",
    phone: "",
    services: ["Web Design", "3D Experience"],
    status: "VIP",
    contactDates: {
      created: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    },
    notes: [
      {
        id: "cnote_3",
        text: "Requested custom 3D web application estimate. High budget tech enterprise account.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    id: "cli_103",
    leadId: "lead_104",
    name: "Marcus Thorne",
    company: "Velocity Auto Group",
    email: "m ",
    phone: "",
    services: ["3D Experience", "Media Production"],
    status: "Active",
    contactDates: {
      created: new Date(Date.now() - 1000 * 60 * 60 * 24 * 21).toISOString(),
      lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    },
    notes: [
      {
        id: "cnote_4",
        text: "Web site vehicle 3D customizer interactive preview submitted for review.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 21).toISOString(),
  },
];

export function getClients(): Client[] {
  if (typeof window === "undefined") return DEFAULT_CLIENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CLIENTS));
      return DEFAULT_CLIENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_CLIENTS;
  } catch {
    return DEFAULT_CLIENTS;
  }
}

export function saveClients(clients: Client[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  } catch (err) {
    console.error("Failed to save clients to localStorage", err);
  }
}

export function addClient(data: {
  name: string;
  company: string;
  email: string;
  phone?: string;
  services?: string[];
  status?: "Active" | "Inactive" | "VIP";
  notes?: string;
  leadId?: string;
}): Client {
  const clients = getClients();
  const now = new Date().toISOString();
  const newClient: Client = {
    id: `cli_${Date.now().toString(36)}`,
    leadId: data.leadId,
    name: data.name,
    company: data.company || "Private Client",
    email: data.email,
    phone: data.phone || "Unlisted",
    services: data.services && data.services.length ? data.services : ["Web Design"],
    status: data.status || "Active",
    contactDates: {
      created: now,
      lastContacted: now,
    },
    notes: data.notes
      ? [
          {
            id: `cnote_${Date.now()}`,
            text: data.notes,
            author: "Nicholas Trumble",
            createdAt: now,
          },
        ]
      : [],
    createdAt: now,
  };

  const updated = [newClient, ...clients];
  saveClients(updated);
  return newClient;
}

export function convertLeadToClient(leadData: {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  service: string;
  notes?: Array<{ text: string }>;
}): Client {
  const clients = getClients();
  const existing = clients.find((c) => c.leadId === leadData.id || c.email.toLowerCase() === leadData.email.toLowerCase());
  if (existing) return existing;

  const now = new Date().toISOString();
  const newClient: Client = {
    id: `cli_${Date.now().toString(36)}`,
    leadId: leadData.id,
    name: leadData.name,
    company: leadData.company || "Client Account",
    email: leadData.email,
    phone: leadData.phone || "",
    services: [leadData.service],
    status: "Active",
    contactDates: {
      created: now,
      lastContacted: now,
    },
    notes: [
      {
        id: `cnote_${Date.now()}`,
        text: `Converted from lead #${leadData.id}. Primary requested service: ${leadData.service}.`,
        author: "System Conversion",
        createdAt: now,
      },
    ],
    createdAt: now,
  };

  saveClients([newClient, ...clients]);
  return newClient;
}

export function updateClient(id: string, updates: Partial<Client>): Client | null {
  const clients = getClients();
  let updatedClient: Client | null = null;
  const updatedList = clients.map((c) => {
    if (c.id !== id) return c;
    updatedClient = {
      ...c,
      ...updates,
      contactDates: {
        ...c.contactDates,
        lastContacted: new Date().toISOString(),
      },
    };
    return updatedClient;
  });
  if (updatedClient) saveClients(updatedList);
  return updatedClient;
}

export function addClientNote(clientId: string, noteText: string, author = "Nicholas Trumble"): Client | null {
  const clients = getClients();
  let updatedClient: Client | null = null;
  const updatedList = clients.map((c) => {
    if (c.id !== clientId) return c;
    const now = new Date().toISOString();
    const newNote: ClientNote = {
      id: `cnote_${Date.now()}`,
      text: noteText,
      author,
      createdAt: now,
    };
    updatedClient = {
      ...c,
      notes: [newNote, ...c.notes],
      contactDates: {
        ...c.contactDates,
        lastContacted: now,
      },
    };
    return updatedClient;
  });
  if (updatedClient) saveClients(updatedList);
  return updatedClient;
}

export function deleteClient(id: string): void {
  const clients = getClients();
  saveClients(clients.filter((c) => c.id !== id));
}
