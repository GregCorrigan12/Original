"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import {
  EVENT_RECURRENCES,
  EVENT_STATUSES,
  EVENT_TYPES,
} from "@/lib/constants";
import type { CalendarEvent, Community } from "@prisma/client";

type EventAction = (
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

export function EventForm({
  action,
  event,
  communities,
  fixedCommunityId,
  submitLabel,
}: {
  action: EventAction;
  event?: CalendarEvent;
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
            defaultValue={event?.communityId ?? fixedCommunityId ?? ""}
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
          defaultValue={event?.title}
          className={inputClass}
          placeholder="e.g. Landscaping contract renewal"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="type">
            Type
          </label>
          <select
            id="type"
            name="type"
            defaultValue={event?.type ?? "other"}
            className={inputClass}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="dueDate">
            Due date *
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            required
            defaultValue={toDateInputValue(event?.dueDate)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="recurrence">
            Repeats
          </label>
          <select
            id="recurrence"
            name="recurrence"
            defaultValue={event?.recurrence ?? "none"}
            className={inputClass}
          >
            {EVENT_RECURRENCES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="status">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={event?.status ?? "upcoming"}
            className={inputClass}
          >
            {EVENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="vendorName">
          Vendor / party (for contract renewals)
        </label>
        <input
          id="vendorName"
          name="vendorName"
          defaultValue={event?.vendorName ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={event?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
