import { auth, signIn } from "@/lib/auth";
import { db } from "@/lib/db";
import { isGmailConnected } from "@/lib/gmail";
import { EmailSearchPanel } from "@/components/EmailSearchPanel";
import { MailWarning } from "lucide-react";

export default async function EmailPage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string }>;
}) {
  const session = await auth();
  const { community } = await searchParams;
  const [connected, communities] = await Promise.all([
    isGmailConnected(session!.user.id),
    db.community.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Email import</h1>
        <p className="text-sm text-slate-500">
          Search your Gmail inbox and pull relevant messages into a community&apos;s record.
        </p>
      </div>

      {!connected ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
          <MailWarning className="mx-auto text-amber-500" size={28} />
          <p className="mt-2 text-sm text-amber-800">
            Gmail isn&apos;t connected yet, or read access wasn&apos;t granted.
          </p>
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/email" });
            }}
          >
            <button
              type="submit"
              className="mt-4 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700"
            >
              Connect Gmail
            </button>
          </form>
        </div>
      ) : communities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Add a community first so you have somewhere to import emails into.
        </div>
      ) : (
        <EmailSearchPanel communities={communities} defaultCommunityId={community} />
      )}
    </div>
  );
}
