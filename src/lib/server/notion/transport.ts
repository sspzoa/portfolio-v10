import "server-only";
import { setTimeout as sleep } from "node:timers/promises";
import { getServerEnv } from "~/lib/server/env";
import { NotionPayloadError, NotionRequestError } from "~/lib/server/notion/errors";

const maxAttempts = 3;
const maxRetryDelay = 5_000;
const attemptTimeout = 15_000;

export async function notionRequest(endpoint: string, body: Record<string, unknown>): Promise<unknown> {
  const { NOTION_TOKEN } = getServerEnv();
  const payload = JSON.stringify(body);

  for (let attempt = 1; ; attempt++) {
    let retryDelay = 1_000 * 2 ** (attempt - 1);
    let raw: string;
    try {
      const response = await fetch(`https://api.notion.com/v1${endpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${NOTION_TOKEN}`,
          "Notion-Version": "2025-09-03",
          "Content-Type": "application/json",
        },
        body: payload,
        cache: "no-store",
        signal: AbortSignal.timeout(attemptTimeout),
      });
      if (!response.ok) {
        const retryAfter = response.headers.get("Retry-After")?.trim();
        if (retryAfter && /^\d+$/.test(retryAfter)) retryDelay = Math.max(retryDelay, Number(retryAfter) * 1_000);
        await response.body?.cancel().catch(() => undefined);
        throw new NotionRequestError(response.status);
      }
      raw = await response.text();
    } catch (cause) {
      const error = cause instanceof NotionRequestError ? cause : new NotionRequestError(null, { cause });
      if (!error.retryable || attempt >= maxAttempts || retryDelay > maxRetryDelay) throw error;
      await sleep(retryDelay);
      continue;
    }

    try {
      return JSON.parse(raw) as unknown;
    } catch {
      throw new NotionPayloadError("Notion returned invalid JSON");
    }
  }
}
