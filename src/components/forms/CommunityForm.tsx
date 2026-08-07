"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import type { Community } from "@prisma/client";

type CommunityAction = (
  prevState: { error?: string } | undefined,
  formData: FormData
) => Promise<{ error?: string } | undefined>;

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";
const labelClass = "block text-sm font-medium text-slate-700 mb-1";

export function CommunityForm({
  action,
  community,
  submitLabel,
}: {
  action: CommunityAction;
  community?: Community;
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

      <div>
        <label className={labelClass} htmlFor="name">
          Community name *
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={community?.name}
          className={inputClass}
          placeholder="e.g. Willow Creek HOA"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="addressLine1">
            Address
          </label>
          <input
            id="addressLine1"
            name="addressLine1"
            defaultValue={community?.addressLine1 ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="units">
            Number of units
          </label>
          <input
            id="units"
            name="units"
            type="number"
            min={0}
            defaultValue={community?.units ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="city">
            City
          </label>
          <input
            id="city"
            name="city"
            defaultValue={community?.city ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="state">
            State
          </label>
          <input
            id="state"
            name="state"
            defaultValue={community?.state ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="zip">
            ZIP
          </label>
          <input
            id="zip"
            name="zip"
            defaultValue={community?.zip ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="managementCompany">
          Management company
        </label>
        <input
          id="managementCompany"
          name="managementCompany"
          defaultValue={community?.managementCompany ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="boardContactName">
            Board contact name
          </label>
          <input
            id="boardContactName"
            name="boardContactName"
            defaultValue={community?.boardContactName ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="boardContactEmail">
            Board contact email
          </label>
          <input
            id="boardContactEmail"
            name="boardContactEmail"
            type="email"
            defaultValue={community?.boardContactEmail ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="boardContactPhone">
            Board contact phone
          </label>
          <input
            id="boardContactPhone"
            name="boardContactPhone"
            defaultValue={community?.boardContactPhone ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={community?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
