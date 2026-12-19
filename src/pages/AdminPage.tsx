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
  CheckCircle2,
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

type TabType = "overview" | "leads" | "clients" | "estimates" | "projects" | "analytics" | "settings";

export default function AdminPage() {
  const [session, setSession] = useState<AuthSession>(getAuthSession());
  const [settings, setSettings] = useState<AdminSettings>(getAdminSettings());
  const [leads, setLeads] = useState<Lead[]>(getLeads());
  const [activeTab, setActiveTab] = useState<TabType>("overview");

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

  // Leads Filter & Selection state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [serviceFilter, setServiceFilter] = useState<string>("All");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false);

  // Add Lead Form State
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

  // Lead Note State
  const [noteInput, setNoteInput] = useState("");

  // Settings Forms State
  const [passChange, setPassChange] = useState({ current: "", newPass: "", confirm: "" });
  const [settingsNotice, setSettingsNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sync leads from localStorage periodically or when changed
  const refreshData = () => {
    setLeads(getLeads());
    setSession(getAuthSession());
    setSettings(getAdminSettings());
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Handle Login Submit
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
      const newSession = getAuthSession();
      setSession(newSession);
    }, 400);
  };

  // Handle MFA Verification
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

  // Handle Reset Password Submit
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

  // Handle Logout
  const handleLogout = () => {
    logoutAdmin();
    setSession(getAuthSession());
    setActiveTab("overview");
  };

  // Handle Status Update
  const handleStatusChange = (id: string, newStatus: LeadStatus) => {
    updateLeadStatus(id, newStatus);
    refreshData();
  };

  // Handle Note Submission
  const handleAddNote = (id: string) => {
    if (!noteInput.trim()) return;
    addLeadNote(id, noteInput.trim(), settings.adminName);
    setNoteInput("");
    refreshData();
  };

  // Handle Manual Add Lead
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
    refreshData();
  };

  // Handle Delete Lead
  const handleDeleteLead = (id: string) => {
    if (window.confirm("Are you sure you want to delete this lead record?")) {
      deleteLead(id);
      if (selectedLeadId === id) setSelectedLeadId(null);
      refreshData();
    }
  };

  // Filtered Leads calculation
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

  // Lead Counts
  const newLeadsCount = leads.filter((l) => l.status === "New").length;
  const qualifiedCount = leads.filter((l) => l.status === "Qualified").length;
  const wonCount = leads.filter((l) => l.status === "Won").length;

  const activeLead = leads.find((l) => l.id === selectedLeadId);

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
            <p className="text-xs font-mono text-muted-foreground mt-2 uppercase tracking-wider">Private Executive Portal</p>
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
                  <Lock className="w-4 h-4" /> Authenticate Dashboard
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
                [ ADMIN PORTAL v1.0 ]
              </span>
            </a>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 font-mono text-xs">
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "leads", label: "Leads", icon: Users, badge: newLeadsCount },
                { id: "clients", label: "Clients", icon: Briefcase, soon: true },
                { id: "estimates", label: "Estimates", icon: FileText, soon: true },
                { id: "projects", label: "Projects", icon: FolderKanban, soon: true },
                { id: "analytics", label: "Analytics", icon: BarChart3, soon: true },
                { id: "settings", label: "Settings", icon: Settings },
              ] as Array<{ id: TabType; label: string; icon: typeof LayoutDashboard; badge?: number; soon?: boolean }>
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 uppercase tracking-wider transition-colors border-l-2 ${
                    isActive
                      ? "bg-primary/15 text-accent border-primary"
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
                  ) : item.soon ? (
                    <span className="text-[9px] text-muted-foreground border border-border px-1">SOON</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-border bg-[color-mix(in_srgb,var(--background)_95%,transparent)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 border border-border bg-primary/20 text-accent flex items-center justify-center font-mono text-xs">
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
                <option value="clients">Clients</option>
                <option value="estimates">Estimates</option>
                <option value="projects">Projects</option>
                <option value="analytics">Analytics</option>
                <option value="settings">Settings</option>
              </select>
            </div>

            <div className="hidden md:flex items-center gap-2 text-muted-foreground">
              <span>ADMIN</span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
              <span className="text-foreground font-semibold">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-400 border border-emerald-900/60 bg-emerald-950/30 px-2.5 py-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 animate-pulse" />
              LIVE FUNNEL ACTIVE
            </span>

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
              {/* Header Title */}
              <div>
                <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                  [ DASHBOARD TELEMETRY ]
                </p>
                <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Overview & Analytics</h2>
                <p className="text-xs text-muted-foreground font-mono mt-1">Real-time inquiries pipeline for Trumble Media</p>
              </div>

              {/* KPI Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="kit-card p-6 relative overflow-hidden group border border-border">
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
                    <span>Upward trend this month</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden group border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">New Inquiries</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-accent">{newLeadsCount}</h3>
                    </div>
                    <div className="p-2 bg-accent/10 border border-accent/30 text-accent">
                      <Bell className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Requires response</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden group border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Qualified Pipeline</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-foreground">{qualifiedCount}</h3>
                    </div>
                    <div className="p-2 bg-primary/10 border border-primary/30 text-accent">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-accent">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>High intent prospects</span>
                  </div>
                </div>

                <div className="kit-card p-6 relative overflow-hidden group border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Won Projects</p>
                      <h3 className="text-3xl font-light font-heading mt-2 text-emerald-400">{wonCount}</h3>
                    </div>
                    <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                      <Briefcase className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Contract signed</span>
                  </div>
                </div>
              </div>

              {/* Charts & Breakdown Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Chart - Monthly Inquiries Trend */}
                <div className="lg:col-span-2 kit-card p-6 border border-border">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-light text-xl font-heading">Lead Acquisition Trend</h3>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">Monthly breakdown of website inquiries</p>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground border border-border px-2 py-1">[ 2026 Q1 ]</span>
                  </div>

                  {/* Custom SVG / Bar Graph */}
                  <div className="h-48 flex items-end justify-between gap-3 pt-6 border-b border-border pb-2">
                    {[
                      { month: "Oct", val: 4, height: "35%" },
                      { month: "Nov", val: 7, height: "55%" },
                      { month: "Dec", val: 9, height: "70%" },
                      { month: "Jan", val: 12, height: "85%" },
                      { month: "Feb", val: 8, height: "60%" },
                      { month: "Mar", val: 15, height: "100%" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                        <span className="text-[10px] font-mono text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.val} leads
                        </span>
                        <div className="w-full bg-muted overflow-hidden h-36 flex items-end">
                          <div
                            style={{ height: item.height }}
                            className="w-full bg-gradient-to-t from-primary to-accent group-hover:from-accent group-hover:to-primary transition-all duration-300"
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground uppercase">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Service Breakdown */}
                <div className="kit-card p-6 border border-border">
                  <h3 className="font-light text-xl font-heading mb-1">Service Demand</h3>
                  <p className="text-xs text-muted-foreground font-mono mb-6">Distribution by service category</p>

                  <div className="space-y-4">
                    {[
                      { label: "Web Design", pct: "40%", bar: "bg-primary" },
                      { label: "App Development", pct: "30%", bar: "bg-accent" },
                      { label: "Media Production", pct: "18%", bar: "bg-primary/70" },
                      { label: "3D Experience", pct: "12%", bar: "bg-accent/70" },
                    ].map((svc, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-xs font-mono mb-1 uppercase">
                          <span className="text-foreground">{svc.label}</span>
                          <span className="text-accent">{svc.pct}</span>
                        </div>
                        <div className="w-full h-2 bg-muted">
                          <div className={`h-full ${svc.bar}`} style={{ width: svc.pct }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Lead Inquiries Table */}
              <div className="kit-card border border-border overflow-hidden">
                <div className="p-5 border-b border-border flex justify-between items-center">
                  <div>
                    <h3 className="font-light text-xl font-heading">Recent Inquiries</h3>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">Latest client contacts submitted to Trumble Media</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("leads")}
                    className="btn-link text-xs text-accent font-mono uppercase"
                  >
                    View All Leads ({leads.length}) →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-muted/60 border-b border-border text-muted-foreground uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Client & Company</th>
                        <th className="p-4">Service</th>
                        <th className="p-4">Budget</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {leads.slice(0, 5).map((lead) => (
                        <tr key={lead.id} className="hover:bg-muted/30 transition-colors">
                          <td className="p-4">
                            <div className="font-semibold text-foreground">{lead.name}</div>
                            <div className="text-[11px] text-muted-foreground">{lead.company}</div>
                          </td>
                          <td className="p-4 text-foreground">{lead.service}</td>
                          <td className="p-4 text-emerald-400 font-bold">{lead.budget}</td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 text-[10px] uppercase font-bold border ${
                                lead.status === "New"
                                  ? "bg-accent/10 border-accent text-accent"
                                  : lead.status === "Qualified"
                                  ? "bg-primary/20 border-primary text-accent"
                                  : lead.status === "Won"
                                  ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                                  : "bg-muted border-border text-muted-foreground"
                              }`}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="p-4 text-muted-foreground">{new Date(lead.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedLeadId(lead.id);
                                setActiveTab("leads");
                              }}
                              className="btn-secondary py-1 px-3 text-xs h-8 min-h-0"
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. LEADS TAB */}
          {activeTab === "leads" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground mb-1">
                    [ PROSPECT PIPELINE ]
                  </p>
                  <h2 className="text-3xl font-light font-heading tracking-tight text-foreground">Lead Management</h2>
                  <p className="text-xs text-muted-foreground font-mono mt-1">Review, status-track, and manage all incoming client inquiries</p>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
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
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, company, service..."
                    className="w-full bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border pl-9 pr-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Status Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground uppercase">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="All" className="bg-background text-foreground">All Statuses ({leads.length})</option>
                    <option value="New" className="bg-background text-foreground">New ({leads.filter((l) => l.status === "New").length})</option>
                    <option value="Contacted" className="bg-background text-foreground">Contacted</option>
                    <option value="Qualified" className="bg-background text-foreground">Qualified</option>
                    <option value="Proposal Sent" className="bg-background text-foreground">Proposal Sent</option>
                    <option value="Won" className="bg-background text-foreground">Won</option>
                    <option value="Lost" className="bg-background text-foreground">Lost</option>
                  </select>
                </div>

                {/* Service Dropdown */}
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
                            <td className="p-4 text-right space-x-2">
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

          {/* 3. CLIENTS TAB (COMING SOON) */}
          {activeTab === "clients" && (
            <div className="kit-card p-12 text-center max-w-xl mx-auto my-12 border border-border">
              <div className="w-12 h-12 border border-border bg-primary/20 text-accent mx-auto flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6" />
              </div>
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-3">
                [ PHASE 2 ROADMAP ]
              </p>
              <h2 className="text-2xl font-light font-heading text-foreground mb-2">Client Management Hub</h2>
              <p className="text-xs text-muted-foreground font-mono mb-6">
                Client portal accounts, contract archives, active client directories, and billing histories will be enabled in Phase 2.
              </p>
              <button onClick={() => setActiveTab("leads")} className="btn-primary font-mono text-xs uppercase tracking-wider">
                Back to Active Leads
              </button>
            </div>
          )}

          {/* 4. ESTIMATES TAB (COMING SOON) */}
          {activeTab === "estimates" && (
            <div className="kit-card p-12 text-center max-w-xl mx-auto my-12 border border-border">
              <div className="w-12 h-12 border border-border bg-accent/20 text-accent mx-auto flex items-center justify-center mb-4">
                <FileText className="w-6 h-6" />
              </div>
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-3">
                [ PHASE 2 ROADMAP ]
              </p>
              <h2 className="text-2xl font-light font-heading text-foreground mb-2">Interactive Estimate Generator</h2>
              <p className="text-xs text-muted-foreground font-mono mb-6">
                Automated PDF proposal generation, scope calculators, and deposit invoicing integrations are scheduled for Phase 2.
              </p>
              <button onClick={() => setActiveTab("leads")} className="btn-primary font-mono text-xs uppercase tracking-wider">
                Back to Active Leads
              </button>
            </div>
          )}

          {/* 5. PROJECTS TAB (COMING SOON) */}
          {activeTab === "projects" && (
            <div className="kit-card p-12 text-center max-w-xl mx-auto my-12 border border-border">
              <div className="w-12 h-12 border border-border bg-primary/20 text-accent mx-auto flex items-center justify-center mb-4">
                <FolderKanban className="w-6 h-6" />
              </div>
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-3">
                [ PHASE 2 ROADMAP ]
              </p>
              <h2 className="text-2xl font-light font-heading text-foreground mb-2">Project Kanban & Milestone Delivery</h2>
              <p className="text-xs text-muted-foreground font-mono mb-6">
                Active project boards, client feedback loops, and asset handoffs will be activated in Phase 2.
              </p>
              <button onClick={() => setActiveTab("leads")} className="btn-primary font-mono text-xs uppercase tracking-wider">
                Back to Active Leads
              </button>
            </div>
          )}

          {/* 6. ANALYTICS TAB (COMING SOON) */}
          {activeTab === "analytics" && (
            <div className="kit-card p-12 text-center max-w-xl mx-auto my-12 border border-border">
              <div className="w-12 h-12 border border-border bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-emerald-400 mb-3">
                [ PHASE 2 ROADMAP ]
              </p>
              <h2 className="text-2xl font-light font-heading text-foreground mb-2">Advanced Conversion Analytics</h2>
              <p className="text-xs text-muted-foreground font-mono mb-6">
                Heatmaps, traffic channel attribution, and funnel drop-off analytics will be available in Phase 2.
              </p>
              <button onClick={() => setActiveTab("overview")} className="btn-primary font-mono text-xs uppercase tracking-wider">
                Back to Overview
              </button>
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

              {/* Notification Preferences */}
              <div className="kit-card p-6 border border-border">
                <h3 className="font-light text-xl font-heading mb-4 text-foreground flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-400" /> Notifications & Alerts
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <label className="flex items-center justify-between p-3.5 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]">
                    <span className="text-foreground">Instant Email Alert on New Website Inquiry</span>
                    <input
                      type="checkbox"
                      checked={settings.emailNotifications}
                      onChange={(e) => {
                        const updated = saveAdminSettings({ emailNotifications: e.target.checked });
                        setSettings(updated);
                      }}
                      className="w-4 h-4 bg-muted border-border text-primary"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3.5 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]">
                    <span className="text-foreground">Daily Executive Summary Digest</span>
                    <input
                      type="checkbox"
                      checked={settings.dailyDigest}
                      onChange={(e) => {
                        const updated = saveAdminSettings({ dailyDigest: e.target.checked });
                        setSettings(updated);
                      }}
                      className="w-4 h-4 bg-muted border-border text-primary"
                    />
                  </label>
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

            {/* Header info */}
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

            {/* Status Update Control */}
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

            {/* Contact Details Grid */}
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

            {/* Inquiry Message Box */}
            <div className="mb-6 font-mono text-xs">
              <span className="uppercase text-muted-foreground block mb-2">Original Client Inquiry:</span>
              <div className="p-4 border border-border bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] text-foreground/90 leading-relaxed whitespace-pre-wrap">
                "{activeLead.message}"
              </div>
            </div>

            {/* Internal Notes Section */}
            <div className="mb-6 space-y-4 font-mono text-xs">
              <span className="uppercase text-muted-foreground block">Internal Executive Notes ({activeLead.notes?.length || 0}):</span>

              {/* Add Note Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add private note or phone call summary..."
                  className="flex-1 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] border border-border px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddNote(activeLead.id);
                  }}
                />
                <button
                  onClick={() => handleAddNote(activeLead.id)}
                  className="btn-primary text-xs uppercase shrink-0 px-4 h-9 min-h-0"
                >
                  Post Note
                </button>
              </div>

              {/* Notes List */}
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

            {/* Direct Email Action */}
            <div className="mt-auto pt-4 border-t border-border flex gap-3">
              <a
                href={`mailto:${activeLead.email}?subject=Trumble Media - Regarding your ${activeLead.service} inquiry`}
                className="btn-primary text-xs font-mono uppercase tracking-wider text-center flex-1 flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" /> Direct Email Client
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL ADD LEAD MODAL */}
      {addLeadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="kit-card w-full max-w-lg p-6 relative border border-border max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setAddLeadModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-accent mb-1">
              [ MANUAL LEAD ENTRY ]
            </p>
            <h3 className="text-xl font-light font-heading mb-1 text-foreground">Record New Prospect Lead</h3>
            <p className="text-xs font-mono text-muted-foreground mb-6">Input offline lead or referral into Trumble Media funnel</p>

            <form onSubmit={handleCreateLeadSubmit} className="space-y-4 text-xs font-mono">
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
                <button
                  type="submit"
                  className="btn-primary uppercase text-xs flex-1 font-bold h-9 min-h-0"
                >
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
