export interface AoneroomTitle {
  subjectId: string;
  title: string;
  type: "movie" | "tv";
  cover: string;
  rating: number;
  releaseDate: string;
  genre: string;
  description: string;
}

type UpstreamItem = {
  subjectId?: string | number;
  subjectType?: number;
  title?: string;
  cover?: string | { url?: string };
  imdbRatingValue?: string | number;
  releaseDate?: string;
  genre?: string;
  description?: string;
};

const API = "https://h5-api.aoneroom.com/wefeed-h5api-bff/subject/trending";

function asString(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function coverOf(value: UpstreamItem["cover"]): string {
  const url = typeof value === "string" ? value : value?.url ?? "";
  return url.startsWith("https://") ? url : "";
}

/**
 * Read-only Aoneroom trending catalogue.
 * Uses the public GET catalogue endpoint only. No token minting, authenticated
 * search, playback resolution, download, or DRM handling is performed.
 */
export async function getAoneroomTrending(): Promise<AoneroomTitle[]> {
  const response = await fetch(`${API}?page=1&perPage=30`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; CineBoxCatalog/1.0)",
      Origin: "https://movieboxonline.net",
      Referer: "https://movieboxonline.net/",
    },
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`Aoneroom catalogue returned HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object") {
    throw new Error("Aoneroom returned an invalid catalogue response");
  }

  const root = payload as { data?: unknown };
  const data = root.data;
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object" && Array.isArray((data as { subjectList?: unknown }).subjectList)
      ? (data as { subjectList: unknown[] }).subjectList
      : data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)
        ? (data as { items: unknown[] }).items
        : [];

  return (list as UpstreamItem[])
    .filter((item) => item && (item.subjectType === 1 || item.subjectType === 2))
    .map((item) => ({
      subjectId: asString(item.subjectId),
      title: asString(item.title) || "Untitled",
      type: item.subjectType === 1 ? ("movie" as const) : ("tv" as const),
      cover: coverOf(item.cover),
      rating: Number.parseFloat(asString(item.imdbRatingValue)) || 0,
      releaseDate: asString(item.releaseDate),
      genre: asString(item.genre),
      description: asString(item.description),
    }))
    .filter((item) => item.subjectId);
}
