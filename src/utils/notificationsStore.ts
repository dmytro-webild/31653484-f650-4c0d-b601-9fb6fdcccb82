import { getLeads } from "./leadsStore";
import { getClients } from "./clientsStore";
import { getEstimates } from "./estimatesStore";
import { getProjects } from "./projectsStore";

export type NotificationType = "lead" | "followup" | "overdue_project" | "pending_estimate";

export interface DashboardNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  linkTab: "leads" | "clients" | "estimates" | "projects";
  targetId?: string;
  severity: "info" | "warning" | "urgent";
}

const DISMISSED_KEY = "trumble_dismissed_notifications_v1";

export function getDismissedNotificationIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function dismissNotification(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = getDismissedNotificationIds();
    if (!current.includes(id)) {
      const updated = [...current, id];
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(updated));
    }
  } catch (err) {
    console.error("Failed to dismiss notification", err);
  }
}

export function generateDashboardNotifications(): DashboardNotification[] {
  const notifications: DashboardNotification[] = [];
  const dismissed = getDismissedNotificationIds();

  const leads = getLeads();
  const clients = getClients();
  const estimates = getEstimates();
  const projects = getProjects();

  const todayStr = new Date().toISOString().slice(0, 10);
  const nowMs = Date.now();

  // 1. New Leads Alerts
  leads.forEach((l) => {
    if (l.status === "New") {
      const notifId = `notif_lead_${l.id}`;
      if (!dismissed.includes(notifId)) {
        notifications.push({
          id: notifId,
          type: "lead",
          title: "New Lead Inquiry",
          message: `${l.name} from ${l.company || "Direct Client"} submitted a request for ${l.service}.`,
          timestamp: l.createdAt,
          linkTab: "leads",
          targetId: l.id,
          severity: "info",
        });
      }
    }
  });

  // 2. Upcoming Follow-Ups (clients with last contacted > 5 days ago or leads in Contacted/Qualified status)
  clients.forEach((c) => {
    const lastContactMs = new Date(c.contactDates?.lastContacted || c.createdAt).getTime();
    const daysSince = Math.floor((nowMs - lastContactMs) / (1000 * 60 * 60 * 24));
    if (daysSince >= 5 && c.status === "Active") {
      const notifId = `notif_follow_${c.id}`;
      if (!dismissed.includes(notifId)) {
        notifications.push({
          id: notifId,
          type: "followup",
          title: "Client Follow-Up Due",
          message: `${c.name} (${c.company}) has not been contacted in ${daysSince} days.`,
          timestamp: c.contactDates?.lastContacted || c.createdAt,
          linkTab: "clients",
          targetId: c.id,
          severity: "warning",
        });
      }
    }
  });

  // 3. Pending Estimates (Estimates in Draft or Sent status)
  estimates.forEach((e) => {
    if (e.status === "Draft" || e.status === "Sent") {
      const notifId = `notif_est_${e.id}`;
      if (!dismissed.includes(notifId)) {
        notifications.push({
          id: notifId,
          type: "pending_estimate",
          title: `Pending Estimate ${e.estimateNumber}`,
          message: `Estimate for ${e.clientCompany} ($${e.total.toLocaleString()}) status is "${e.status}". Expires ${e.expirationDate}.`,
          timestamp: e.updatedAt || e.createdAt,
          linkTab: "estimates",
          targetId: e.id,
          severity: e.status === "Sent" ? "warning" : "info",
        });
      }
    }
  });

  // 4. Overdue Projects (Projects active past deadline)
  projects.forEach((p) => {
    if (p.status !== "Completed" && p.deadline) {
      const isOverdue = p.deadline < todayStr;
      if (isOverdue) {
        const notifId = `notif_proj_${p.id}`;
        if (!dismissed.includes(notifId)) {
          notifications.push({
            id: notifId,
            type: "overdue_project",
            title: `Overdue Project Alert`,
            message: `"${p.name}" deadline was ${p.deadline}. Progress is currently at ${p.progress}%.`,
            timestamp: p.updatedAt || p.createdAt,
            linkTab: "projects",
            targetId: p.id,
            severity: "urgent",
          });
        }
      }
    }
  });

  // Sort by severity (urgent > warning > info) then date
  const severityScore = { urgent: 3, warning: 2, info: 1 };
  notifications.sort((a, b) => {
    if (severityScore[b.severity] !== severityScore[a.severity]) {
      return severityScore[b.severity] - severityScore[a.severity];
    }
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return notifications;
}
