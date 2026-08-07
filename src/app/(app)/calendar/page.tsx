import Link from "next/link";
import clsx from "clsx";
import { db } from "@/lib/db";
import { QuickEventStatus } from "@/components/QuickEventStatus";
import { formatDate, isOverdue } from "@/lib/format";
import { EVENT_STATUSES, EVENT_TYPES, labelFor } from "@/lib/constants";
import type { Prisma } from "@prisma/client";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string; type?: string; status?: string }>;
}) {
  const { community, type, status } = await searchParams;

  const where: Prisma.CalendarEventWhereInput = {};
  if (community) where.communityId = community;
  if (type) where.type = type;
  if (status) where.status = status;

  const [events, communities] = await Promise.all([
    db.calendarEvent.findMany({
      where,
      orderBy: { dueDate: "asc" },
      include: { community: true },
    }),
    db.community.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Due dates</h1>
        <p className="text-sm text-slate-500">
          Meetings, inspections, and contract renewals across all communities
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <FilterSelect name="community" label="Community" value={community} options={communities.map((c) => ({ value: c.id, label: c.name }))} />
        <FilterSelect name="type" label="Type" value={type} options={EVENT_TYPES} />
        <FilterSelect name="status" label="Status" value={status} options={EVENT_STATUSES} />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Apply filters
        </button>
        {(community || type || status) && (
          <Link href="/calendar" className="text-sm text-slate-500 hover:text-slate-700">
            Clear
          </Link>
        )}
      </form>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Nothing scheduled that matches these filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Community</th>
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
                      href={`/communities/${event.communityId}/calendar/${event.id}/edit`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {event.title}
                    </Link>
                    {event.vendorName && (
                      <p className="text-xs text-slate-500">{event.vendorName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/communities/${event.communityId}`}
                      className="text-slate-600 hover:text-indigo-600"
                    >
                      {event.community.name}
                    </Link>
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
                    <QuickEventStatus eventId={event.id} communityId={event.communityId} status={event.status} />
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
