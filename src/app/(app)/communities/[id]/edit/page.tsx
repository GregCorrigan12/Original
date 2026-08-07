import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { CommunityForm } from "@/components/forms/CommunityForm";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { updateCommunity, deleteCommunity } from "@/actions/communities";

export default async function EditCommunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const community = await db.community.findUnique({ where: { id } });
  if (!community) notFound();

  const updateCommunityWithId = updateCommunity.bind(null, id);
  const deleteCommunityWithId = deleteCommunity.bind(null, id);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href={`/communities/${id}`}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft size={14} /> Back to {community.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Edit community</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <CommunityForm
          action={updateCommunityWithId}
          community={community}
          submitLabel="Save changes"
        />
      </div>

      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-medium text-red-900">Remove this community</h2>
        <p className="mt-1 text-sm text-red-700">
          This permanently deletes {community.name} along with all of its
          compliance issues, due dates, and imported emails.
        </p>
        <form action={deleteCommunityWithId} className="mt-3">
          <ConfirmSubmitButton
            confirmMessage={`Delete ${community.name} and all of its data? This can't be undone.`}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <Trash2 size={16} /> Delete community
          </ConfirmSubmitButton>
        </form>
      </div>
    </div>
  );
}
