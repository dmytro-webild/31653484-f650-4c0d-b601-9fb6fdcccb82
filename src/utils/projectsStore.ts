export type ProjectStatus = "Planning" | "In Progress" | "Client Review" | "Completed" | "On Hold";

export interface ProjectNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Project {
  id: string;
  projectNumber: string;
  name: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  estimateId?: string;
  services: string[];
  value: number;
  startDate: string;
  deadline: string;
  progress: number; // 0 to 100
  status: ProjectStatus;
  notes: ProjectNote[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "trumble_projects_v1";

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "proj_101",
    projectNumber: "PRJ-2026-001",
    name: "Lumina Telehealth Patient Portal",
    clientId: "cli_101",
    clientName: "David Chen",
    clientCompany: "Lumina Health",
    estimateId: "est_101",
    services: ["Web Design", "App Development"],
    value: 14500,
    startDate: "2026-02-15",
    deadline: "2026-04-15",
    progress: 65,
    status: "In Progress",
    notes: [
      {
        id: "pnote_1",
        text: "Sprint 2 completed. User authentication and appointment booking UI reviewed by client.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
  {
    id: "proj_102",
    projectNumber: "PRJ-2026-002",
    name: "Apex Fintech Mobile Dashboard",
    clientId: "cli_102",
    clientName: "Alex Rivera",
    clientCompany: "Apex Ventures",
    services: ["App Development"],
    value: 22500,
    startDate: "2026-01-10",
    deadline: "2026-03-25",
    progress: 90,
    status: "Client Review",
    notes: [
      {
        id: "pnote_2",
        text: "Testflight build 1.4 deployed for client QA testing.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: "proj_103",
    projectNumber: "PRJ-2026-003",
    name: "Velocity 3D Vehicle Customizer",
    clientId: "cli_103",
    clientName: "Marcus Thorne",
    clientCompany: "Velocity Auto Group",
    estimateId: "est_103",
    services: ["3D Experience", "Media Production"],
    value: 28000,
    startDate: "2026-03-01",
    deadline: "2026-05-30",
    progress: 20,
    status: "Planning",
    notes: [
      {
        id: "pnote_3",
        text: "3D Asset textures and CAD models imported into Three.js environment.",
        author: "Nicholas Trumble",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
  },
];

export function getProjects(): Project[] {
  if (typeof window === "undefined") return DEFAULT_PROJECTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROJECTS));
      return DEFAULT_PROJECTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PROJECTS;
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export function saveProjects(projects: Project[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error("Failed to save projects to localStorage", err);
  }
}

export function addProject(data: {
  name: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  estimateId?: string;
  services?: string[];
  value: number;
  startDate?: string;
  deadline?: string;
  status?: ProjectStatus;
  progress?: number;
  notes?: string;
}): Project {
  const projects = getProjects();
  const now = new Date().toISOString();
  const seq = projects.length + 1;
  const projNum = `PRJ-2026-${seq.toString().padStart(3, "0")}`;

  const defaultStart = new Date().toISOString().slice(0, 10);
  const defaultDeadline = new Date(Date.now() + 1000 * 60 * 60 * 24 * 45).toISOString().slice(0, 10);

  const newProj: Project = {
    id: `proj_${Date.now().toString(36)}`,
    projectNumber: projNum,
    name: data.name,
    clientId: data.clientId,
    clientName: data.clientName,
    clientCompany: data.clientCompany,
    estimateId: data.estimateId,
    services: data.services && data.services.length ? data.services : ["Web Design"],
    value: Number(data.value) || 0,
    startDate: data.startDate || defaultStart,
    deadline: data.deadline || defaultDeadline,
    progress: data.progress !== undefined ? data.progress : 10,
    status: data.status || "Planning",
    notes: data.notes
      ? [
          {
            id: `pnote_${Date.now()}`,
            text: data.notes,
            author: "Nicholas Trumble",
            createdAt: now,
          },
        ]
      : [],
    createdAt: now,
    updatedAt: now,
  };

  saveProjects([newProj, ...projects]);
  return newProj;
}

export function convertEstimateToProject(estimate: {
  id: string;
  estimateNumber: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  items: Array<{ service: string }>;
  total: number;
  scopeOfWork?: string;
}): Project {
  const projects = getProjects();
  const existing = projects.find((p) => p.estimateId === estimate.id);
  if (existing) return existing;

  const now = new Date().toISOString();
  const seq = projects.length + 1;
  const projNum = `PRJ-2026-${seq.toString().padStart(3, "0")}`;

  const services = Array.from(new Set(estimate.items.map((i) => i.service || "Web Design")));
  const defaultDeadline = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString().slice(0, 10);

  const newProj: Project = {
    id: `proj_${Date.now().toString(36)}`,
    projectNumber: projNum,
    name: `${estimate.clientCompany} - ${services.join(" & ")}`,
    clientId: estimate.clientId,
    clientName: estimate.clientName,
    clientCompany: estimate.clientCompany,
    estimateId: estimate.id,
    services,
    value: estimate.total,
    startDate: now.slice(0, 10),
    deadline: defaultDeadline,
    progress: 10,
    status: "Planning",
    notes: [
      {
        id: `pnote_${Date.now()}`,
        text: `Project converted from accepted estimate ${estimate.estimateNumber}. Scope: ${
          estimate.scopeOfWork || "As defined in estimate"
        }`,
        author: "Estimate Conversion System",
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  saveProjects([newProj, ...projects]);
  return newProj;
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const projects = getProjects();
  let updatedProj: Project | null = null;
  const updatedList = projects.map((p) => {
    if (p.id !== id) return p;
    updatedProj = {
      ...p,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return updatedProj;
  });
  if (updatedProj) saveProjects(updatedList);
  return updatedProj;
}

export function addProjectNote(id: string, text: string, author = "Nicholas Trumble"): Project | null {
  const projects = getProjects();
  let updatedProj: Project | null = null;
  const updatedList = projects.map((p) => {
    if (p.id !== id) return p;
    const now = new Date().toISOString();
    const newNote: ProjectNote = {
      id: `pnote_${Date.now()}`,
      text,
      author,
      createdAt: now,
    };
    updatedProj = {
      ...p,
      notes: [newNote, ...p.notes],
      updatedAt: now,
    };
    return updatedProj;
  });
  if (updatedProj) saveProjects(updatedList);
  return updatedProj;
}

export function deleteProject(id: string): void {
  const projects = getProjects();
  saveProjects(projects.filter((p) => p.id !== id));
}
