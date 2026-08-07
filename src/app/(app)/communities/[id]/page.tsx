import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import {
  Pencil,
  Plus,
  MapPin,
  Users,
  Phone,
  Mail as MailIcon,
  Building,
} from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/Badge";
import { formatDate, isOverdue } from "@/lib/format";
import {
  COMPLIANCE_PRIORITIES,
  COMPLIANCE_STATUSES,
  EVENT_STATUSES,
  EVENT_TYPES,
  labelFor,
} from "@/lib/constants";
import type { Community, ComplianceIssue, CalendarEvent, ImportedEmail } from "@prisma/client";

type CommunityWithRelations = Community & {
  complianceIssues: ComplianceIssue[];
  events: CalendarEvent[];
  emails: ImportedEmail[];
};

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "compliance", label: "Compliance" },
  { key: "calendar", label: "Due Dates" },
  { key: "emails", label: "Emails" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default async function CommunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  const activeTab: TabKey = TABS.some((t) => t.key === tab)
    ? (tab as TabKey)
    : "overview";

  const community = await db.community.findUnique({
    where: { id },
    include: {
      complianceIssues: { orderBy: [{ status: "asc" }, { dueDate: "asc" }] },
      events: { orderBy: { dueDate: "asc" } },
      emails: { orderBy: { receivedAt: "desc" } },
    },
  });

  if (!community) notFound();

  const openIssueCount = community.complianceIssues.filter((i) =>
    ["open", "in_progress", "escalated"].includes(i.status)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">{community.name}</h1>
            {openIssueCount > 0 && (
              <Badge value="open" label={`${openIssueCount} open`} />
            )}
          </div>
          {(community.city || community.state) && (
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
              <MapPin size={14} />
              {[community.addressLine1, community.city, community.state, community.zip]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
        </div>
        <Link
          href={`/communities/${id}/edit`}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Pencil size={14} /> Edit
        </Link>
      </div>

      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.key === "overview" ? `/communities/${id}` : `/communities/${id}?tab=${t.key}`}
              className={clsx(
                "border-b-2 px-1 pb-3 text-sm font-medium",
                activeTab === t.key
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              )}
            >
              {t.label}
              {t.key === "compliance" && openIssueCount > 0 && (
                <span className="ml-1.5 rounded-full bg-red-100 px-1.5 py-0.5 text-xs text-red-700">
                  {openIssueCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      {activeTab === "overview" && <OverviewTab community={community} />}
      {activeTab === "compliance" && (
        <ComplianceTab communityId={id} issues={community.complianceIssues} />
      )}
      {activeTab === "calendar" && (
        <CalendarTab communityId={id} events={community.events} />
      )}
      {activeTab === "emails" && <EmailsTab communityId={id} emails={community.emails} />}
    </div>
  );
}

function OverviewTab({
  community,
}: {
  community: CommunityWithRelations;
}) {
  const rows = [
    { icon: Building, label: "Management company", value: community.managementCompany },
    { icon: Users, label: "Board contact", value: community.boardContactName },
    { icon: MailIcon, label: "Board contact email", value: community.boardContactEmail },
    { icon: Phone, label: "Board contact phone", value: community.boardContactPhone },
  ].filter((r) => r.value);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-medium text-slate-900">Details</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No additional details yet.</p>
        ) : (
          <dl className="mt-4 space-y-3">
            {rows.map((r) => (
              <div key={r.label} className="flex items-start gap-3 text-sm">
                <r.icon size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-slate-500">{r.label}</dt>
                  <dd className="font-medium text-slate-900">{r.value}</dd>
                </div>
              </div>
            ))}
            {community.units != null && (
              <div className="flex items-start gap-3 text-sm">
                <Users size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-slate-500">Units</dt>
                  <dd className="font-medium text-slate-900">{community.units}</dd>
                </div>
              </div>
            )}
          </dl>
        )}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-medium text-slate-900">Notes</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
          {community.notes || "No notes yet."}
        </p>
      </div>
    </div>
  );
}

function ComplianceTab({
  communityId,
  issues,
}: {
  communityId: string;
  issues: ComplianceIssue[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link
          href={`/communities/${communityId}/compliance/new`}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={16} /> Add issue
        </Link>
      </div>

      {issues.length === 0 ? (
        <EmptyState text="No compliance issues logged for this community." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Issue</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/communities/${communityId}/compliance/${issue.id}/edit`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {issue.title}
                    </Link>
                    {issue.unitAddress && (
                      <p className="text-xs text-slate-500">{issue.unitAddress}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={issue.priority} label={labelFor(COMPLIANCE_PRIORITIES, issue.priority)} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={issue.status} label={labelFor(COMPLIANCE_STATUSES, issue.status)} />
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CalendarTab({
  communityId,
  events,
}: {
  communityId: string;
  events: CalendarEvent[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link
          href={`/communities/${communityId}/calendar/new`}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={16} /> Add due date
        </Link>
      </div>

      {events.length === 0 ? (
        <EmptyState text="No meetings or renewals scheduled for this community." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/communities/${communityId}/calendar/${event.id}/edit`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {event.title}
                    </Link>
                    {event.vendorName && (
                      <p className="text-xs text-slate-500">{event.vendorName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{labelFor(EVENT_TYPES, event.type)}</td>
                  <td
                    className={clsx(
                      "px-4 py-3",
                      isOverdue(event.dueDate) && event.status === "upcoming"
                        ? "font-medium text-red-600"
                        : "text-slate-600"
                    )}
                  >
                    {formatDate(event.dueDate)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={event.status} label={labelFor(EVENT_STATUSES, event.status)} />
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

function EmailsTab({
  communityId,
  emails,
}: {
  communityId: string;
  emails: ImportedEmail[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link
          href={`/email?community=${communityId}`}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={16} /> Import from Gmail
        </Link>
      </div>

      {emails.length === 0 ? (
        <EmptyState text="No emails imported into this community yet." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {emails.map((email) => (
            <li key={email.id} className="px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-900">{email.subject}</p>
                <span className="text-xs text-slate-500">{formatDate(email.receivedAt)}</span>
              </div>
              <p className="text-xs text-slate-500">{email.fromAddress}</p>
              <p className="mt-1 text-sm text-slate-600">{email.snippet}</p>
              {(email.linkedComplianceIssueId || email.linkedEventId) && (
                <p className="mt-1 text-xs text-indigo-600">
                  Linked to {email.linkedComplianceIssueId ? "a compliance issue" : "a due date"}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}
