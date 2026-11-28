// lib/fetch-all-pages.ts

import { PaginatedResponse } from "@/types";

interface FetchAllOptions {
  /** Pages fetched in parallel per batch */
  concurrency?: number;
  /** Safety cap so a bad `total` can't trigger hundreds of requests */
  maxPages?: number;
}

export async function fetchAllPages<T extends { id: string | number }>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
  { concurrency = 4, maxPages = 50 }: FetchAllOptions = {}
): Promise<PaginatedResponse<T>> {
  const first = await fetchPage(1);

  // Trust the page size the server actually used, since it may clamp per_page
  const perPage = first.per_page || first.data.length || 1;
  const totalPages = Math.min(Math.ceil(first.total / perPage), maxPages);

  const items = [...first.data];

  for (let start = 2; start <= totalPages; start += concurrency) {
    const batch: Promise<PaginatedResponse<T>>[] = [];
    for (let p = start; p < start + concurrency && p <= totalPages; p++) {
      batch.push(fetchPage(p));
    }
    // Promise.all preserves order, so pages stay in sequence
    const results = await Promise.all(batch);
    for (const r of results) items.push(...r.data);
  }

  // Offset pagination can duplicate rows if data changes mid-fetch
  const unique = Array.from(new Map(items.map((t) => [t.id, t])).values());

  return { ...first, data: unique, page: 1, per_page: unique.length };
}