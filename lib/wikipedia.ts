const USER_AGENT =
  "FourLeafClover/1.0 (https://github.com/theoneandonlylogan/four-leaf-clover)";

export type WikiSearchHit = {
  title: string;
  snippet: string;
};

export async function wikiFetch(url: string): Promise<Response> {
  return fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });
}

export async function searchWikipedia(
  query: string,
  limit = 5,
): Promise<WikiSearchHit[]> {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", query);
  url.searchParams.set("srlimit", String(limit));
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  const res = await wikiFetch(url.toString());
  if (!res.ok) return [];
  const data = (await res.json()) as {
    query?: { search?: { title: string; snippet: string }[] };
  };
  return (data.query?.search ?? []).map((hit) => ({
    title: hit.title,
    snippet: hit.snippet.replace(/<[^>]+>/g, ""),
  }));
}

export async function pageSummary(title: string): Promise<{
  title: string;
  extract: string;
  description: string;
} | null> {
  const encoded = encodeURIComponent(title.replace(/ /g, "_"));
  const res = await wikiFetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    title?: string;
    extract?: string;
    description?: string;
    type?: string;
  };
  if (data.type === "disambiguation") return null;
  return {
    title: data.title ?? title,
    extract: data.extract ?? "",
    description: data.description ?? "",
  };
}

export function articlePath(title: string): string {
  return title.replace(/ /g, "_");
}

export function hintsMatch(
  text: string,
  hints: string[],
): boolean {
  const hay = text.toLowerCase();
  return hints.some((hint) => hay.includes(hint.toLowerCase()));
}
