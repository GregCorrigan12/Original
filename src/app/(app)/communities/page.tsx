import Link from "next/link";
import { db } from "@/lib/db";
import { Plus, Building2, MapPin, ArrowRight } from "lucide-react";

export default async function CommunitiesPage() {
  const communities = await db.community.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          complianceIssues: { where: { status: { in: ["open", "in_progress", "escalated"] } } },
        },
      },
      events: {
        where: { status: "upcoming" },
        orderBy: { dueDate: "asc" },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Communities</h1>
          <p className="text-sm text-slate-500">
            {communities.length} {communities.length === 1 ? "community" : "communities"} under management
          </p>
        </div>
        <Link
          href="/communities/new"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={16} /> Add community
        </Link>
      </div>

      {communities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Building2 className="mx-auto text-slate-300" size={32} />
          <p className="mt-3 text-sm text-slate-500">
            No communities yet. Add your first HOA to get started.
          </p>
          <Link
            href="/communities/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus size={16} /> Add community
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communities.map((c) => (
            <Link
              key={c.id}
              href={`/communities/${c.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <h3 className="font-medium text-slate-900 group-hover:text-indigo-600">
                  {c.name}
                </h3>
                <ArrowRight
                  size={16}
                  className="mt-1 text-slate-300 transition group-hover:text-indigo-500"
                />
              </div>
              {(c.city || c.state) && (
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                  <MapPin size={13} />
                  {[c.city, c.state].filter(Boolean).join(", ")}
                </p>
              )}
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                {c.units != null && <span>{c.units} units</span>}
                {c._count.complianceIssues > 0 && (
                  <span className="font-medium text-red-600">
                    {c._count.complianceIssues} open issue
                    {c._count.complianceIssues === 1 ? "" : "s"}
                  </span>
                )}
                {c.events[0] && (
                  <span>
                    Next due {new Date(c.events[0].dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
