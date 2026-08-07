"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import {
  COMPLIANCE_CATEGORIES,
  COMPLIANCE_PRIORITIES,
  COMPLIANCE_STATUSES,
} from "@/lib/constants";
import type { ComplianceIssue, Community } from "@prisma/client";

type ComplianceAction = (
  prevState: { error?: string } | undefined,
  formData: FormData
) => Promise<{ error?: string } | undefined>;

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-medium text-slate-700 mb-1";

function toDateInputValue(date: Date | null | undefined): string {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

export function ComplianceForm({
  action,
  issue,
  communities,
  fixedCommunityId,
  submitLabel,
}: {
  action: ComplianceAction;
  issue?: ComplianceIssue;
  communities?: Community[];
  fixedCommunityId?: string;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {communities ? (
        <div>
          <label className={labelClass} htmlFor="communityId">
            Community *
          </label>
          <select
            id="communityId"
            name="communityId"
            required
            defaultValue={issue?.communityId ?? fixedCommunityId ?? ""}
            className={inputClass}
          >
            <option value="" disabled>
              Select a community
            </option>
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="communityId" value={fixedCommunityId} />
      )}

      <div>
        <label className={labelClass} htmlFor="title">
          Title *
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={issue?.title}
          className={inputClass}
          placeholder="e.g. Unresponsive fence violation"
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="unitAddress">
          Unit / address
        </label>
        <input
          id="unitAddress"
          name="unitAddress"
          defaultValue={issue?.unitAddress ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={issue?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="category">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={issue?.category ?? "general"}
            className={inputClass}
          >
            {COMPLIANCE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue={issue?.priority ?? "medium"}
            className={inputClass}
          >
            {COMPLIANCE_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="status">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={issue?.status ?? "open"}
            className={inputClass}
          >
            {COMPLIANCE_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="dueDate">
            Due date
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={toDateInputValue(issue?.dueDate)}
            className={inputClass}
          />
        </div>
      </div>

      <SubmitButton className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
