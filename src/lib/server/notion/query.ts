import "server-only";
import { NotionPayloadError } from "~/lib/server/notion/errors";
import { queryResponseSchema } from "~/lib/server/notion/schemas";
import { notionRequest } from "~/lib/server/notion/transport";

export interface NotionSort {
  property: string;
  direction: "ascending" | "descending";
}

export async function queryDataSource(sourceId: string, sorts: readonly NotionSort[]): Promise<unknown[]> {
  const pages: unknown[] = [];
  const cursors = new Set<string>();
  let cursor: string | undefined;

  while (true) {
    const raw = await notionRequest(`/data_sources/${sourceId}/query`, {
      page_size: 100,
      sorts,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    const response = queryResponseSchema.safeParse(raw);
    if (!response.success) throw new NotionPayloadError("Notion query response has an invalid shape");
    if (response.data.request_status?.type === "incomplete") {
      throw new NotionPayloadError("Notion query returned an incomplete result");
    }

    pages.push(...response.data.results);
    if (!response.data.has_more) return pages;

    const nextCursor = response.data.next_cursor;
    if (!nextCursor || cursors.has(nextCursor)) {
      throw new NotionPayloadError("Notion pagination returned a missing or repeated cursor");
    }
    cursors.add(nextCursor);
    cursor = nextCursor;
  }
}
