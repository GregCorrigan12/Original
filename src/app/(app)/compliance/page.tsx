import Link from "next/link";
import clsx from "clsx";
import { db } from "@/lib/db";
import { Badge } from "@/components/Badge";
import { QuickComplianceStatus } from "@/components/QuickComplianceStatus";
import { formatDate, isOverdue } from "@/lib/format";
import {
  COMPLIANCE_CATEGORIES,
  COMPLIANCE_PRIORITIES,
  COMPLIANCE_STATUSES,
  labelFor,
} from "@/lib/constants";
import type { Prisma } from "@prisma/client";

export default async function CompliancePage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string; status?: string; priority?: string }>;
}) {
  const { community, status, priority } = await searchParams;

  const where: Prisma.ComplianceIssueWhereInput = {};
  if (community) where.communityId = community;
  if (status) where.status = status;
  if (priority) where.priority = priority;

  const [issues, communities] = await Promise.all([
    db.complianceIssue.findMany({
      where,
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
      include: { community: true },
    }),
    db.community.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Compliance issues</h1>
        <p className="text-sm text-slate-500">Across all {communities.length} communities</p>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <FilterSelect name="community" label="Community" value={community} options={communities.map((c) => ({ value: c.id, label: c.name }))} />
        <FilterSelect name="status" label="Status" value={status} options={COMPLIANCE_STATUSES} />
        <FilterSelect name="priority" label="Priority" value={priority} options={COMPLIANCE_PRIORITIES} />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Apply filters
        </button>
        {(community || status || priority) && (
          <Link href="/compliance" className="text-sm text-slate-500 hover:text-slate-700">
            Clear
          </Link>
        )}
      </form>

      {issues.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No compliance issues match these filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Issue</th>
                <th className="px-4 py-3 font-medium">Community</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/communities/${issue.communityId}/compliance/${issue.id}/edit`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {issue.title}
                    </Link>
                    {issue.unitAddress && (
                      <p className="text-xs text-slate-500">{issue.unitAddress}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/communities/${issue.communityId}`}
                      className="text-slate-600 hover:text-indigo-600"
                    >
                      {issue.community.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {labelFor(COMPLIANCE_CATEGORIES, issue.category)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={issue.priority} label={labelFor(COMPLIANCE_PRIORITIES, issue.priority)} />
                  </td>
                  <td
                    className={clsx(
                      "px-4 py-3",
                      issue.dueDate && isOverdue(issue.dueDate) && issue.status !== "resolved"
                        ? "font-medium text-red-600"
                        : "text-slate-600"
                    )}
                  >
                    {formatDate(issue.dueDate)}
                  </td>
                  <td className="px-4 py-3">
                    <QuickComplianceStatus
                      issueId={issue.id}
                      communityId={issue.communityId}
                      status={issue.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: ReadonlyArray<{ value: string; label: string }>;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-500">{label}</label>
      <select
        name={name}
        defaultValue={value ?? ""}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
