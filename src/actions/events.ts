"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { eventSchema } from "@/lib/validation";

function revalidateAll(communityId: string) {
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  revalidatePath(`/communities/${communityId}`);
}

export async function createEvent(_prevState: unknown, formData: FormData) {
  await requireUserId();

  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.calendarEvent.create({
    data: { ...parsed.data, dueDate: new Date(parsed.data.dueDate) },
  });
  revalidateAll(parsed.data.communityId);
  redirect(`/communities/${parsed.data.communityId}?tab=calendar`);
}

export async function updateEvent(
  id: string,
  _prevState: unknown,
  formData: FormData
) {
  await requireUserId();

  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.calendarEvent.update({
    where: { id },
    data: { ...parsed.data, dueDate: new Date(parsed.data.dueDate) },
  });
  revalidateAll(parsed.data.communityId);
  redirect(`/communities/${parsed.data.communityId}?tab=calendar`);
}

export async function setEventStatus(
  id: string,
  communityId: string,
  status: string
) {
  await requireUserId();
  await db.calendarEvent.update({ where: { id }, data: { status } });
  revalidateAll(communityId);
}

export async function deleteEvent(id: string, communityId: string) {
  await requireUserId();
  await db.calendarEvent.delete({ where: { id } });
  revalidateAll(communityId);
}
