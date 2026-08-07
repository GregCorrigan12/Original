import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CommunityForm } from "@/components/forms/CommunityForm";
import { createCommunity } from "@/actions/communities";

export default function NewCommunityPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href="/communities"
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft size={14} /> Back to communities
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Add community</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <CommunityForm action={createCommunity} submitLabel="Add community" />
      </div>
    </div>
  );
}
