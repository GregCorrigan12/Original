import { google } from "googleapis";
import { db } from "@/lib/db";

export class GmailNotConnectedError extends Error {
  constructor() {
    super("Gmail is not connected for this account.");
    this.name = "GmailNotConnectedError";
  }
}

async function getAuthorizedClient(userId: string) {
  const account = await db.account.findFirst({
    where: { userId, provider: "google" },
  });

  if (!account?.access_token) {
    throw new GmailNotConnectedError();
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.AUTH_GOOGLE_ID,
    process.env.AUTH_GOOGLE_SECRET
  );

  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token ?? undefined,
    expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
  });

  oauth2Client.on("tokens", async (tokens) => {
    await db.account.update({
      where: { id: account.id },
      data: {
        access_token: tokens.access_token ?? account.access_token,
        expires_at: tokens.expiry_date
          ? Math.floor(tokens.expiry_date / 1000)
          : account.expires_at,
        refresh_token: tokens.refresh_token ?? account.refresh_token,
      },
    });
  });

  return oauth2Client;
}

export interface GmailSearchResult {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  snippet: string;
  receivedAt: string;
}

export async function searchGmailMessages(
  userId: string,
  query: string,
  maxResults = 15
): Promise<GmailSearchResult[]> {
  const auth = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth });

  const list = await gmail.users.messages.list({
    userId: "me",
    q: query || undefined,
    maxResults,
  });

  const messages = list.data.messages ?? [];

  const results = await Promise.all(
    messages.map(async (m) => {
      if (!m.id) return null;
      const msg = await gmail.users.messages.get({
        userId: "me",
        id: m.id,
        format: "metadata",
        metadataHeaders: ["Subject", "From", "Date"],
      });

      const headers = msg.data.payload?.headers ?? [];
      const subject =
        headers.find((h) => h.name === "Subject")?.value ?? "(no subject)";
      const from = headers.find((h) => h.name === "From")?.value ?? "";
      const internalDate = msg.data.internalDate
        ? new Date(Number(msg.data.internalDate)).toISOString()
        : new Date().toISOString();

      const result: GmailSearchResult = {
        id: msg.data.id ?? m.id!,
        threadId: msg.data.threadId ?? m.threadId ?? "",
        subject,
        from,
        snippet: msg.data.snippet ?? "",
        receivedAt: internalDate,
      };
      return result;
    })
  );

  return results.filter((r): r is GmailSearchResult => r !== null);
}

export async function isGmailConnected(userId: string): Promise<boolean> {
  const account = await db.account.findFirst({
    where: { userId, provider: "google" },
    select: { access_token: true, scope: true },
  });
  return Boolean(
    account?.access_token && account.scope?.includes("gmail.readonly")
  );
}
