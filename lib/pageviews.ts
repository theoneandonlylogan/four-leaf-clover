import { sql } from "./db";
import { lastCompleteMonth, monthKey } from "./dates";
import { frequencyToPoints } from "./scoring";
import { articlePath, wikiFetch } from "./wikipedia";

export type EntityRecord = {
  id: string;
  wikipedia_title: string;
  canonical_name: string;
  category: string | null;
  frequency: number;
  frequency_source: string;
  frequency_month: string | null;
  points: number;
};

type EntityRow = {
  id: string;
  wikipedia_title: string;
  canonical_name: string;
  category: string | null;
  frequency: string | number;
  frequency_source: string;
  frequency_month: string | null;
  points: number;
  fetched_at: string;
};

const STALE_MS = 1000 * 60 * 60 * 24 * 30;

export async function getOrFetchEntity(input: {
  wikipediaTitle: string;
  canonicalName: string;
  category: string;
}): Promise<EntityRecord> {
  const title = input.wikipediaTitle;
  const existing = (
    await sql<EntityRow>(
      "select * from entities where wikipedia_title = $1",
      [title],
    )
  )[0];
  if (existing && Date.now() - new Date(existing.fetched_at).getTime() < STALE_MS) {
    return mapEntity(existing);
  }

  const month = lastCompleteMonth();
  const frequency = await fetchMonthlyPageviews(title, month.start, month.end);
  const points = frequencyToPoints(frequency);
  const id = existing?.id ?? crypto.randomUUID();
  const source = "wikimedia.pageviews.monthly";
  const freqMonth = monthKey(month.year, month.month);

  if (existing) {
    await sql(
      `update entities
       set canonical_name = $2, category = $3, frequency = $4, frequency_source = $5,
           frequency_month = $6, points = $7, fetched_at = now()
       where id = $1`,
      [id, input.canonicalName, input.category, frequency, source, freqMonth, points],
    );
  } else {
    await sql(
      `insert into entities
        (id, wikipedia_title, canonical_name, category, frequency, frequency_source, frequency_month, points)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        id,
        title,
        input.canonicalName,
        input.category,
        frequency,
        source,
        freqMonth,
        points,
      ],
    );
  }

  return {
    id,
    wikipedia_title: title,
    canonical_name: input.canonicalName,
    category: input.category,
    frequency,
    frequency_source: source,
    frequency_month: freqMonth,
    points,
  };
}

async function fetchMonthlyPageviews(
  title: string,
  start: string,
  end: string,
): Promise<number> {
  const article = encodeURIComponent(articlePath(title));
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${article}/monthly/${start}/${end}`;
  const res = await wikiFetch(url);
  if (res.ok) {
    const data = (await res.json()) as { items?: { views: number }[] };
    const views = data.items?.[0]?.views;
    if (typeof views === "number") return views;
  }
  return fetchDailyFallback(title);
}

async function fetchDailyFallback(title: string): Promise<number> {
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 30);
  const fmt = (d: Date) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}00`;
  const article = encodeURIComponent(articlePath(title));
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${article}/daily/${fmt(start)}/${fmt(end)}`;
  const res = await wikiFetch(url);
  if (!res.ok) return 1;
  const data = (await res.json()) as { items?: { views: number }[] };
  const sum = (data.items ?? []).reduce((acc, item) => acc + (item.views ?? 0), 0);
  return Math.max(1, sum);
}

function mapEntity(row: EntityRow): EntityRecord {
  return {
    id: row.id,
    wikipedia_title: row.wikipedia_title,
    canonical_name: row.canonical_name,
    category: row.category,
    frequency: Number(row.frequency),
    frequency_source: row.frequency_source,
    frequency_month: row.frequency_month,
    points: row.points,
  };
}
