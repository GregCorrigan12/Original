import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { EventForm } from "@/components/forms/EventForm";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { updateEvent, deleteEvent } from "@/actions/events";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string; eventId: string }>;
}) {
  const { id, eventId } = await params;
  const [community, event] = await Promise.all([
    db.community.findUnique({ where: { id } }),
    db.calendarEvent.findUnique({ where: { id: eventId } }),
  ]);
  if (!community || !event || event.communityId !== id) notFound();

  const updateWithId = updateEvent.bind(null, eventId);
  const deleteWithId = deleteEvent.bind(null, eventId, id);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href={`/communities/${id}?tab=calendar`}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft size={14} /> Back to {community.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Edit due date</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <EventForm action={updateWithId} event={event} fixedCommunityId={id} submitLabel="Save changes" />
      </div>

      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-medium text-red-900">Delete this due date</h2>
        <form action={deleteWithId} className="mt-3">
          <ConfirmSubmitButton
            confirmMessage="Delete this due date?"
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <Trash2 size={16} /> Delete due date
          </ConfirmSubmitButton>
        </form>
      </div>
    </div>
  );
}
