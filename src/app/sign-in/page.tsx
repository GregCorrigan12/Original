import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { Building2 } from "lucide-react";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  const { error } = await searchParams;

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Building2 size={24} />
        </div>
        <h1 className="text-xl font-semibold text-slate-900">HOA Manager</h1>
        <p className="mt-1 text-sm text-slate-500">
          Sign in with the Google account you manage your HOA email with.
        </p>

        {error === "AccessDenied" && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            That Google account isn&apos;t authorized for this app.
          </p>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
        >
          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Sign in with Google
          </button>
        </form>

        <p className="mt-4 text-xs text-slate-400">
          Grants read-only Gmail access so you can pull HOA-related emails
          into each community.
        </p>
      </div>
    </div>
  );
}
