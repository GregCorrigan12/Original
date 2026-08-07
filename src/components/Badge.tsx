import clsx from "clsx";

const COLOR_MAP: Record<string, string> = {
  // compliance status
  open: "bg-red-50 text-red-700 ring-red-600/20",
  in_progress: "bg-amber-50 text-amber-700 ring-amber-600/20",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  escalated: "bg-purple-50 text-purple-700 ring-purple-600/20",
  // priority
  low: "bg-slate-100 text-slate-600 ring-slate-500/20",
  medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
  high: "bg-red-50 text-red-700 ring-red-600/20",
  // event status
  upcoming: "bg-blue-50 text-blue-700 ring-blue-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  cancelled: "bg-slate-100 text-slate-500 ring-slate-500/20",
};

export function Badge({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        COLOR_MAP[value] ?? "bg-slate-100 text-slate-600 ring-slate-500/20"
      )}
    >
      {label}
    </span>
  );
}
