import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { ComplianceForm } from "@/components/forms/ComplianceForm";
import { createComplianceIssue } from "@/actions/compliance";

export default async function NewComplianceIssuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const community = await db.community.findUnique({ where: { id } });
  if (!community) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href={`/communities/${id}?tab=compliance`}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft size={14} /> Back to {community.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Add compliance issue</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <ComplianceForm
          action={createComplianceIssue}
          fixedCommunityId={id}
          submitLabel="Add issue"
        />
      </div>
    </div>
  );
}
