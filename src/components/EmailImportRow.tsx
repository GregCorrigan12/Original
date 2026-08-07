"use client";

import { useActionState, useState } from "react";
import { importEmail } from "@/actions/email";
import type { GmailSearchResult } from "@/lib/gmail";
import type { Community } from "@prisma/client";
import { SubmitButton } from "@/components/SubmitButton";
import { formatDate } from "@/lib/format";

export function EmailImportRow({
  email,
  communities,
  defaultCommunityId,
}: {
  email: GmailSearchResult;
  communities: Community[];
  defaultCommunityId?: string;
}) {
  const [state, formAction] = useActionState(importEmail, {});
  const [linkType, setLinkType] = useState("none");

  return (
    <li className="px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{email.subject}</p>
          <p className="truncate text-xs text-slate-500">{email.from}</p>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{email.snippet}</p>
        </div>
        <span className="shrink-0 text-xs text-slate-400">{formatDate(email.receivedAt)}</span>
      </div>

      {state.success ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.success}
        </p>
      ) : (
        <form action={formAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-3">
          <input type="hidden" name="gmailMessageId" value={email.id} />
          <input type="hidden" name="gmailThreadId" value={email.threadId} />
          <input type="hidden" name="subject" value={email.subject} />
          <input type="hidden" name="fromAddress" value={email.from} />
          <input type="hidden" name="snippet" value={email.snippet} />
          <input type="hidden" name="receivedAt" value={email.receivedAt} />

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Community</label>
            <select
              name="communityId"
              required
              defaultValue={defaultCommunityId ?? ""}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-slate-900"
            >
              <option value="" disabled>
                Choose…
              </option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Also create</label>
            <select
              name="linkType"
              value={linkType}
              onChange={(e) => setLinkType(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-slate-900"
            >
              <option value="none">Just log the email</option>
              <option value="compliance">Compliance issue</option>
              <option value="event">Due date / event</option>
            </select>
          </div>

          {linkType !== "none" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Due date{linkType === "event" ? " *" : ""}
              </label>
              <input
                type="date"
                name="dueDate"
                required={linkType === "event"}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-slate-900"
              />
            </div>
          )}

          <SubmitButton className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700">
            Import
          </SubmitButton>

          {state.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
        </form>
      )}
    </li>
  );
}
