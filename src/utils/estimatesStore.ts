export type EstimateStatus = "Draft" | "Sent" | "Accepted" | "Declined" | "Expired";

export interface EstimateItem {
  id: string;
  description: string;
  service: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Estimate {
  id: string;
  estimateNumber: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  items: EstimateItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  notes: string;
  scopeOfWork: string;
  expirationDate: string;
  status: EstimateStatus;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "trumble_estimates_v1";

const DEFAULT_ESTIMATES: Estimate[] = [
  {
    id: "est_101",
    estimateNumber: "EST-2026-001",
    clientId: "cli_101",
    clientName: "David Chen",
    clientCompany: "Lumina Health",
    clientEmail: "",
    items: [
      {
        id: "item_1",
        service: "Web Design",
        description: "Patient Onboarding Portal UX/UI & Responsive Frontend",
        quantity: 1,
        unitPrice: 8500,
        total: 8500,
      },
      {
        id: "item_2",
        service: "App Development",
        description: "HIPAA-Compliant Telehealth Video Integration Module",
        quantity: 1,
        unitPrice: 6000,
        total: 6000,
      },
    ],
    subtotal: 14500,
    taxRate: 0,
    taxAmount: 0,
    discountAmount: 0,
    total: 14500,
    notes: "50% deposit required upon kickoff. Net-15 terms for remaining balance.",
    scopeOfWork: "Complete frontend portal design, patient scheduling workflow, WebRTC video calling integration, and accessibility compliance.",
    expirationDate: "2026-03-30",
    status: "Accepted",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    id: "est_102",
    estimateNumber: "EST-2026-002",
    clientId: "cli_102",
    clientName: "Sarah Jenkins",
    clientCompany: "TechCorp Solutions",
    clientEmail: "",
    items: [
      {
        id: "item_3",
        service: "3D Experience",
        description: "Interactive WebGL Particle Hero Stage & Product Canvas",
        quantity: 1,
        unitPrice: 11200,
        total: 11200,
      },
      {
        id: "item_4",
        service: "Web Design",
        description: "Enterprise SaaS Landing Page Architecture & Dark Mode UI",
        quantity: 1,
        unitPrice: 7000,
        total: 7000,
      },
    ],
    subtotal: 18200,
    taxRate: 0,
    taxAmount: 0,
    discountAmount: 0,
    total: 18200,
    notes: "Valid for 30 days from issue date. Custom 3D particle shaders included.",
    scopeOfWork: "3D particle stage development, web performance optimization under 50ms TBT, responsive dark mode layouts.",
    expirationDate: "2026-04-10",
    status: "Sent",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: "est_103",
    estimateNumber: "EST-2026-003",
    clientId: "cli_103",
    clientName: "Marcus Thorne",
    clientCompany: "Velocity Auto Group",
    clientEmail: "m ",
    items: [
      {
        id: "item_5",
        service: "3D Experience",
        description: "Showroom WebGL Vehicle Customizer Engine",
        quantity: 1,
        unitPrice: 20000,
        total: 20000,
      },
      {
        id: "item_6",
        service: "Media Production",
        description: "Cinematic Commercial Video Spot & Lighting Assets",
        quantity: 1,
        unitPrice: 8000,
        total: 8000,
      },
    ],
    subtotal: 28000,
    taxRate: 0,
    taxAmount: 0,
    discountAmount: 0,
    total: 28000,
    notes: "Includes 4K video renders and Three.js glTF model optimization.",
    scopeOfWork: "Real-time 3D car paint swap, wheel customizer, and 30-second 4K video teaser.",
    expirationDate: "2026-04-15",
    status: "Draft",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];

export function getEstimates(): Estimate[] {
  if (typeof window === "undefined") return DEFAULT_ESTIMATES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ESTIMATES));
      return DEFAULT_ESTIMATES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ESTIMATES;
  } catch {
    return DEFAULT_ESTIMATES;
  }
}

export function saveEstimates(estimates: Estimate[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estimates));
  } catch (err) {
    console.error("Failed to save estimates to localStorage", err);
  }
}

export function calculateEstimateTotals(items: EstimateItem[], taxRate = 0, discountAmount = 0) {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice || 0), 0);
  const taxAmount = (subtotal * (taxRate || 0)) / 100;
  const total = Math.max(0, subtotal + taxAmount - (discountAmount || 0));
  return { subtotal, taxAmount, total };
}

export function addEstimate(data: {
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  items: Array<{ service: string; description: string; quantity: number; unitPrice: number }>;
  notes?: string;
  scopeOfWork?: string;
  expirationDate?: string;
  taxRate?: number;
  discountAmount?: number;
  status?: EstimateStatus;
}): Estimate {
  const estimates = getEstimates();
  const now = new Date().toISOString();
  const seq = estimates.length + 1;
  const estNum = `EST-2026-${seq.toString().padStart(3, "0")}`;

  const preparedItems: EstimateItem[] = data.items.map((it, idx) => ({
    id: `item_${Date.now()}_${idx}`,
    service: it.service || "Web Design",
    description: it.description,
    quantity: Number(it.quantity) || 1,
    unitPrice: Number(it.unitPrice) || 0,
    total: (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0),
  }));

  const totals = calculateEstimateTotals(preparedItems, data.taxRate || 0, data.discountAmount || 0);

  const defaultExp = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10);

  const newEst: Estimate = {
    id: `est_${Date.now().toString(36)}`,
    estimateNumber: estNum,
    clientId: data.clientId,
    clientName: data.clientName,
    clientCompany: data.clientCompany,
    clientEmail: data.clientEmail,
    items: preparedItems,
    subtotal: totals.subtotal,
    taxRate: data.taxRate || 0,
    taxAmount: totals.taxAmount,
    discountAmount: data.discountAmount || 0,
    total: totals.total,
    notes: data.notes || "Standard payment terms apply.",
    scopeOfWork: data.scopeOfWork || "Detailed project scope as agreed upon.",
    expirationDate: data.expirationDate || defaultExp,
    status: data.status || "Draft",
    createdAt: now,
    updatedAt: now,
  };

  saveEstimates([newEst, ...estimates]);
  return newEst;
}

export function updateEstimate(id: string, updates: Partial<Estimate>): Estimate | null {
  const estimates = getEstimates();
  let updatedEst: Estimate | null = null;

  const updatedList = estimates.map((est) => {
    if (est.id !== id) return est;
    const items = updates.items || est.items;
    const taxRate = updates.taxRate !== undefined ? updates.taxRate : est.taxRate;
    const discountAmount = updates.discountAmount !== undefined ? updates.discountAmount : est.discountAmount;
    const totals = calculateEstimateTotals(items, taxRate, discountAmount);

    updatedEst = {
      ...est,
      ...updates,
      items,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      total: totals.total,
      updatedAt: new Date().toISOString(),
    };
    return updatedEst;
  });

  if (updatedEst) saveEstimates(updatedList);
  return updatedEst;
}

export function updateEstimateStatus(id: string, status: EstimateStatus): Estimate | null {
  return updateEstimate(id, { status });
}

export function deleteEstimate(id: string): void {
  const estimates = getEstimates();
  saveEstimates(estimates.filter((e) => e.id !== id));
}
