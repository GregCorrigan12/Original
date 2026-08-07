import { signOut } from "@/lib/auth";
import { LogOut } from "lucide-react";

export function TopBar({
  name,
  email,
  image,
}: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-end gap-3 border-b border-slate-200 bg-white px-6">
      <div className="text-right">
        <p className="text-sm font-medium text-slate-900">{name ?? email}</p>
        {name && <p className="text-xs text-slate-500">{email}</p>}
      </div>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-8 w-8 rounded-full" />
      ) : (
        <div className="h-8 w-8 rounded-full bg-slate-200" />
      )}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/sign-in" });
        }}
      >
        <button
          type="submit"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          title="Sign out"
        >
          <LogOut size={16} />
        </button>
      </form>
    </header>
  );
}
