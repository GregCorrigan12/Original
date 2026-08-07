"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { communitySchema } from "@/lib/validation";

export async function createCommunity(_prevState: unknown, formData: FormData) {
  await requireUserId();

  const parsed = communitySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const community = await db.community.create({ data: parsed.data });

  revalidatePath("/communities");
  revalidatePath("/dashboard");
  redirect(`/communities/${community.id}`);
}

export async function updateCommunity(
  id: string,
  _prevState: unknown,
  formData: FormData
) {
  await requireUserId();

  const parsed = communitySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.community.update({ where: { id }, data: parsed.data });

  revalidatePath("/communities");
  revalidatePath(`/communities/${id}`);
  revalidatePath("/dashboard");
  redirect(`/communities/${id}`);
}

export async function deleteCommunity(id: string) {
  await requireUserId();
  await db.community.delete({ where: { id } });
  revalidatePath("/communities");
  revalidatePath("/dashboard");
  redirect("/communities");
}
