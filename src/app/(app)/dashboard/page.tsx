import Link from "next/link";
import { db } from "@/lib/db";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/Badge";
import { formatDate } from "@/lib/format";
import { labelFor, COMPLIANCE_STATUSES, EVENT_TYPES } from "@/lib/constants";
import { Building2, ShieldAlert, CalendarClock, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);

  const [communityCount, openIssuesCount, upcomingEvents, openIssues] =
    await Promise.all([
      db.community.count(),
      db.complianceIssue.count({
        where: { status: { in: ["open", "in_progress", "escalated"] } },
      }),
      db.calendarEvent.findMany({
        where: { status: "upcoming", dueDate: { lte: in30Days } },
        orderBy: { dueDate: "asc" },
        take: 8,
        include: { community: true },
      }),
      db.complianceIssue.findMany({
        where: { status: { in: ["open", "in_progress", "escalated"] } },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
        take: 8,
        include: { community: true },
      }),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          A cross-portfolio view of your HOA communities.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Communities" value={communityCount} icon={Building2} />
        <StatCard
          label="Open compliance issues"
          value={openIssuesCount}
          icon={ShieldAlert}
          tone={openIssuesCount > 0 ? "danger" : "default"}
        />
        <StatCard
          label="Due in next 30 days"
          value={upcomingEvents.length}
          icon={CalendarClock}
          tone={upcomingEvents.length > 0 ? "warning" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-medium text-slate-900">Upcoming due dates</h2>
            <Link
              href="/calendar"
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              Nothing due in the next 30 days.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingEvents.map((event) => (
                <li key={event.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <Link
                      href={`/communities/${event.communityId}?tab=calendar`}
                      className="text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {event.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {event.community.name} · {labelFor(EVENT_TYPES, event.type)}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-sm text-slate-600">
                    {formatDate(event.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-medium text-slate-900">Open compliance issues</h2>
            <Link
              href="/compliance"
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {openIssues.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              No open compliance issues. Nice.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {openIssues.map((issue) => (
                <li key={issue.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <Link
                      href={`/communities/${issue.communityId}?tab=compliance`}
                      className="text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {issue.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {issue.community.name}
                      {issue.dueDate ? ` · due ${formatDate(issue.dueDate)}` : ""}
                    </p>
                  </div>
                  <Badge value={issue.status} label={labelFor(COMPLIANCE_STATUSES, issue.status)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
