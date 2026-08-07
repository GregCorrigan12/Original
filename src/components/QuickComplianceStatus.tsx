"use client";

import { useTransition } from "react";
import { setComplianceStatus } from "@/actions/compliance";
import { COMPLIANCE_STATUSES } from "@/lib/constants";

export function QuickComplianceStatus({
  issueId,
  communityId,
  status,
}: {
  issueId: string;
  communityId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={isPending}
      onChange={(e) => {
        const next = e.target.value;
        startTransition(() => {
          setComplianceStatus(issueId, communityId, next);
        });
      }}
      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 disabled:opacity-50"
    >
      {COMPLIANCE_STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
