"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { searchGmailMessages, GmailNotConnectedError } from "@/lib/gmail";
import type { GmailSearchResult } from "@/lib/gmail";

export interface SearchState {
  query: string;
  results: GmailSearchResult[];
  error?: string;
}

export async function searchEmails(
  prevState: SearchState,
  formData: FormData
): Promise<SearchState> {
  const userId = await requireUserId();
  const query = String(formData.get("query") ?? "").trim();

  try {
    const results = await searchGmailMessages(userId, query);
    return { query, results };
  } catch (err) {
    if (err instanceof GmailNotConnectedError) {
      return { query, results: [], error: err.message };
    }
    return {
      query,
      results: [],
      error: "Could not search Gmail. Please try again.",
    };
  }
}

export interface ImportState {
  error?: string;
  success?: string;
}

export async function importEmail(
  _prevState: ImportState,
  formData: FormData
): Promise<ImportState> {
  await requireUserId();

  const communityId = String(formData.get("communityId") ?? "");
  const gmailMessageId = String(formData.get("gmailMessageId") ?? "");
  const gmailThreadId = String(formData.get("gmailThreadId") ?? "");
  const subject = String(formData.get("subject") ?? "(no subject)");
  const fromAddress = String(formData.get("fromAddress") ?? "");
  const snippet = String(formData.get("snippet") ?? "");
  const receivedAtRaw = String(formData.get("receivedAt") ?? "");
  const linkType = String(formData.get("linkType") ?? "none");
  const dueDateRaw = String(formData.get("dueDate") ?? "");

  if (!communityId) return { error: "Choose a community first." };
  if (!gmailMessageId) return { error: "Missing email." };

  const receivedAt = receivedAtRaw ? new Date(receivedAtRaw) : new Date();

  const existing = await db.importedEmail.findUnique({
    where: { gmailMessageId },
  });
  if (existing) {
    return { error: "This email has already been imported." };
  }

  let linkedComplianceIssueId: string | undefined;
  let linkedEventId: string | undefined;

  if (linkType === "compliance") {
    const issue = await db.complianceIssue.create({
      data: {
        communityId,
        title: subject,
        description: snippet,
        dueDate: dueDateRaw ? new Date(dueDateRaw) : undefined,
      },
    });
    linkedComplianceIssueId = issue.id;
  } else if (linkType === "event") {
    if (!dueDateRaw) {
      return { error: "A due date is required to create a calendar event." };
    }
    const event = await db.calendarEvent.create({
      data: {
        communityId,
        title: subject,
        dueDate: new Date(dueDateRaw),
        notes: snippet,
      },
    });
    linkedEventId = event.id;
  }

  await db.importedEmail.create({
    data: {
      communityId,
      gmailMessageId,
      gmailThreadId,
      subject,
      fromAddress,
      snippet,
      receivedAt,
      linkedComplianceIssueId,
      linkedEventId,
    },
  });

  revalidatePath("/email");
  revalidatePath(`/communities/${communityId}`);
  revalidatePath("/dashboard");
  revalidatePath("/compliance");
  revalidatePath("/calendar");

  return { success: `Imported "${subject}"` };
}
