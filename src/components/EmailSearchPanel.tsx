"use client";

import { useActionState } from "react";
import { searchEmails } from "@/actions/email";
import type { SearchState } from "@/actions/email";
import { EmailImportRow } from "@/components/EmailImportRow";
import { SubmitButton } from "@/components/SubmitButton";
import type { Community } from "@prisma/client";
import { Search } from "lucide-react";

const initialState: SearchState = { query: "", results: [] };

export function EmailSearchPanel({
  communities,
  defaultCommunityId,
}: {
  communities: Community[];
  defaultCommunityId?: string;
}) {
  const [state, formAction] = useActionState(searchEmails, initialState);

  return (
    <div className="space-y-4">
      <form action={formAction} className="flex gap-2">
        <input
          name="query"
          defaultValue={state.query}
          placeholder='Gmail search, e.g. "hoa contract" or from:vendor@example.com'
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <SubmitButton
          pendingLabel="Searching…"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Search size={16} /> Search
        </SubmitButton>
      </form>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      {state.results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {state.results.map((email) => (
            <EmailImportRow
              key={email.id}
              email={email}
              communities={communities}
              defaultCommunityId={defaultCommunityId}
            />
          ))}
        </ul>
      )}

      {!state.error && state.results.length === 0 && state.query && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No emails matched that search.
        </p>
      )}
    </div>
  );
}
