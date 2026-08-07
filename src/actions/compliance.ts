"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { complianceSchema } from "@/lib/validation";

function revalidateAll(communityId: string) {
  revalidatePath("/compliance");
  revalidatePath("/dashboard");
  revalidatePath(`/communities/${communityId}`);
}

export async function createComplianceIssue(
  _prevState: unknown,
  formData: FormData
) {
  await requireUserId();

  const parsed = complianceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await db.complianceIssue.create({ data: parsed.data });
  revalidateAll(parsed.data.communityId);
  redirect(`/communities/${parsed.data.communityId}?tab=compliance`);
}

export async function updateComplianceIssue(
  id: string,
  _prevState: unknown,
  formData: FormData
) {
  await requireUserId();

  const parsed = complianceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = {
    ...parsed.data,
    resolvedAt: parsed.data.status === "resolved" ? new Date() : null,
  };

  await db.complianceIssue.update({ where: { id }, data });
  revalidateAll(parsed.data.communityId);
  redirect(`/communities/${parsed.data.communityId}?tab=compliance`);
}

export async function setComplianceStatus(
  id: string,
  communityId: string,
  status: string
) {
  await requireUserId();
  await db.complianceIssue.update({
    where: { id },
    data: { status, resolvedAt: status === "resolved" ? new Date() : null },
  });
  revalidateAll(communityId);
}

export async function deleteComplianceIssue(id: string, communityId: string) {
  await requireUserId();
  await db.complianceIssue.delete({ where: { id } });
  revalidateAll(communityId);
}
