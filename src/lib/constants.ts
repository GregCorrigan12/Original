export const COMPLIANCE_CATEGORIES = [
  { value: "architectural", label: "Architectural" },
  { value: "landscaping", label: "Landscaping" },
  { value: "parking", label: "Parking" },
  { value: "noise", label: "Noise" },
  { value: "maintenance", label: "Maintenance" },
  { value: "general", label: "General" },
] as const;

export const COMPLIANCE_STATUSES = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "escalated", label: "Escalated" },
] as const;

export const COMPLIANCE_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export const EVENT_TYPES = [
  { value: "board_meeting", label: "Board Meeting" },
  { value: "annual_meeting", label: "Annual Meeting" },
  { value: "contract_renewal", label: "Contract Renewal" },
  { value: "inspection", label: "Inspection" },
  { value: "other", label: "Other" },
] as const;

export const EVENT_RECURRENCES = [
  { value: "none", label: "Does not repeat" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
] as const;

export const EVENT_STATUSES = [
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export function labelFor(
  list: ReadonlyArray<{ value: string; label: string }>,
  value: string
): string {
  return list.find((item) => item.value === value)?.label ?? value;
}
