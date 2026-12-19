import { useState, useEffect, useMemo, type FormEvent } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  FolderKanban,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Download,
  Search,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  UserCheck,
  KeyRound,
  Bell,
  X,
  Trash2,
  Edit3,
  Printer,
  AlertTriangle,
  DollarSign,
  FilePlus,
  Phone,
  UserPlus,
  Play,
} from "lucide-react";
import {
  getAuthSession,
  loginAdmin,
  verifyMFA,
  logoutAdmin,
  getAdminSettings,
  saveAdminSettings,
  updatePassword,
  resetAdminPasswordRequest,
  type AuthSession,
  type AdminSettings,
} from "@/utils/authStore";
import {
  getLeads,
  addLead,
  updateLeadStatus,
  addLeadNote,
  deleteLead,
  exportLeadsToCSV,
  type Lead,
  type LeadStatus,
  type LeadService,
} from "@/utils/leadsStore";
import {
  getClients,
  addClient,
  convertLeadToClient,
  addClientNote,
  deleteClient,
  type Client,
} from "@/utils/clientsStore";
import {
  getEstimates,
  addEstimate,
  updateEstimate,
  updateEstimateStatus,
  deleteEstimate,
  type Estimate,
  type EstimateStatus,
} from "@/utils/estimatesStore";
import {
  getProjects,
  addProject,
  convertEstimateToProject,
  updateProject,
  addProjectNote,
  deleteProject,
  type Project,
  type ProjectStatus,
} from "@/utils/projectsStore";
import {
  generateDashboardNotifications,
  dismissNotification,
  type DashboardNotification,
} from "@/utils/notificationsStore";

type TabType = "overview" | "leads" | "clients" | "estimates" | "projects" | "analytics" | "settings";
type DateFilterType = "all" | "month" | "quarter" | "year";

export default function AdminPage() {
  const [session, setSession] = useState<AuthSession>(getAuthSession());
  const [settings, setSettings] = useState<AdminSettings>(getAdminSettings());
  const [leads, setLeads] = useState<Lead[]>(getLeads());
  const [clients, setClients] = useState<Client[]>(getClients());
  const [estimates, setEstimates] = useState<Estimate[]>(getEstimates());
  const [projects, setProjects] = useState<Project[]>(getProjects());
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Notifications state
  const [notifications, setNotifications] = useState<DashboardNotification[]>(generateDashboardNotifications());
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Auth Form state
  const [emailInput, setEmailInput] = useState("nicholas@trumblemedia.com");
  const [passInput, setPassInput] = useState("Trumble2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("nicholas@trumblemedia.com");
  const [resetMessage, setResetMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // MFA Form state
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState("");

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [serviceFilter, setServiceFilter] = useState<string>("All");
  const [analyticsDateFilter, setAnalyticsDateFilter] = useState<DateFilterType>("all");

  // Selection & Drawer states
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Modals state
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false);
  const [addClientModalOpen, setAddClientModalOpen] = useState(false);
  const [estimateModalOpen, setEstimateModalOpen] = useState(false);
  const [editingEstimateId, setEditingEstimateId] = useState<string | null>(null);
  const [pdfPreviewEstimate, setPdfPreviewEstimate] = useState<Estimate | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Forms state: New Lead
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    service: "Web Design" as LeadService,
    budget: "Custom Quote",
    message: "",
    status: "New" as LeadStatus,
  });

  // Forms state: New / Edit Client
  const [clientForm, setClientForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    services: ["Web Design"],
    status: "Active" as "Active" | "Inactive" | "VIP",
    notes: "",
  });

  // Forms state: Estimate Builder (using lazy state initializer for purity)
  const [estimateForm, setEstimateForm] = useState(() => ({
    clientId: "",
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    expirationDate: new Date().toISOString().slice(0, 10),
    status: "Draft" as EstimateStatus,
    scopeOfWork: "",
    notes: "50% deposit required upon kickoff. Net-15 terms for balance.",
    taxRate: 0,
    discountAmount: 0,
    items: [
      { service: "Web Design", description: "Responsive Website Development & UI UX Design", quantity: 1, unitPrice: 5000 },
    ],
  }));

  // Forms state: Project Manager (using lazy state initializer for purity)
  const [projectForm, setProjectForm] = useState(() => ({
    name: "",
    clientId: "",
    clientName: "",
    clientCompany: "",
    estimateId: "",
    value: 10000,
    startDate: new Date().toISOString().slice(0, 10),
    deadline: new Date().toISOString().slice(0, 10),
    progress: 10,
    status: "Planning" as ProjectStatus,
    services: ["Web Design"],
  }));

  // Note Inputs
  const [leadNoteInput, setLeadNoteInput] = useState("");
  const [clientNoteInput, setClientNoteInput] = useState("");
  const [projectNoteInput, setProjectNoteInput] = useState("");

  // Settings Forms State
  const [passChange, setPassChange] = useState({ current: "", newPass: "", confirm: "" });
  const [settingsNotice, setSettingsNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sync data across all stores
  const refreshAllData = () => {
    setLeads(getLeads());
    setClients(getClients());
    setEstimates(getEstimates());
    setProjects(getProjects());
    setNotifications(generateDashboardNotifications());
    setSession(getAuthSession());
    setSettings(getAdminSettings());
  };

  useEffect(() => {
    refreshAllData();
    const interval = setInterval(refreshAllData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Handlers for Auth
  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    setTimeout(() => {
      const res = loginAdmin(emailInput, passInput);
      setAuthLoading(false);
      if (!res.success) {
        setAuthError(res.error || "Login failed");
        return;
      }
      setSession(getAuthSession());
    }, 400);
  };

  const handleVerifyMFA = (e: FormEvent) => {
    e.preventDefault();
    setMfaError("");
    const res = verifyMFA(mfaCode);
    if (!res.success) {
      setMfaError(res.error || "MFA Verification failed");
      return;
    }
    setSession(getAuthSession());
  };

  const handleResetPassword = (e: FormEvent) => {
    e.preventDefault();
    setResetMessage(null);
    const res = resetAdminPasswordRequest(resetEmail);
    if (res.success) {
      setResetMessage({ type: "success", text: res.message });
    } else {
      setResetMessage({ type: "error", text: res.message });
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setSession(getAuthSession());
    setActiveTab("overview");
  };

  // Lead Conversion & Actions
  const handleConvertLeadToClient = (lead: Lead) => {
    const newCli = convertLeadToClient({
      id: lead.id,
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      service: lead.service,
    });
    updateLeadStatus(lead.id, "Qualified");
    refreshAllData();
    setSelectedClientId(newCli.id);
    setActiveTab("clients");
  };

  const handleStatusChange = (id: string, newStatus: LeadStatus) => {
    updateLeadStatus(id, newStatus);
    refreshAllData();
  };

  const handleAddLeadNote = (id: string) => {
    if (!leadNoteInput.trim()) return;
    addLeadNote(id, leadNoteInput.trim(), settings.adminName);
    setLeadNoteInput("");
    refreshAllData();
  };

  const handleCreateLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.email) return;
    addLead(newLeadForm);
    setAddLeadModalOpen(false);
    setNewLeadForm({
      name: "",
      email: "",
      company: "",
      phone: "",
      service: "Web Design",
      budget: "Custom Quote",
      message: "",
      status: "New",
    });
    refreshAllData();
  };

  const handleDeleteLead = (id: string) => {
    if (window.confirm("Are you sure you want to delete this lead record?")) {
      deleteLead(id);
      if (selectedLeadId === id) setSelectedLeadId(null);
      refreshAllData();
    }
  };

  // Client Handlers
  const handleCreateClientSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientForm.name || !clientForm.email) return;
    addClient(clientForm);
    setAddClientModalOpen(false);
    setClientForm({
      name: "",
      company: "",
      email: "",
      phone: "",
      services: ["Web Design"],
      status: "Active",
      notes: "",
    });
    refreshAllData();
  };

  const handleAddClientNote = (clientId: string) => {
    if (!clientNoteInput.trim()) return;
    addClientNote(clientId, clientNoteInput.trim(), settings.adminName);
    setClientNoteInput("");
    refreshAllData();
  };

  const handleDeleteClient = (id: string) => {
    if (window.confirm("Are you sure you want to delete this client record?")) {
      deleteClient(id);
      if (selectedClientId === id) setSelectedClientId(null);
      refreshAllData();
    }
  };

  // Estimate Handlers
  const openNewEstimateModal = (clientId?: string) => {
    setEditingEstimateId(null);
    let targetClient = clients.find((c) => c.id === clientId);
    if (!targetClient && clients.length > 0) targetClient = clients[0];

    const expDate = new Date();
    expDate.setDate(expDate.getDate() + 30);

    setEstimateForm({
      clientId: targetClient?.id || "",
      clientName: targetClient?.name || "",
      clientCompany: targetClient?.company || "",
      clientEmail: targetClient?.email || "",
      expirationDate: expDate.toISOString().slice(0, 10),
      status: "Draft",
      scopeOfWork: "Turnkey digital design, interactive 3D WebGL experience, and scalable deployment.",
      notes: "50% deposit required upon kickoff. Remaining 50% due upon project completion.",
      taxRate: 0,
      discountAmount: 0,
      items: [
        { service: targetClient?.services[0] || "Web Design", description: "Design & Development Package", quantity: 1, unitPrice: 7500 },
      ],
    });
    setEstimateModalOpen(true);
  };

  const handleSaveEstimateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!estimateForm.clientName || !estimateForm.items.length) return;

    if (editingEstimateId) {
      updateEstimate(editingEstimateId, {
        clientId: estimateForm.clientId,
        clientName: estimateForm.clientName,
        clientCompany: estimateForm.clientCompany,
        clientEmail: estimateForm.clientEmail,
        expirationDate: estimateForm.expirationDate,
        status: estimateForm.status,
        scopeOfWork: estimateForm.scopeOfWork,
        notes: estimateForm.notes,
        taxRate: estimateForm.taxRate,
        discountAmount: estimateForm.discountAmount,
        items: estimateForm.items.map((it, idx) => ({
          id: `item_${idx}`,
          service: it.service,
          description: it.description,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          total: it.quantity * it.unitPrice,
        })),
      });
    } else {
      addEstimate(estimateForm);
    }

    setEstimateModalOpen(false);
    setEditingEstimateId(null);
    refreshAllData();
  };

  const handleEstimateStatusUpdate = (id: string, status: EstimateStatus) => {
    updateEstimateStatus(id, status);
    refreshAllData();
  };

  const handleConvertEstimateToProject = (est: Estimate) => {
    const proj = convertEstimateToProject(est);
    updateEstimateStatus(est.id, "Accepted");
    refreshAllData();
    setSelectedProjectId(proj.id);
    setActiveTab("projects");
  };

  const handleDeleteEstimate = (id: string) => {
    if (window.confirm("Are you sure you want to delete this estimate record?")) {
      deleteEstimate(id);
      refreshAllData();
    }
  };

  // Project Handlers
  const openNewProjectModal = (est?: Estimate) => {
    setEditingProjectId(null);
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 45);

    if (est) {
      setProjectForm({
        name: `${est.clientCompany} - ${est.items[0]?.service || "Project"}`,
        clientId: est.clientId,
        clientName: est.clientName,
        clientCompany: est.clientCompany,
        estimateId: est.id,
        value: est.total,
        startDate: new Date().toISOString().slice(0, 10),
        deadline: deadlineDate.toISOString().slice(0, 10),
        progress: 10,
        status: "Planning",
        services: Array.from(new Set(est.items.map((i) => i.service))),
      });
    } else {
      const firstCli = clients[0];
      setProjectForm({
        name: firstCli ? `${firstCli.company} Web Redesign` : "New Client Project",
        clientId: firstCli?.id || "",
        clientName: firstCli?.name || "",
        clientCompany: firstCli?.company || "",
        estimateId: "",
        value: 12000,
        startDate: new Date().toISOString().slice(0, 10),
        deadline: deadlineDate.toISOString().slice(0, 10),
        progress: 15,
        status: "In Progress",
        services: ["Web Design"],
      });
    }
    setProjectModalOpen(true);
  };

  const handleSaveProjectSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!projectForm.name || !projectForm.clientName) return;

    if (editingProjectId) {
      updateProject(editingProjectId, projectForm);
    } else {
      addProject(projectForm);
    }
    setProjectModalOpen(false);
    setEditingProjectId(null);
    refreshAllData();
  };

  const handleAddProjectNote = (projId: string) => {
    if (!projectNoteInput.trim()) return;
    addProjectNote(projId, projectNoteInput.trim(), settings.adminName);
    setProjectNoteInput("");
    refreshAllData();
  };

  const handleDeleteProject = (id: string) => {
    if (window.confirm("Are you sure you want to delete this project record?")) {
      deleteProject(id);
      if (selectedProjectId === id) setSelectedProjectId(null);
      refreshAllData();
    }
  };

  // Password Update Submit in Settings
  const handlePasswordUpdate = (e: FormEvent) => {
    e.preventDefault();
    setSettingsNotice(null);
    if (passChange.newPass !== passChange.confirm) {
      setSettingsNotice({ type: "error", text: "New passwords do not match." });
      return;
    }
    const res = updatePassword(passChange.current, passChange.newPass);
    if (!res.success) {
      setSettingsNotice({ type: "error", text: res.error || "Failed to update password." });
    } else {
      setSettingsNotice({ type: "success", text: "Password updated successfully!" });
      setPassChange({ current: "", newPass: "", confirm: "" });
    }
  };

  // Filter computations
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q) ||
        lead.message.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
      const matchesService = serviceFilter === "All" || lead.service === serviceFilter;

      return matchesSearch && matchesStatus && matchesService;
    });
  }, [leads, searchQuery, statusFilter, serviceFilter]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [clients, searchQuery]);

  const filteredEstimates = useMemo(() => {
    return estimates.filter((e) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        e.estimateNumber.toLowerCase().includes(q) ||
        e.clientName.toLowerCase().includes(q) ||
        e.clientCompany.toLowerCase().includes(q) ||
        e.status.toLowerCase().includes(q)
      );
    });
  }, [estimates, searchQuery]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        p.projectNumber.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.clientCompany.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery]);

  // Analytics Computation using real stored data
  const analyticsData = useMemo(() => {
    let targetLeads = leads;
    let targetEstimates = estimates;
    let targetProjects = projects;

    if (analyticsDateFilter !== "all") {
      const cutoffDays = analyticsDateFilter === "month" ? 30 : analyticsDateFilter === "quarter" ? 90 : 365;
      const cutoffMs = new Date().getTime() - cutoffDays * 24 * 60 * 60 * 1000;

      targetLeads = leads.filter((l) => new Date(l.createdAt).getTime() >= cutoffMs);
      targetEstimates = estimates.filter((e) => new Date(e.createdAt).getTime() >= cutoffMs);
      targetProjects = projects.filter((p) => new Date(p.createdAt).getTime() >= cutoffMs);
    }

    const totalLeads = targetLeads.length;
    const wonLeads = targetLeads.filter((l) => l.status === "Won" || l.status === "Qualified").length;
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

    const estimatesSent = targetEstimates.filter((e) => e.status === "Sent" || e.status === "Accepted").length;
    const estimatesAccepted = targetEstimates.filter((e) => e.status === "Accepted").length;

    const activeProjects = targetProjects.filter(
      (p) => p.status === "Planning" || p.status === "In Progress" || p.status === "Client Review"
    ).length;
    const completedProjects = targetProjects.filter((p) => p.status === "Completed").length;

    const totalRecordedRevenue = targetProjects.reduce((sum, p) => sum + p.value, 0);

    // Most requested services
    const serviceMap: Record<string, number> = {};
    [...targetLeads, ...targetEstimates.flatMap((e) => e.items), ...targetProjects.flatMap((p) => p.services)].forEach(
      (item) => {
        const s = typeof item === "string" ? item : item.service;
        if (s) serviceMap[s] = (serviceMap[s] || 0) + 1;
      }
    );

    const totalServiceCount = Object.values(serviceMap).reduce((a, b) => a + b, 0) || 1;
    const serviceBreakdown = Object.entries(serviceMap).map(([svc, count]) => ({
      name: svc,
      count,
      pct: Math.round((count / totalServiceCount) * 100),
    }));

    return {
      totalLeads,
      conversionRate,
      estimatesSent,
      estimatesAccepted,
      activeProjects,
      completedProjects,
      totalRecordedRevenue,
      serviceBreakdown,
    };
  }, [leads, estimates, projects, analyticsDateFilter]);

  // Lead Counts
  const newLeadsCount = leads.filter((l) => l.status === "New").length;
  const qualifiedCount = leads.filter((l) => l.status === "Qualified").length;
  const wonCount = leads.filter((l) => l.status === "Won").length;

  const activeLead = leads.find((l) => l.id === selectedLeadId);
  const activeClient = clients.find((c) => c.id === selectedClientId);
  const activeProject = projects.find((p) => p.id === selectedProjectId);

  // If MFA is Pending
  if (session.mfaPending) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden font-sans">
        <div className="drift-aurora pointer-events-none" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>

        <div className="kit-card w-full max-w-md p-8 relative z-10 border border-border">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 border border-border bg-primary/10 text-accent mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
              [ TWO-FACTOR AUTHENTICATION ]
            </p>
            <h1 className="text-2xl font-light font-heading tracking-tight text-foreground">Verify Security Code</h1>
            <p className="text-xs text-muted-foreground font-mono mt-2">Enter the 6-digit passcode sent to your authenticator app</p>
          </div>

          <form onSubmit={handleVerifyMFA} className="space-y-5">
            <div>
              <label className="block text-[length:var(--text-label)] uppercase font-mono tracking-wider text-muted-foreground mb-2">
                6-Digit Security Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="Passcode"
                className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-4 py-3 text-center text-2xl font-mono tracking-widest text-foreground focus:outline-none focus:border-primary"
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-2 text-center font-mono">Test code: enter any 6-digit number</p>
            </div>

            {mfaError && (
              <div className="p-3 bg-destructive/10 border border-destructive/40 text-destructive-foreground text-xs text-center font-mono">
                {mfaError}
              </div>
            )}

            <button type="submit" className="btn-primary w-full text-xs font-mono uppercase tracking-wider justify-center">
              Verify Code & Login
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-link text-xs text-muted-foreground hover:text-foreground text-center w-full justify-center pt-2"
            >
              Back to Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // If Not Authenticated, Render Admin Login Screen
  if (!session.isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden font-sans">
        <div className="drift-aurora pointer-events-none" aria-hidden="true">
          <div />
          <div />
          <div />
        </div>

        <div className="kit-card w-full max-w-md p-8 relative z-10 border border-border">
          {/* Header */}
          <div className="text-center mb-8">
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-2">
              [ OWNER ACCESS ONLY ]
            </p>
            <h1 className="text-3xl font-light font-heading tracking-tight text-foreground">TRUMBLE MEDIA</h1>
            <p className="text-xs font-mono text-muted-foreground mt-2 uppercase tracking-wider">Executive Management System</p>
          </div>

          {/* Credentials Hint */}
          <div className="mb-6 p-4 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] text-xs font-mono flex items-start gap-3">
            <Lock className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">Authorized Executive Access</p>
              <p className="text-muted-foreground mt-1">Email: nicholas@trumblemedia.com</p>
              <p className="text-muted-foreground">Passcode: Trumble2026!</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-muted-foreground uppercase mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
                  placeholder="nicholas@trumblemedia.com"
                />
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-muted-foreground uppercase mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-10 pr-10 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
                  placeholder="••••••••"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-muted-foreground pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="bg-muted border-border text-primary focus:ring-0"
                />
                <span>Remember session</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetMessage(null);
                  setResetModalOpen(true);
                }}
                className="btn-link text-accent"
              >
                Forgot password?
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-destructive/10 border border-destructive/40 text-destructive-foreground text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-primary w-full text-xs font-mono uppercase tracking-wider justify-center gap-2 mt-2"
            >
              {authLoading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Authenticate Executive Dashboard
                </>
              )}
            </button>

            <div className="pt-4 border-t border-border text-center">
              <a href="/" className="btn-link text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
                ← Return to Public Website
              </a>
            </div>
          </form>
        </div>

        {/* Reset Password Modal */}
        {resetModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="kit-card w-full max-w-md p-6 relative border border-border">
              <button onClick={() => setResetModalOpen(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>

              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
                [ ACCOUNT RECOVERY ]
              </p>
              <h3 className="text-xl font-light font-heading mb-2 text-foreground">Password Reset Request</h3>
              <p className="text-xs font-mono text-muted-foreground mb-4">Authorized account recovery for nicholas@trumblemedia.com</p>

              <form onSubmit={handleResetPassword} className="space-y-4 font-mono text-xs">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                {resetMessage && (
                  <div
                    className={`p-3 text-xs border ${
                      resetMessage.type === "success"
                        ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                        : "bg-destructive/10 border-destructive/40 text-destructive-foreground"
                    }`}
                  >
                    {resetMessage.text}
                  </div>
                )}

                <button type="submit" className="btn-primary w-full text-xs uppercase tracking-wider justify-center">
                  Send Recovery Reset Token
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD VIEW
  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-[color-mix(in_srgb,var(--background)_92%,transparent)] border-r border-border flex flex-col justify-between shrink-0 hidden md:flex backdrop-blur-md">
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-border">
            <a href="/" className="block">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary animate-pulse" />
                <h1 className="font-light text-lg font-heading tracking-wider text-foreground">TRUMBLE MEDIA</h1>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1.5 block">
                [ BUSINESS MANAGEMENT v2.0 ]
              </span>
            </a>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 font-mono text-xs">
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "leads", label: "Leads", icon: Users, badge: newLeadsCount },
                { id: "clients", label: "Clients", icon: Briefcase, count: clients.length },
                { id: "estimates", label: "Estimates", icon: FileText, count: estimates.length },
                { id: "projects", label: "Projects", icon: FolderKanban, count: projects.length },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
                { id: "settings", label: "Settings", icon: Settings },
              ] as Array<{ id: TabType; label: string; icon: typeof LayoutDashboard; badge?: number; count?: number }>
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 uppercase tracking-wider transition-colors border-l-2 ${
                    isActive
                      ? "bg-primary/15 text-accent border-primary font-bold"
                      : "border-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && item.badge > 0 ? (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-accent text-accent-foreground">
                      {item.badge}
                    </span>
                  ) : item.count !== undefined ? (
                    <span className="text-[10px] text-muted-foreground border border-border/80 px-1.5 py-0.2">
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-border bg-[color-mix(in_srgb,var(--background)_95%,transparent)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 border border-border bg-primary/20 text-accent flex items-center justify-center font-mono text-xs font-bold">
              NT
            </div>
            <div className="overflow-hidden font-mono">
              <p className="text-xs font-semibold text-foreground truncate">{settings.adminName}</p>
              <p className="text-[10px] text-muted-foreground truncate">{settings.adminEmail}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary w-full text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 h-9 min-h-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* TOP BAR */}
        <header className="h-16 border-b border-border bg-[color-mix(in_srgb,var(--background)_90%,transparent)] px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 backdrop-blur-md">
          <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-wider">
            {/* Mobile Tab Select */}
            <div className="md:hidden">
              <select
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as TabType)}
                className="bg-muted border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
              >
                <option value="overview">Overview</option>
                <option value="leads">Leads ({leads.length})</option>
                <option value="clients">Clients ({clients.length})</option>
                <option value="estimates">Estimates ({estimates.length})</option>
                <option value="projects">Projects ({projects.length})</option>
                <option value="analytics">Analytics</option>
                <option value="settings">Settings</option>
              </select>
            </div>

            <div className="hidden md:flex items-center gap-2 text-muted-foreground">
              <span>TRUMBLE EXECUTIVE</span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
              <span className="text-foreground font-semibold">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            {/* NOTIFICATIONS BELL */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="btn-secondary p-2.5 text-foreground h-9 min-h-0 relative"
                title="Internal Dashboard Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-accent-foreground rounded-full text-[9px] font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown Panel */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 kit-card border border-border p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex justify-between items-center border-b border-border pb-2 mb-3">
                    <span className="text-xs font-mono uppercase text-foreground font-bold flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-accent" /> Internal Dashboard Alerts ({notifications.length})
                    </span>
                    <button
                      onClick={() => setNotifDropdownOpen(false)}
                      className="text-muted-foreground hover:text-foreground text-[10px]"
                    >
                      Close
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-xs font-mono text-muted-foreground text-center py-4">No active internal alerts.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 font-mono text-xs">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 border text-xs relative flex flex-col gap-1 ${
                            n.severity === "urgent"
                              ? "bg-destructive/10 border-destructive/40 text-foreground"
                              : n.severity === "warning"
                              ? "bg-amber-950/20 border-amber-800/40 text-foreground"
                              : "bg-muted/40 border-border text-foreground"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-accent uppercase text-[10px]">{n.title}</span>
                            <button
                              onClick={() => {
                                dismissNotification(n.id);
                                refreshAllData();
                              }}
                              className="text-muted-foreground hover:text-foreground p-0.5"
                              title="Dismiss Alert"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-muted-foreground text-[11px]">{n.message}</p>
                          <div className="mt-1 flex justify-between items-center text-[10px]">
                            <span className="text-muted-foreground">{new Date(n.timestamp).toLocaleDateString()}</span>
                            <button
                              onClick={() => {
                                setActiveTab(n.linkTab);
                                setNotifDropdownOpen(false);
                              }}
                              className="text-accent hover:underline uppercase font-bold"
                            >
                              Go to {n.linkTab} →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setAddLeadModalOpen(true)}
              className="btn-primary text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 h-9 min-h-0 px-3"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Lead</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary p-2 text-foreground h-9 min-h-0"
              title="Open Public Site in New Tab"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </header>

        {/* TAB CONTENTS */}
        <main className="p-6 lg:p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto">
          {/* 1. OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div>
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                  [ DASHBOARD TELEMETRY ]
                </p>
                <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Overview & Live Operations</h2>
                <p className="text-xs text-muted-foreground font-mono mt-1">
                  Real-time pipeline metrics and business activities for Trumble Media
                </p>
              </div>

              {/* KPI Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="kit-card p-6 relative overflow-hidden border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Total Leads</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-foreground">{leads.length}</h3>
                    </div>
                    <div className="p-2 bg-primary/10 border border-primary/30 text-accent">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{newLeadsCount} new inquiries pending review</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Active Clients</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-accent">{clients.length}</h3>
                    </div>
                    <div className="p-2 bg-accent/10 border border-accent/30 text-accent">
                      <Briefcase className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Converted lead profiles</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Active Projects</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-foreground">{analyticsData.activeProjects}</h3>
                    </div>
                    <div className="p-2 bg-primary/10 border border-primary/30 text-accent">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-accent">
                    <Clock className="w-3.5 h-3.5" />
                    <span>In planning or delivery</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Recorded Revenue</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-emerald-400">
                        ${analyticsData.totalRecordedRevenue.toLocaleString()}
                      </h3>
                    </div>
                    <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Calculated from active & completed projects</span>
                  </div>
                </div>
              </div>

              {/* Quick Action Bar & Notifications Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Alerts Panel */}
                <div className="lg:col-span-2 kit-card p-6 border border-border space-y-4 font-mono text-xs">
                  <div className="flex justify-between items-center border-b border-border pb-3">
                    <div>
                      <h3 className="font-light text-xl font-heading text-foreground">Action Needed & Alerts</h3>
                      <p className="text-muted-foreground text-xs mt-0.5">Automated internal triggers across projects and clients</p>
                    </div>
                    <span className="px-2 py-0.5 bg-accent/10 border border-accent text-accent text-[10px] uppercase font-bold">
                      {notifications.length} Active Alerts
                    </span>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-muted-foreground text-center py-6">All projects and client accounts are up to date!</p>
                  ) : (
                    <div className="space-y-3">
                      {notifications.slice(0, 4).map((n) => (
                        <div
                          key={n.id}
                          className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)] flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  n.severity === "urgent" ? "bg-destructive animate-ping" : n.severity === "warning" ? "bg-amber-400" : "bg-accent"
                                }`}
                              />
                              <span className="font-bold text-foreground uppercase">{n.title}</span>
                            </div>
                            <p className="text-muted-foreground text-[11px]">{n.message}</p>
                          </div>
                          <button
                            onClick={() => setActiveTab(n.linkTab)}
                            className="btn-secondary py-1 px-3 text-[11px] uppercase tracking-wider shrink-0 h-8 min-h-0"
                          >
                            Resolve →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Shortcuts */}
                <div className="kit-card p-6 border border-border flex flex-col justify-between font-mono text-xs">
                  <div>
                    <h3 className="font-light text-xl font-heading text-foreground mb-1">Executive Actions</h3>
                    <p className="text-muted-foreground text-xs mb-6">Create new client workflows</p>

                    <div className="space-y-3">
                      <button
                        onClick={() => openNewEstimateModal()}
                        className="btn-primary w-full uppercase text-xs tracking-wider justify-between h-10 min-h-0 px-4"
                      >
                        <span>Build New Estimate</span>
                        <FilePlus className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setAddClientModalOpen(true)}
                        className="btn-secondary w-full uppercase text-xs tracking-wider justify-between h-10 min-h-0 px-4"
                      >
                        <span>Add New Client</span>
                        <UserPlus className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => openNewProjectModal()}
                        className="btn-secondary w-full uppercase text-xs tracking-wider justify-between h-10 min-h-0 px-4"
                      >
                        <span>Launch New Project</span>
                        <Play className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border text-[11px] text-muted-foreground">
                    System Security: Server-side state active. Single owner access.
                  </div>
                </div>
              </div>

              {/* Recent Active Projects & Estimates Table */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Projects Preview */}
                <div className="kit-card border border-border overflow-hidden">
                  <div className="p-5 border-b border-border flex justify-between items-center font-mono">
                    <div>
                      <h3 className="font-light text-xl font-heading text-foreground">Active Projects</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">Current client deliverable status</p>
                    </div>
                    <button onClick={() => setActiveTab("projects")} className="btn-link text-xs text-accent uppercase">
                      View All ({projects.length}) →
                    </button>
                  </div>

                  <div className="divide-y divide-border font-mono text-xs">
                    {projects.slice(0, 4).map((p) => (
                      <div key={p.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-foreground truncate">{p.name}</div>
                          <div className="text-[11px] text-muted-foreground">{p.clientCompany} • Deadline: {p.deadline}</div>
                          <div className="mt-2 w-full bg-muted h-1.5 overflow-hidden">
                            <div className="bg-accent h-full" style={{ width: `${p.progress}%` }} />
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-emerald-400 font-bold block">${p.value.toLocaleString()}</span>
                          <span className="text-[10px] text-muted-foreground uppercase">{p.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Estimates Preview */}
                <div className="kit-card border border-border overflow-hidden">
                  <div className="p-5 border-b border-border flex justify-between items-center font-mono">
                    <div>
                      <h3 className="font-light text-xl font-heading text-foreground">Recent Estimates</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">Client proposals and drafts</p>
                    </div>
                    <button onClick={() => setActiveTab("estimates")} className="btn-link text-xs text-accent uppercase">
                      View All ({estimates.length}) →
                    </button>
                  </div>

                  <div className="divide-y divide-border font-mono text-xs">
                    {estimates.slice(0, 4).map((e) => (
                      <div key={e.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between gap-4">
                        <div>
                          <div className="font-semibold text-foreground">{e.estimateNumber} - {e.clientCompany}</div>
                          <div className="text-[11px] text-muted-foreground">Expires: {e.expirationDate}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-foreground font-bold block">${e.total.toLocaleString()}</span>
                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 border ${
                              e.status === "Accepted"
                                ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                                : e.status === "Sent"
                                ? "bg-accent/10 border-accent text-accent"
                                : "bg-muted border-border text-muted-foreground"
                            }`}
                          >
                            {e.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. LEADS TAB */}
          {activeTab === "leads" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-mono">
                <div>
                  <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ PROSPECT PIPELINE ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Lead Management</h2>
                  <p className="text-xs text-muted-foreground mt-1">Review, qualify, and convert incoming prospect inquiries into clients</p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => exportLeadsToCSV(filteredLeads)}
                    className="btn-secondary text-xs uppercase flex items-center gap-2 h-9 min-h-0 px-3"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>

                  <button
                    onClick={() => setAddLeadModalOpen(true)}
                    className="btn-primary text-xs uppercase tracking-wider flex items-center gap-2 h-9 min-h-0 px-3"
                  >
                    <Plus className="w-3.5 h-3.5" /> Manual Lead
                  </button>
                </div>
              </div>

              {/* Filters Bar */}
              <div className="kit-card p-4 border border-border flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 font-mono text-xs">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search lead name, email, company, service..."
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-9 pr-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground uppercase">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="All" className="bg-background text-foreground">All Statuses ({leads.length})</option>
                    <option value="New" className="bg-background text-foreground">New ({newLeadsCount})</option>
                    <option value="Contacted" className="bg-background text-foreground">Contacted</option>
                    <option value="Qualified" className="bg-background text-foreground">Qualified ({qualifiedCount})</option>
                    <option value="Proposal Sent" className="bg-background text-foreground">Proposal Sent</option>
                    <option value="Won" className="bg-background text-foreground">Won ({wonCount})</option>
                    <option value="Lost" className="bg-background text-foreground">Lost</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground uppercase">Service:</span>
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="All" className="bg-background text-foreground">All Services</option>
                    <option value="Web Design" className="bg-background text-foreground">Web Design</option>
                    <option value="App Development" className="bg-background text-foreground">App Development</option>
                    <option value="Media Production" className="bg-background text-foreground">Media Production</option>
                    <option value="3D Experience" className="bg-background text-foreground">3D Experience</option>
                  </select>
                </div>
              </div>

              {/* Data Table */}
              <div className="kit-card border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-muted/60 border-b border-border text-muted-foreground uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Lead / Company</th>
                        <th className="p-4">Contact Info</th>
                        <th className="p-4">Service Required</th>
                        <th className="p-4">Est. Budget</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date Added</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-muted-foreground font-mono">
                            No lead records matching current filters.
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-muted/30 transition-colors">
                            <td className="p-4">
                              <div className="font-semibold text-foreground text-sm">{lead.name}</div>
                              <div className="text-[11px] text-muted-foreground">{lead.company}</div>
                            </td>
                            <td className="p-4">
                              <div className="text-foreground">{lead.email}</div>
                              {lead.phone && <div className="text-[11px] text-muted-foreground">{lead.phone}</div>}
                            </td>
                            <td className="p-4 text-foreground">{lead.service}</td>
                            <td className="p-4 text-emerald-400 font-bold">{lead.budget}</td>
                            <td className="p-4">
                              <select
                                value={lead.status}
                                onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                                className={`px-2 py-1 text-[10px] uppercase font-bold border focus:outline-none ${
                                  lead.status === "New"
                                    ? "bg-accent/10 border-accent text-accent"
                                    : lead.status === "Qualified"
                                    ? "bg-primary/20 border-primary text-accent"
                                    : lead.status === "Won"
                                    ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                                    : "bg-muted border-border text-muted-foreground"
                                }`}
                              >
                                <option value="New" className="bg-background text-foreground">New</option>
                                <option value="Contacted" className="bg-background text-foreground">Contacted</option>
                                <option value="Qualified" className="bg-background text-foreground">Qualified</option>
                                <option value="Proposal Sent" className="bg-background text-foreground">Proposal Sent</option>
                                <option value="Won" className="bg-background text-foreground">Won</option>
                                <option value="Lost" className="bg-background text-foreground">Lost</option>
                              </select>
                            </td>
                            <td className="p-4 text-muted-foreground">{new Date(lead.createdAt).toLocaleDateString()}</td>
                            <td className="p-4 text-right space-x-2 shrink-0">
                              <button
                                onClick={() => handleConvertLeadToClient(lead)}
                                className="btn-primary py-1 px-2.5 text-[10px] h-8 min-h-0 uppercase tracking-wider"
                                title="Convert Lead to Client Account"
                              >
                                → Convert Client
                              </button>
                              <button
                                onClick={() => setSelectedLeadId(lead.id)}
                                className="btn-secondary py-1 px-3 text-xs h-8 min-h-0"
                              >
                                Detail
                              </button>
                              <button
                                onClick={() => handleDeleteLead(lead.id)}
                                className="btn-secondary p-1.5 text-muted-foreground hover:text-destructive hover:border-destructive h-8 min-h-0 w-8 inline-flex items-center justify-center"
                                title="Delete Lead"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. CLIENTS TAB */}
          {activeTab === "clients" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-mono">
                <div>
                  <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ CLIENT DIRECTORY ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Client Management</h2>
                  <p className="text-xs text-muted-foreground mt-1">Manage active client accounts, view related estimates, projects, and contact history</p>
                </div>

                <button
                  onClick={() => setAddClientModalOpen(true)}
                  className="btn-primary text-xs font-mono uppercase tracking-wider flex items-center gap-2 h-9 min-h-0 px-3"
                >
                  <UserPlus className="w-3.5 h-3.5" /> New Client Account
                </button>
              </div>

              {/* Search Bar */}
              <div className="kit-card p-4 border border-border flex justify-between items-center gap-4 font-mono text-xs">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client name, company, email, or service..."
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-9 pr-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <span className="text-muted-foreground text-xs">{filteredClients.length} Clients Found</span>
              </div>

              {/* Clients Grid / Table */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClients.map((client) => {
                  const clientEstimates = estimates.filter((e) => e.clientId === client.id || e.clientEmail === client.email);
                  const clientProjects = projects.filter((p) => p.clientId === client.id);

                  return (
                    <div key={client.id} className="kit-card p-6 border border-border flex flex-col justify-between space-y-4 font-mono text-xs relative group">
                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[10px] text-accent uppercase font-bold border border-primary/30 bg-primary/10 px-2 py-0.5">
                              {client.status} CLIENT
                            </span>
                            <h3 className="text-xl font-light font-heading text-foreground mt-2">{client.name}</h3>
                            <p className="text-xs text-muted-foreground">{client.company}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteClient(client.id)}
                            className="text-muted-foreground hover:text-destructive p-1"
                            title="Delete Client Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-2 border-t border-b border-border py-3 my-3 text-[11px]">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="w-3.5 h-3.5 text-accent shrink-0" />
                            <span className="text-foreground truncate">{client.email}</span>
                          </div>
                          {client.phone && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Phone className="w-3.5 h-3.5 text-accent shrink-0" />
                              <span className="text-foreground">{client.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Briefcase className="w-3.5 h-3.5 text-accent shrink-0" />
                            <span className="text-foreground truncate">{client.services.join(", ")}</span>
                          </div>
                        </div>

                        {/* Associated Records Count */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-center mb-3">
                          <div className="p-2 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)]">
                            <span className="text-foreground font-bold block text-sm">{clientEstimates.length}</span>
                            <span className="text-muted-foreground text-[10px] uppercase">Estimates</span>
                          </div>
                          <div className="p-2 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)]">
                            <span className="text-foreground font-bold block text-sm">{clientProjects.length}</span>
                            <span className="text-muted-foreground text-[10px] uppercase">Projects</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2 border-t border-border">
                        <button
                          onClick={() => setSelectedClientId(client.id)}
                          className="btn-secondary uppercase text-xs flex-1 h-8 min-h-0 justify-center"
                        >
                          View Profile
                        </button>
                        <button
                          onClick={() => openNewEstimateModal(client.id)}
                          className="btn-primary uppercase text-xs flex-1 h-8 min-h-0 justify-center"
                        >
                          + Estimate
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. ESTIMATES TAB */}
          {activeTab === "estimates" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-mono">
                <div>
                  <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ PROPOSAL BUILDER ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Estimate & Proposal System</h2>
                  <p className="text-xs text-muted-foreground mt-1">Create, calculate, and convert branded client estimates and PDF proposals</p>
                </div>

                <button
                  onClick={() => openNewEstimateModal()}
                  className="btn-primary text-xs font-mono uppercase tracking-wider flex items-center gap-2 h-9 min-h-0 px-3"
                >
                  <FilePlus className="w-3.5 h-3.5" /> Create New Estimate
                </button>
              </div>

              {/* Search Bar */}
              <div className="kit-card p-4 border border-border flex justify-between items-center gap-4 font-mono text-xs">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search estimate #, client name, company..."
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-9 pr-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <span className="text-muted-foreground text-xs">{filteredEstimates.length} Estimates Found</span>
              </div>

              {/* Estimates Table */}
              <div className="kit-card border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-muted/60 border-b border-border text-muted-foreground uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Estimate #</th>
                        <th className="p-4">Client / Company</th>
                        <th className="p-4">Services Included</th>
                        <th className="p-4">Total Amount</th>
                        <th className="p-4">Expiration</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredEstimates.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-muted-foreground font-mono">
                            No estimates generated yet. Click "Create New Estimate" to build one.
                          </td>
                        </tr>
                      ) : (
                        filteredEstimates.map((est) => (
                          <tr key={est.id} className="hover:bg-muted/30 transition-colors">
                            <td className="p-4 font-bold text-accent">{est.estimateNumber}</td>
                            <td className="p-4">
                              <div className="font-semibold text-foreground text-sm">{est.clientName}</div>
                              <div className="text-[11px] text-muted-foreground">{est.clientCompany}</div>
                            </td>
                            <td className="p-4 text-foreground">
                              {est.items.map((i) => i.service).join(", ")}
                            </td>
                            <td className="p-4 text-emerald-400 font-bold text-sm">${est.total.toLocaleString()}</td>
                            <td className="p-4 text-muted-foreground">{est.expirationDate}</td>
                            <td className="p-4">
                              <select
                                value={est.status}
                                onChange={(e) => handleEstimateStatusUpdate(est.id, e.target.value as EstimateStatus)}
                                className={`px-2 py-1 text-[10px] uppercase font-bold border focus:outline-none ${
                                  est.status === "Accepted"
                                    ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                                    : est.status === "Sent"
                                    ? "bg-accent/10 border-accent text-accent"
                                    : est.status === "Declined" || est.status === "Expired"
                                    ? "bg-destructive/10 border-destructive/40 text-destructive-foreground"
                                    : "bg-muted border-border text-muted-foreground"
                                }`}
                              >
                                <option value="Draft" className="bg-background text-foreground">Draft</option>
                                <option value="Sent" className="bg-background text-foreground">Sent</option>
                                <option value="Accepted" className="bg-background text-foreground">Accepted</option>
                                <option value="Declined" className="bg-background text-foreground">Declined</option>
                                <option value="Expired" className="bg-background text-foreground">Expired</option>
                              </select>
                            </td>
                            <td className="p-4 text-right space-x-2 shrink-0">
                              {est.status === "Accepted" && (
                                <button
                                  onClick={() => handleConvertEstimateToProject(est)}
                                  className="btn-primary py-1 px-2.5 text-[10px] h-8 min-h-0 uppercase tracking-wider"
                                  title="Convert Accepted Estimate to Active Project"
                                >
                                  → Active Project
                                </button>
                              )}
                              <button
                                onClick={() => setPdfPreviewEstimate(est)}
                                className="btn-secondary py-1 px-2 text-xs h-8 min-h-0 inline-flex items-center gap-1"
                                title="View & Print PDF Estimate"
                              >
                                <Printer className="w-3.5 h-3.5" /> PDF
                              </button>
                              <button
                                onClick={() => {
                                  setEditingEstimateId(est.id);
                                  setEstimateForm({
                                    clientId: est.clientId,
                                    clientName: est.clientName,
                                    clientCompany: est.clientCompany,
                                    clientEmail: est.clientEmail,
                                    expirationDate: est.expirationDate,
                                    status: est.status,
                                    scopeOfWork: est.scopeOfWork,
                                    notes: est.notes,
                                    taxRate: est.taxRate,
                                    discountAmount: est.discountAmount,
                                    items: est.items.map((i) => ({
                                      service: i.service,
                                      description: i.description,
                                      quantity: i.quantity,
                                      unitPrice: i.unitPrice,
                                    })),
                                  });
                                  setEstimateModalOpen(true);
                                }}
                                className="btn-secondary p-1.5 text-muted-foreground hover:text-foreground h-8 min-h-0 w-8 inline-flex items-center justify-center"
                                title="Edit Estimate"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteEstimate(est.id)}
                                className="btn-secondary p-1.5 text-muted-foreground hover:text-destructive hover:border-destructive h-8 min-h-0 w-8 inline-flex items-center justify-center"
                                title="Delete Estimate"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. PROJECTS TAB */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-mono">
                <div>
                  <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ PROJECT MANAGEMENT ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Active Projects & Deadlines</h2>
                  <p className="text-xs text-muted-foreground mt-1">Track milestone progress, client deliverables, and upcoming deadlines</p>
                </div>

                <button
                  onClick={() => openNewProjectModal()}
                  className="btn-primary text-xs font-mono uppercase tracking-wider flex items-center gap-2 h-9 min-h-0 px-3"
                >
                  <Play className="w-3.5 h-3.5" /> Launch Project
                </button>
              </div>

              {/* Search & Filter */}
              <div className="kit-card p-4 border border-border flex justify-between items-center gap-4 font-mono text-xs">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search project name, client, status..."
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-9 pr-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <span className="text-muted-foreground text-xs">{filteredProjects.length} Projects Tracked</span>
              </div>

              {/* Projects Grid Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((proj) => {
                  const todayStr = new Date().toISOString().slice(0, 10);
                  const isOverdue = proj.deadline < todayStr && proj.status !== "Completed";

                  return (
                    <div
                      key={proj.id}
                      className={`kit-card p-6 border flex flex-col justify-between space-y-4 font-mono text-xs relative ${
                        isOverdue ? "border-destructive/60 bg-destructive/5" : "border-border"
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold text-accent uppercase border border-primary/30 px-2 py-0.5">
                            {proj.projectNumber}
                          </span>
                          <div className="flex items-center gap-1">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${
                                proj.status === "Completed"
                                  ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                                  : proj.status === "In Progress"
                                  ? "bg-accent/10 border-accent text-accent"
                                  : isOverdue
                                  ? "bg-destructive/20 border-destructive text-destructive-foreground"
                                  : "bg-muted border-border text-muted-foreground"
                              }`}
                            >
                              {proj.status}
                            </span>
                            <button
                              onClick={() => handleDeleteProject(proj.id)}
                              className="text-muted-foreground hover:text-destructive p-1"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="text-xl font-light font-heading text-foreground mt-2 line-clamp-2">{proj.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{proj.clientCompany} ({proj.clientName})</p>

                        <div className="mt-4 space-y-3 border-t border-b border-border py-3 text-[11px]">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Contract Value:</span>
                            <span className="text-emerald-400 font-bold">${proj.value.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Target Deadline:</span>
                            <span className={isOverdue ? "text-destructive font-bold flex items-center gap-1" : "text-foreground"}>
                              {isOverdue && <AlertTriangle className="w-3 h-3" />}
                              {proj.deadline}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Services:</span>
                            <span className="text-foreground">{proj.services.join(", ")}</span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="flex justify-between text-[11px] mb-1 font-bold">
                            <span className="text-muted-foreground uppercase">Deliverable Progress</span>
                            <span className="text-accent">{proj.progress}%</span>
                          </div>
                          <div className="w-full bg-muted h-2 overflow-hidden">
                            <div className="bg-accent h-full transition-all duration-300" style={{ width: `${proj.progress}%` }} />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2 border-t border-border">
                        <button
                          onClick={() => setSelectedProjectId(proj.id)}
                          className="btn-secondary uppercase text-xs flex-1 h-8 min-h-0 justify-center"
                        >
                          Project Logs
                        </button>
                        <button
                          onClick={() => {
                            setEditingProjectId(proj.id);
                            setProjectForm({
                              name: proj.name,
                              clientId: proj.clientId,
                              clientName: proj.clientName,
                              clientCompany: proj.clientCompany,
                              estimateId: proj.estimateId || "",
                              value: proj.value,
                              startDate: proj.startDate,
                              deadline: proj.deadline,
                              progress: proj.progress,
                              status: proj.status,
                              services: proj.services,
                            });
                            setProjectModalOpen(true);
                          }}
                          className="btn-primary uppercase text-xs flex-1 h-8 min-h-0 justify-center"
                        >
                          Edit Project
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. ANALYTICS TAB */}
          {activeTab === "analytics" && (
            <div className="space-y-8 font-mono">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ BUSINESS ANALYTICS TELEMETRY ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Executive Business Analytics</h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Real recorded financial performance, lead conversion rates, and service demand distribution
                  </p>
                </div>

                {/* Date Filter Buttons */}
                <div className="flex items-center border border-border p-1 bg-muted/40 text-xs">
                  {(
                    [
                      { id: "all", label: "All Time" },
                      { id: "month", label: "Last 30 Days" },
                      { id: "quarter", label: "This Quarter" },
                      { id: "year", label: "This Year" },
                    ] as Array<{ id: DateFilterType; label: string }>
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setAnalyticsDateFilter(btn.id)}
                      className={`px-3 py-1 uppercase text-[11px] transition-colors ${
                        analyticsDateFilter === btn.id
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI Breakdown Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="kit-card p-6 border border-border">
                  <span className="text-muted-foreground text-[11px] uppercase block mb-1">Total Prospect Leads</span>
                  <div className="text-3xl font-light font-heading text-foreground">{analyticsData.totalLeads}</div>
                  <div className="text-[11px] text-accent mt-2 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Stored Inquiry Records
                  </div>
                </div>

                <div className="kit-card p-6 border border-border">
                  <span className="text-muted-foreground text-[11px] uppercase block mb-1">Lead Conversion Rate</span>
                  <div className="text-3xl font-light font-heading text-accent">{analyticsData.conversionRate}%</div>
                  <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Qualified to Client Pipeline
                  </div>
                </div>

                <div className="kit-card p-6 border border-border">
                  <span className="text-muted-foreground text-[11px] uppercase block mb-1">Estimates Accepted</span>
                  <div className="text-3xl font-light font-heading text-foreground">
                    {analyticsData.estimatesAccepted} / {analyticsData.estimatesSent}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-2">Sent proposals converted</div>
                </div>

                <div className="kit-card p-6 border border-border">
                  <span className="text-muted-foreground text-[11px] uppercase block mb-1">Recorded Project Revenue</span>
                  <div className="text-3xl font-light font-heading text-emerald-400">
                    ${analyticsData.totalRecordedRevenue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-2">100% Calculated from actual projects</div>
                </div>
              </div>

              {/* Detailed Visual Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Most Requested Services Breakdown */}
                <div className="lg:col-span-2 kit-card p-6 border border-border space-y-6">
                  <div>
                    <h3 className="text-xl font-light font-heading text-foreground">Most Requested Services</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Distribution across leads, estimates, and project contracts</p>
                  </div>

                  <div className="space-y-4 text-xs">
                    {analyticsData.serviceBreakdown.map((svc, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between uppercase">
                          <span className="text-foreground font-semibold">{svc.name}</span>
                          <span className="text-accent font-bold">
                            {svc.count} requests ({svc.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-3 bg-muted overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-accent"
                            style={{ width: `${svc.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects Status Distribution */}
                <div className="kit-card p-6 border border-border space-y-6">
                  <div>
                    <h3 className="text-xl font-light font-heading text-foreground">Project Pipeline Distribution</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Active work deliverable status</p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)] flex justify-between">
                      <span className="text-muted-foreground">Active Projects:</span>
                      <span className="text-accent font-bold">{analyticsData.activeProjects}</span>
                    </div>
                    <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)] flex justify-between">
                      <span className="text-muted-foreground">Completed Projects:</span>
                      <span className="text-emerald-400 font-bold">{analyticsData.completedProjects}</span>
                    </div>
                    <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)] flex justify-between">
                      <span className="text-muted-foreground">Total Client Roster:</span>
                      <span className="text-foreground font-bold">{clients.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="max-w-4xl space-y-6 font-mono text-xs">
              <div>
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                  [ CONFIGURATION & CONTROL ]
                </p>
                <h2 className="text-3xl font-light font-heading tracking-tight text-foreground font-heading">System Settings</h2>
                <p className="text-xs text-muted-foreground font-mono mt-1">Manage administrator profile, security parameters, and lead automation preferences</p>
              </div>

              {settingsNotice && (
                <div
                  className={`p-3 text-xs border ${
                    settingsNotice.type === "success"
                      ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                      : "bg-destructive/10 border-destructive/40 text-destructive-foreground"
                  }`}
                >
                  {settingsNotice.text}
                </div>
              )}

              {/* Administrator Profile Card */}
              <div className="kit-card p-6 border border-border">
                <h3 className="font-light text-xl font-heading mb-4 text-foreground flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-accent" /> Authorized Administrator Profile
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={settings.adminName}
                      onChange={(e) => {
                        const updated = saveAdminSettings({ adminName: e.target.value });
                        setSettings(updated);
                      }}
                      className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Primary Email (Authorized Owner)</label>
                    <input
                      type="email"
                      readOnly
                      value={settings.adminEmail}
                      className="w-full bg-muted/40 border border-border px-3 py-2 text-xs text-muted-foreground cursor-not-allowed"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Single owner authorization bound to nicholas@trumblemedia.com</p>
                  </div>
                </div>
              </div>

              {/* Security & Password Settings */}
              <div className="kit-card p-6 border border-border">
                <h3 className="font-light text-xl font-heading mb-4 text-foreground flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-accent" /> Security & Password Management
                </h3>

                <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={passChange.current}
                      onChange={(e) => setPassChange({ ...passChange, current: e.target.value })}
                      className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={passChange.newPass}
                      onChange={(e) => setPassChange({ ...passChange, newPass: e.target.value })}
                      className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={passChange.confirm}
                      onChange={(e) => setPassChange({ ...passChange, confirm: e.target.value })}
                      className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <button type="submit" className="btn-primary text-xs uppercase tracking-wider">
                    Update Password
                  </button>
                </form>

                <div className="mt-6 pt-6 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Session Inactivity Timeout</label>
                    <select
                      value={settings.sessionTimeoutMinutes}
                      onChange={(e) => {
                        const updated = saveAdminSettings({ sessionTimeoutMinutes: parseInt(e.target.value, 10) });
                        setSettings(updated);
                      }}
                      className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                    >
                      <option value={15} className="bg-background text-foreground">15 Minutes</option>
                      <option value={30} className="bg-background text-foreground">30 Minutes (Recommended)</option>
                      <option value={60} className="bg-background text-foreground">60 Minutes</option>
                      <option value={720} className="bg-background text-foreground">12 Hours</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted-foreground uppercase mb-1">Multi-Factor Authentication (2FA)</label>
                    <label className="flex items-center gap-3 mt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.mfaEnabled}
                        onChange={(e) => {
                          const updated = saveAdminSettings({ mfaEnabled: e.target.checked });
                          setSettings(updated);
                        }}
                        className="w-4 h-4 bg-muted border-border text-primary focus:ring-0"
                      />
                      <span className="text-xs text-muted-foreground">
                        {settings.mfaEnabled ? "MFA Enabled (Requires 6-digit passcode on login)" : "MFA Disabled"}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* LEAD DETAIL MODAL / DRAWER */}
      {activeLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end">
          <div className="kit-card border-l border-border w-full max-w-xl h-full flex flex-col p-6 overflow-y-auto relative animate-in slide-in-from-right duration-200">
            <button
              onClick={() => setSelectedLeadId(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8 mb-6 font-mono">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs uppercase text-accent bg-primary/15 px-2 py-0.5 border border-primary/40">
                  {activeLead.id}
                </span>
                <span className="text-xs text-emerald-400 font-bold">{activeLead.budget}</span>
              </div>
              <h3 className="text-2xl font-light font-heading text-foreground">{activeLead.name}</h3>
              <p className="text-xs text-muted-foreground">{activeLead.company}</p>
            </div>

            <div className="p-4 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] mb-6 flex justify-between items-center font-mono text-xs">
              <span className="uppercase text-muted-foreground">Current Lead Status:</span>
              <select
                value={activeLead.status}
                onChange={(e) => handleStatusChange(activeLead.id, e.target.value as LeadStatus)}
                className="bg-muted border border-primary px-3 py-1 text-xs font-bold text-accent focus:outline-none"
              >
                <option value="New" className="bg-background text-foreground">New Inquiry</option>
                <option value="Contacted" className="bg-background text-foreground">Contacted</option>
                <option value="Qualified" className="bg-background text-foreground">Qualified</option>
                <option value="Proposal Sent" className="bg-background text-foreground">Proposal Sent</option>
                <option value="Won" className="bg-background text-foreground">Won (Closed)</option>
                <option value="Lost" className="bg-background text-foreground">Lost</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 font-mono text-xs">
              <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Email Address</span>
                <a href={`mailto:${activeLead.email}`} className="text-accent hover:underline font-bold block truncate">
                  {activeLead.email}
                </a>
              </div>

              <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Requested Service</span>
                <span className="text-foreground font-bold block">{activeLead.service}</span>
              </div>
            </div>

            <div className="mb-6 font-mono text-xs">
              <span className="uppercase text-muted-foreground block mb-2">Original Client Inquiry:</span>
              <div className="p-4 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] text-foreground/90 leading-relaxed whitespace-pre-wrap">
                "{activeLead.message}"
              </div>
            </div>

            <div className="mb-6 space-y-4 font-mono text-xs">
              <span className="uppercase text-muted-foreground block">Internal Executive Notes ({activeLead.notes?.length || 0}):</span>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={leadNoteInput}
                  onChange={(e) => setLeadNoteInput(e.target.value)}
                  placeholder="Add private note or phone call summary..."
                  className="flex-1 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddLeadNote(activeLead.id);
                  }}
                />
                <button
                  onClick={() => handleAddLeadNote(activeLead.id)}
                  className="btn-primary text-xs uppercase shrink-0 px-4 h-9 min-h-0"
                >
                  Post Note
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeLead.notes?.map((n) => (
                  <div key={n.id} className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] text-xs">
                    <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                      <span>{n.author}</span>
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-foreground">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-border flex gap-3 font-mono">
              <button
                onClick={() => handleConvertLeadToClient(activeLead)}
                className="btn-primary text-xs uppercase tracking-wider text-center flex-1"
              >
                Convert to Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLIENT PROFILE DRAWER */}
      {activeClient && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end">
          <div className="kit-card border-l border-border w-full max-w-xl h-full flex flex-col p-6 overflow-y-auto relative animate-in slide-in-from-right duration-200 font-mono text-xs">
            <button
              onClick={() => setSelectedClientId(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8 mb-6">
              <span className="text-xs uppercase text-accent bg-primary/15 px-2 py-0.5 border border-primary/40">
                CLIENT PROFILE #{activeClient.id}
              </span>
              <h3 className="text-2xl font-light font-heading text-foreground mt-2">{activeClient.name}</h3>
              <p className="text-xs text-muted-foreground">{activeClient.company}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)]">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Email Address</span>
                <span className="text-foreground font-bold">{activeClient.email}</span>
              </div>
              <div className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)]">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Phone Contact</span>
                <span className="text-foreground font-bold">{activeClient.phone || "Unlisted"}</span>
              </div>
            </div>

            {/* Related Estimates & Projects */}
            <div className="space-y-4 mb-6">
              <h4 className="font-bold text-foreground uppercase border-b border-border pb-1">Related Estimates</h4>
              {estimates.filter((e) => e.clientId === activeClient.id).length === 0 ? (
                <p className="text-muted-foreground">No estimates created for this client yet.</p>
              ) : (
                <div className="space-y-2">
                  {estimates
                    .filter((e) => e.clientId === activeClient.id)
                    .map((est) => (
                      <div key={est.id} className="p-3 border border-border bg-muted/20 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-accent">{est.estimateNumber}</span>
                          <span className="text-muted-foreground block text-[10px]">Expires: {est.expirationDate}</span>
                        </div>
                        <span className="text-emerald-400 font-bold">${est.total.toLocaleString()}</span>
                      </div>
                    ))}
                </div>
              )}

              <h4 className="font-bold text-foreground uppercase border-b border-border pb-1 pt-2">Related Active Projects</h4>
              {projects.filter((p) => p.clientId === activeClient.id).length === 0 ? (
                <p className="text-muted-foreground">No projects active for this client yet.</p>
              ) : (
                <div className="space-y-2">
                  {projects
                    .filter((p) => p.clientId === activeClient.id)
                    .map((proj) => (
                      <div key={proj.id} className="p-3 border border-border bg-muted/20 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-foreground">{proj.name}</span>
                          <span className="text-muted-foreground block text-[10px] font-mono">Progress: {proj.progress}%</span>
                        </div>
                        <span className="text-emerald-400 font-bold">${proj.value.toLocaleString()}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Client Private Notes */}
            <div className="space-y-4 mb-6">
              <h4 className="font-bold text-foreground uppercase border-b border-border pb-1">Client Private Notes</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={clientNoteInput}
                  onChange={(e) => setClientNoteInput(e.target.value)}
                  placeholder="Add private note..."
                  className="flex-1 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddClientNote(activeClient.id);
                  }}
                />
                <button
                  onClick={() => handleAddClientNote(activeClient.id)}
                  className="btn-primary text-xs uppercase shrink-0 px-4 h-9 min-h-0"
                >
                  Post Note
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeClient.notes?.map((n) => (
                  <div key={n.id} className="p-3 border border-border bg-muted/20 text-xs">
                    <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                      <span>{n.author}</span>
                      <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-foreground">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-border">
              <button
                onClick={() => openNewEstimateModal(activeClient.id)}
                className="btn-primary w-full text-xs uppercase tracking-wider"
              >
                + Build New Estimate for Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT LOGS DRAWER */}
      {activeProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end font-mono text-xs">
          <div className="kit-card border-l border-border w-full max-w-xl h-full flex flex-col p-6 overflow-y-auto relative animate-in slide-in-from-right duration-200">
            <button
              onClick={() => setSelectedProjectId(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8 mb-6">
              <span className="text-xs uppercase text-accent bg-primary/15 px-2 py-0.5 border border-primary/40">
                {activeProject.projectNumber}
              </span>
              <h3 className="text-2xl font-light font-heading text-foreground mt-2">{activeProject.name}</h3>
              <p className="text-xs text-muted-foreground">{activeProject.clientCompany} ({activeProject.clientName})</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 border border-border bg-muted/20">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Project Value</span>
                <span className="text-emerald-400 font-bold text-sm">${activeProject.value.toLocaleString()}</span>
              </div>
              <div className="p-3 border border-border bg-muted/20">
                <span className="text-[10px] text-muted-foreground uppercase block mb-1">Deadline</span>
                <span className="text-foreground font-bold text-sm">{activeProject.deadline}</span>
              </div>
            </div>

            <div className="mb-6 space-y-3">
              <h4 className="font-bold text-foreground uppercase border-b border-border pb-1">Project Milestone Progress</h4>
              <div className="flex justify-between items-center text-xs">
                <span>Completion Status:</span>
                <span className="text-accent font-bold">{activeProject.progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={activeProject.progress}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  updateProject(activeProject.id, { progress: val });
                  refreshAllData();
                }}
                className="w-full border-border bg-muted text-primary"
              />
            </div>

            <div className="space-y-4 mb-6">
              <h4 className="font-bold text-foreground uppercase border-b border-border pb-1">Internal Project Notes</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={projectNoteInput}
                  onChange={(e) => setProjectNoteInput(e.target.value)}
                  placeholder="Add milestone log note..."
                  className="flex-1 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddProjectNote(activeProject.id);
                  }}
                />
                <button
                  onClick={() => handleAddProjectNote(activeProject.id)}
                  className="btn-primary text-xs uppercase shrink-0 px-4 h-9 min-h-0"
                >
                  Post Note
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeProject.notes?.map((n) => (
                  <div key={n.id} className="p-3 border border-border bg-muted/20 text-xs">
                    <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                      <span>{n.author}</span>
                      <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-foreground">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF PRINT / PREVIEW ESTIMATE MODAL */}
      {pdfPreviewEstimate && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="kit-card w-full max-w-3xl bg-background border border-border p-8 relative max-h-[90vh] overflow-y-auto font-mono">
            <div className="flex justify-between items-center border-b border-border pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-accent" />
                <h3 className="text-lg font-bold uppercase tracking-wider text-foreground">
                  Branded PDF Proposal - {pdfPreviewEstimate.estimateNumber}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="btn-primary text-xs uppercase tracking-wider px-3 py-1.5 h-8 min-h-0 gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button
                  onClick={() => setPdfPreviewEstimate(null)}
                  className="text-muted-foreground hover:text-foreground p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Branded Document Content */}
            <div className="bg-background text-foreground border border-border p-8 space-y-6">
              {/* Header Letterhead */}
              <div className="flex justify-between items-start border-b border-border pb-6">
                <div>
                  <h1 className="text-3xl font-light font-heading text-foreground tracking-wider">TRUMBLE MEDIA</h1>
                  <p className="text-xs text-muted-foreground font-mono mt-1">High-End Digital Agency & 3D Interactive Web</p>
                  <p className="text-[11px] text-muted-foreground font-mono">nicholas@trumblemedia.com</p>
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="px-2 py-0.5 border border-primary/40 bg-primary/10 text-accent font-bold uppercase">
                    ESTIMATE PROPOSAL
                  </span>
                  <div className="text-foreground font-bold text-sm mt-2">{pdfPreviewEstimate.estimateNumber}</div>
                  <div className="text-muted-foreground text-[11px]">
                    Date: {new Date(pdfPreviewEstimate.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-muted-foreground text-[11px]">Valid Until: {pdfPreviewEstimate.expirationDate}</div>
                </div>
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-2 gap-6 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase block mb-1">PREPARED FOR:</span>
                  <div className="font-bold text-foreground text-sm">{pdfPreviewEstimate.clientName}</div>
                  <div className="text-muted-foreground">{pdfPreviewEstimate.clientCompany}</div>
                  <div className="text-accent">{pdfPreviewEstimate.clientEmail}</div>
                </div>

                <div>
                  <span className="text-[10px] text-muted-foreground uppercase block mb-1">PROJECT SCOPE OVERVIEW:</span>
                  <p className="text-muted-foreground leading-relaxed">{pdfPreviewEstimate.scopeOfWork}</p>
                </div>
              </div>

              {/* Line Items Table */}
              <table className="w-full text-left text-xs font-mono border border-border">
                <thead className="bg-muted/60 border-b border-border text-muted-foreground uppercase">
                  <tr>
                    <th className="p-3">Service</th>
                    <th className="p-3">Description</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">Unit Price</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pdfPreviewEstimate.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-3 font-bold text-foreground">{item.service}</td>
                      <td className="p-3 text-muted-foreground">{item.description}</td>
                      <td className="p-3 text-center text-foreground">{item.quantity}</td>
                      <td className="p-3 text-right text-foreground">${item.unitPrice.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-emerald-400">${item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals Summary */}
              <div className="flex justify-end font-mono text-xs">
                <div className="w-64 space-y-2 border-t border-border pt-3">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal:</span>
                    <span className="text-foreground font-bold">${pdfPreviewEstimate.subtotal.toLocaleString()}</span>
                  </div>
                  {pdfPreviewEstimate.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount:</span>
                      <span>-${pdfPreviewEstimate.discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-foreground border-t border-border pt-2">
                    <span>Total Estimate:</span>
                    <span className="text-emerald-400">${pdfPreviewEstimate.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Payment Terms & Notes */}
              <div className="pt-4 border-t border-border text-xs text-muted-foreground font-mono">
                <span className="font-bold text-foreground uppercase block mb-1">TERMS & CONDITIONS:</span>
                <p>{pdfPreviewEstimate.notes}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ESTIMATE MODAL (CREATE / EDIT) */}
      {estimateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono text-xs">
          <div className="kit-card w-full max-w-2xl p-6 relative border border-border max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEstimateModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
              [ {editingEstimateId ? "EDIT ESTIMATE" : "ESTIMATE BUILDER"} ]
            </p>
            <h3 className="text-xl font-light font-heading mb-4 text-foreground">
              {editingEstimateId ? "Edit Client Proposal" : "Create New Estimate Proposal"}
            </h3>

            <form onSubmit={handleSaveEstimateSubmit} className="space-y-4">
              {/* Select Client */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Select Client Account *</label>
                  <select
                    value={estimateForm.clientId}
                    onChange={(e) => {
                      const c = clients.find((cli) => cli.id === e.target.value);
                      if (c) {
                        setEstimateForm({
                          ...estimateForm,
                          clientId: c.id,
                          clientName: c.name,
                          clientCompany: c.company,
                          clientEmail: c.email,
                        });
                      }
                    }}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id} className="bg-background text-foreground">
                        {c.name} ({c.company})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Expiration Date</label>
                  <input
                    type="date"
                    value={estimateForm.expirationDate}
                    onChange={(e) => setEstimateForm({ ...estimateForm, expirationDate: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-border pb-1">
                  <span className="font-bold uppercase text-foreground">Estimate Services & Line Items</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEstimateForm({
                        ...estimateForm,
                        items: [
                          ...estimateForm.items,
                          { service: "Web Design", description: "Additional custom deliverable", quantity: 1, unitPrice: 2500 },
                        ],
                      })
                    }
                    className="btn-secondary py-1 px-2.5 text-[10px] h-7 min-h-0 uppercase"
                  >
                    + Add Line Item
                  </button>
                </div>

                {estimateForm.items.map((item, index) => (
                  <div key={index} className="p-3 border border-border bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)] space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase block">Service</span>
                        <select
                          value={item.service}
                          onChange={(e) => {
                            const newItems = [...estimateForm.items];
                            newItems[index].service = e.target.value;
                            setEstimateForm({ ...estimateForm, items: newItems });
                          }}
                          className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
                        >
                          <option value="Web Design" className="bg-background text-foreground">Web Design</option>
                          <option value="App Development" className="bg-background text-foreground">App Development</option>
                          <option value="3D Experience" className="bg-background text-foreground">3D Experience</option>
                          <option value="Media Production" className="bg-background text-foreground">Media Production</option>
                        </select>
                      </div>

                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase block">Qty</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => {
                            const newItems = [...estimateForm.items];
                            newItems[index].quantity = parseInt(e.target.value, 10) || 1;
                            setEstimateForm({ ...estimateForm, items: newItems });
                          }}
                          className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase block">Unit Price ($)</span>
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => {
                            const newItems = [...estimateForm.items];
                            newItems[index].unitPrice = parseFloat(e.target.value) || 0;
                            setEstimateForm({ ...estimateForm, items: newItems });
                          }}
                          className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => {
                          const newItems = [...estimateForm.items];
                          newItems[index].description = e.target.value;
                          setEstimateForm({ ...estimateForm, items: newItems });
                        }}
                        placeholder="Deliverable description..."
                        className="flex-1 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
                      />
                      {estimateForm.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = estimateForm.items.filter((_, i) => i !== index);
                            setEstimateForm({ ...estimateForm, items: newItems });
                          }}
                          className="text-muted-foreground hover:text-destructive p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Scope & Notes */}
              <div>
                <label className="block text-muted-foreground uppercase mb-1">Project Scope Statement</label>
                <textarea
                  rows={2}
                  value={estimateForm.scopeOfWork}
                  onChange={(e) => setEstimateForm({ ...estimateForm, scopeOfWork: e.target.value })}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEstimateModalOpen(false)}
                  className="btn-secondary uppercase text-xs flex-1 h-9 min-h-0"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary uppercase text-xs flex-1 font-bold h-9 min-h-0">
                  Save Estimate Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANUAL ADD CLIENT MODAL */}
      {addClientModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono text-xs">
          <div className="kit-card w-full max-w-lg p-6 relative border border-border">
            <button
              onClick={() => setAddClientModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
              [ CLIENT REGISTRATION ]
            </p>
            <h3 className="text-xl font-light font-heading mb-4 text-foreground">Create New Client Profile</h3>

            <form onSubmit={handleCreateClientSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={clientForm.name}
                    onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Company / Org *</label>
                  <input
                    type="text"
                    required
                    value={clientForm.company}
                    onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={clientForm.email}
                    onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted-foreground uppercase mb-1">Private Client Notes</label>
                <textarea
                  rows={2}
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setAddClientModalOpen(false)}
                  className="btn-secondary uppercase text-xs flex-1 h-9 min-h-0"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary uppercase text-xs flex-1 font-bold h-9 min-h-0">
                  Save Client Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT MODAL (CREATE / EDIT) */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono text-xs">
          <div className="kit-card w-full max-w-lg p-6 relative border border-border">
            <button
              onClick={() => setProjectModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
              [ PROJECT CONTROL ]
            </p>
            <h3 className="text-xl font-light font-heading mb-4 text-foreground">
              {editingProjectId ? "Edit Active Project" : "Launch Active Project"}
            </h3>

            <form onSubmit={handleSaveProjectSubmit} className="space-y-4">
              <div>
                <label className="block text-muted-foreground uppercase mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Contract Value ($)</label>
                  <input
                    type="number"
                    required
                    value={projectForm.value}
                    onChange={(e) => setProjectForm({ ...projectForm, value: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Deadline Date</label>
                  <input
                    type="date"
                    required
                    value={projectForm.deadline}
                    onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Project Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as ProjectStatus })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="Planning" className="bg-background text-foreground">Planning</option>
                    <option value="In Progress" className="bg-background text-foreground">In Progress</option>
                    <option value="Client Review" className="bg-background text-foreground">Client Review</option>
                    <option value="Completed" className="bg-background text-foreground">Completed</option>
                    <option value="On Hold" className="bg-background text-foreground">On Hold</option>
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Completion Progress ({projectForm.progress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={projectForm.progress}
                    onChange={(e) => setProjectForm({ ...projectForm, progress: parseInt(e.target.value, 10) || 0 })}
                    className="w-full border-border bg-muted text-primary mt-2"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="btn-secondary uppercase text-xs flex-1 h-9 min-h-0"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary uppercase text-xs flex-1 font-bold h-9 min-h-0">
                  Save Project Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANUAL ADD LEAD MODAL */}
      {addLeadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono text-xs">
          <div className="kit-card w-full max-w-lg p-6 relative border border-border max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setAddLeadModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
              [ MANUAL LEAD ENTRY ]
            </p>
            <h3 className="text-xl font-light font-heading mb-1 text-foreground">Record New Prospect Lead</h3>
            <p className="text-muted-foreground mb-6">Input offline lead or referral into Trumble Media funnel</p>

            <form onSubmit={handleCreateLeadSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                    placeholder="Jane Doe"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                    placeholder=""
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={newLeadForm.company}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                    placeholder="Acme Corp"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                    placeholder=""
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Primary Service</label>
                  <select
                    value={newLeadForm.service}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, service: e.target.value as LeadService })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="Web Design" className="bg-background text-foreground">Web Design</option>
                    <option value="App Development" className="bg-background text-foreground">App Development</option>
                    <option value="Media Production" className="bg-background text-foreground">Media Production</option>
                    <option value="3D Experience" className="bg-background text-foreground">3D Experience</option>
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase mb-1">Estimated Budget</label>
                  <input
                    type="text"
                    value={newLeadForm.budget}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, budget: e.target.value })}
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                    placeholder="Estimated budget"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted-foreground uppercase mb-1">Project Details / Message</label>
                <textarea
                  rows={3}
                  value={newLeadForm.message}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, message: e.target.value })}
                  className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  placeholder="Details about project scope..."
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setAddLeadModalOpen(false)}
                  className="btn-secondary uppercase text-xs flex-1 h-9 min-h-0"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary uppercase text-xs flex-1 font-bold h-9 min-h-0">
                  Save Lead Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
