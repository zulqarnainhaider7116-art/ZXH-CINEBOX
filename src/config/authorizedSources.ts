export interface AuthorizedSource {
  id: string;
  label: string;
  type: "mp4" | "hls";
  url: string;
  mediaType: "movie" | "tv";
  tmdbId: number;
  seasonNumber?: number;
  episodeNumber?: number;
  language?: string;
}
// Add only streams you own or are explicitly licensed to distribute.
export const AUTHORIZED_CUSTOM_SOURCES: AuthorizedSource[] = [];
