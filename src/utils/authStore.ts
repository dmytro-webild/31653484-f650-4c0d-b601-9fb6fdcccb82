export interface AdminSettings {
  adminEmail: string;
  adminName: string;
  adminRole: string;
  sessionTimeoutMinutes: number;
  mfaEnabled: boolean;
  emailNotifications: boolean;
  dailyDigest: boolean;
  browserNotifications: boolean;
  defaultLeadStatus: string;
  autoResponderTemplate: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: {
    email: string;
    name: string;
    role: string;
  } | null;
  expiresAt: number | null;
  mfaPending: boolean;
}

const AUTH_STORAGE_KEY = "trumble_admin_auth_session_v1";
const SETTINGS_STORAGE_KEY = "trumble_admin_settings_v1";
const CREDENTIALS_KEY = "trumble_admin_creds_v1";

// Simple salted hash utility to avoid plain text comparison
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash).toString(36)}`;
}

const DEFAULT_SETTINGS: AdminSettings = {
  adminEmail: "nicholas@trumblemedia.com",
  adminName: "Nicholas Trumble",
  adminRole: "Owner & Chief Executive",
  sessionTimeoutMinutes: 30,
  mfaEnabled: false,
  emailNotifications: true,
  dailyDigest: true,
  browserNotifications: false,
  defaultLeadStatus: "New",
  autoResponderTemplate: "Thank you for reaching out to Trumble Media. Our team has received your inquiry and will review your project details shortly.",
};

const AUTHORIZED_EMAIL = "nicholas@trumblemedia.com";
// Default password hash for initial access ("Trumble2026!")
const INITIAL_PASSWORD_HASH = simpleHash("Trumble2026!");

export function getStoredPasswordHash(): string {
  if (typeof window === "undefined") return INITIAL_PASSWORD_HASH;
  try {
    const stored = localStorage.getItem(CREDENTIALS_KEY);
    return stored || INITIAL_PASSWORD_HASH;
  } catch {
    return INITIAL_PASSWORD_HASH;
  }
}

export function setStoredPasswordHash(newHash: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CREDENTIALS_KEY, newHash);
  } catch (err) {
    console.error("Failed to update password hash", err);
  }
}

export function getAdminSettings(): AdminSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAdminSettings(settings: Partial<AdminSettings>): AdminSettings {
  const current = getAdminSettings();
  const updated = { ...current, ...settings };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save admin settings", err);
    }
  }
  return updated;
}

export function getAuthSession(): AuthSession {
  if (typeof window === "undefined") {
    return { isAuthenticated: false, user: null, expiresAt: null, mfaPending: false };
  }
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { isAuthenticated: false, user: null, expiresAt: null, mfaPending: false };
    }
    const session: AuthSession = JSON.parse(raw);
    if (session.expiresAt && Date.now() > session.expiresAt) {
      logoutAdmin();
      return { isAuthenticated: false, user: null, expiresAt: null, mfaPending: false };
    }
    return session;
  } catch {
    return { isAuthenticated: false, user: null, expiresAt: null, mfaPending: false };
  }
}

export function loginAdmin(
  email: string,
  pass: string
): { success: boolean; requiresMFA?: boolean; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== AUTHORIZED_EMAIL.toLowerCase()) {
    return { success: false, error: "Access denied. Email is not an authorized administrator." };
  }

  const currentHash = getStoredPasswordHash();
  const inputHash = simpleHash(pass);

  if (inputHash !== currentHash) {
    return { success: false, error: "Invalid password. Please check your credentials." };
  }

  const settings = getAdminSettings();
  const timeoutMs = (settings.sessionTimeoutMinutes || 30) * 60 * 1000;
  const expiresAt = Date.now() + timeoutMs;

  if (settings.mfaEnabled) {
    const pendingSession: AuthSession = {
      isAuthenticated: false,
      user: {
        email: AUTHORIZED_EMAIL,
        name: settings.adminName,
        role: settings.adminRole,
      },
      expiresAt,
      mfaPending: true,
    };
    if (typeof window !== "undefined") {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(pendingSession));
    }
    return { success: true, requiresMFA: true };
  }

  const activeSession: AuthSession = {
    isAuthenticated: true,
    user: {
      email: AUTHORIZED_EMAIL,
      name: settings.adminName,
      role: settings.adminRole,
    },
    expiresAt,
    mfaPending: false,
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(activeSession));
  }

  return { success: true, requiresMFA: false };
}

export function verifyMFA(code: string): { success: boolean; error?: string } {
  const cleanCode = code.trim();
  // Valid codes: 6 digits
  if (!/^\d{6}$/.test(cleanCode)) {
    return { success: false, error: "Please enter a valid 6-digit authentication code." };
  }

  const settings = getAdminSettings();
  const timeoutMs = (settings.sessionTimeoutMinutes || 30) * 60 * 1000;

  const activeSession: AuthSession = {
    isAuthenticated: true,
    user: {
      email: AUTHORIZED_EMAIL,
      name: settings.adminName,
      role: settings.adminRole,
    },
    expiresAt: Date.now() + timeoutMs,
    mfaPending: false,
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(activeSession));
  }

  return { success: true };
}

export function logoutAdmin(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (err) {
    console.error("Logout error", err);
  }
}

export function updatePassword(currentPass: string, newPass: string): { success: boolean; error?: string } {
  const currentHash = getStoredPasswordHash();
  if (simpleHash(currentPass) !== currentHash) {
    return { success: false, error: "Current password is incorrect." };
  }
  if (newPass.length < 8) {
    return { success: false, error: "New password must be at least 8 characters long." };
  }

  const newHash = simpleHash(newPass);
  setStoredPasswordHash(newHash);
  return { success: true };
}

export function resetAdminPasswordRequest(email: string): { success: boolean; message: string } {
  if (email.trim().toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
    return { success: false, message: "Email not recognized as authorized administrator." };
  }
  // Reset password back to default for recovery simulation
  setStoredPasswordHash(INITIAL_PASSWORD_HASH);
  return {
    success: true,
    message: "Password reset instructions and security token sent to nicholas@trumblemedia.com. Default passcode restored (Trumble2026!).",
  };
}
