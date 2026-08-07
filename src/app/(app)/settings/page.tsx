import { auth, signIn, signOut } from "@/lib/auth";
import { isGmailConnected } from "@/lib/gmail";
import { db } from "@/lib/db";
import { CheckCircle2, XCircle } from "lucide-react";

export default async function SettingsPage() {
  const session = await auth();
  const [connected, communityCount] = await Promise.all([
    isGmailConnected(session!.user.id),
    db.community.count(),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-medium text-slate-900">Account</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Signed in as</dt>
            <dd className="font-medium text-slate-900">{session?.user.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Communities managed</dt>
            <dd className="font-medium text-slate-900">{communityCount}</dd>
          </div>
        </dl>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/sign-in" });
          }}
        >
          <button
            type="submit"
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Sign out
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-medium text-slate-900">Gmail connection</h2>
        <div className="mt-3 flex items-center gap-2 text-sm">
          {connected ? (
            <>
              <CheckCircle2 size={18} className="text-emerald-600" />
              <span className="text-slate-700">Connected with read-only access</span>
            </>
          ) : (
            <>
              <XCircle size={18} className="text-red-500" />
              <span className="text-slate-700">Not connected</span>
            </>
          )}
        </div>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/settings" });
          }}
        >
          <button
            type="submit"
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            {connected ? "Reconnect Gmail" : "Connect Gmail"}
          </button>
        </form>
      </div>
    </div>
  );
}
