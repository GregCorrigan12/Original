import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { ComplianceForm } from "@/components/forms/ComplianceForm";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { updateComplianceIssue, deleteComplianceIssue } from "@/actions/compliance";

export default async function EditComplianceIssuePage({
  params,
}: {
  params: Promise<{ id: string; issueId: string }>;
}) {
  const { id, issueId } = await params;
  const [community, issue] = await Promise.all([
    db.community.findUnique({ where: { id } }),
    db.complianceIssue.findUnique({ where: { id: issueId } }),
  ]);
  if (!community || !issue || issue.communityId !== id) notFound();

  const updateWithId = updateComplianceIssue.bind(null, issueId);
  const deleteWithId = deleteComplianceIssue.bind(null, issueId, id);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href={`/communities/${id}?tab=compliance`}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft size={14} /> Back to {community.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Edit compliance issue</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <ComplianceForm
          action={updateWithId}
          issue={issue}
          fixedCommunityId={id}
          submitLabel="Save changes"
        />
      </div>

      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-medium text-red-900">Delete this issue</h2>
        <form action={deleteWithId} className="mt-3">
          <ConfirmSubmitButton
            confirmMessage="Delete this compliance issue?"
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <Trash2 size={16} /> Delete issue
          </ConfirmSubmitButton>
        </form>
      </div>
    </div>
  );
}
