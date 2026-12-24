export type UserRole = "student" | "mentor" | "core_admin";

const SYNTHETIC_EMAIL_DOMAIN = "phone.omegax.local";

/**
 * Strips spaces, dashes, and an optional leading +91/91/0 country prefix
 * so Indian 10-digit mobile numbers map consistently.
 */
export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(input: string): boolean {
  const normalized = normalizeMobile(input);
  return /^[6-9]\d{9}$/.test(normalized);
}

/**
 * Maps a 10-digit mobile number to an internal Supabase Auth email address.
 * This lets us use free Email + Password auth with zero SMS/OTP charges while
 * users only ever see and enter their mobile number + password.
 */
export function mobileToAuthEmail(mobile: string): string {
  const normalized = normalizeMobile(mobile);
  return `${normalized}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "core_admin":
      return "/admin";
    case "mentor":
      return "/mentor";
    case "student":
    default:
      return "/student";
  }
}

export function isUserRole(value: unknown): value is UserRole {
  return value === "student" || value === "mentor" || value === "core_admin";
}
