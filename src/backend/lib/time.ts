export function countSlaAlerts(
  pendingSubmissions: { submitted_at: string }[],
  thresholdHours = 6
): number {
  const cutoffMs = Date.now() - thresholdHours * 60 * 60 * 1000;
  return pendingSubmissions.filter(
    (s) => new Date(s.submitted_at).getTime() <= cutoffMs
  ).length;
}

export function getSlaHoursRemaining(submittedAtIso: string, slaHours = 8): number {
  const submittedMs = new Date(submittedAtIso).getTime();
  return Math.max(0, slaHours - (Date.now() - submittedMs) / (1000 * 60 * 60));
}

export function getMinutesUntil(isoDate: string): number {
  return Math.round((new Date(isoDate).getTime() - Date.now()) / (1000 * 60));
}

export function getHoursUntil(isoDate: string): number {
  return Math.max(0, Math.round((new Date(isoDate).getTime() - Date.now()) / (1000 * 60 * 60)));
}

export function getDaysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}
