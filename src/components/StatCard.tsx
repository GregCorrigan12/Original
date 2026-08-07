import type { LucideIcon } from "lucide-react";
import clsx from "clsx";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "warning" | "danger";
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div
          className={clsx(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            tone === "danger" && "bg-red-50 text-red-600",
            tone === "warning" && "bg-amber-50 text-amber-600",
            tone === "default" && "bg-indigo-50 text-indigo-600"
          )}
        >
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
