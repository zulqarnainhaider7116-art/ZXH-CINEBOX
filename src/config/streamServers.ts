export type StreamMediaType = "movie" | "tv";

export interface StreamServer {
  id: string;
  label: string;
  provider: string;
  buildUrl: (tmdbId: number, mediaType: StreamMediaType, season: number, episode: number) => string | null;
}

export const STREAM_SERVERS: StreamServer[] = [
  { id: "1", label: "SERVER 1", provider: "VidLink", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidlink.pro/movie/${id}` : `https://vidlink.pro/tv/${id}/${s}/${e}` },
  { id: "2", label: "SERVER 2", provider: "VidZee", buildUrl: (id, type, s, e) => type === "movie" ? `https://player.vidzee.wtf/embed/movie/${id}` : `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}` },
  { id: "3", label: "SERVER 3", provider: "VidRock", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidrock.net/embed/movie/${id}` : `https://vidrock.net/embed/tv/${id}/${s}/${e}` },
  { id: "4", label: "SERVER 4", provider: "VidNest", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidnest.fun/movie/${id}` : `https://vidnest.fun/tv/${id}/${s}/${e}` },
  { id: "5", label: "SERVER 5", provider: "CineSrc", buildUrl: (id, type, s, e) => type === "movie" ? `https://cinesrc.st/embed/movie/${id}` : `https://cinesrc.st/embed/tv/${id}?s=${s}&e=${e}` },
  { id: "6", label: "SERVER 6", provider: "AnyPlay", buildUrl: (id, type, s, e) => type === "movie" ? `https://anyplay.stream/embed/movie/68ca4cf7203ee8afe6ee44cf/${id}` : `https://anyplay.stream/embed/tv/68ca4cf7203ee8afe6ee44cf/${id}/${s}/${e}` },
  { id: "7", label: "SERVER 7", provider: "Dynamic", buildUrl: () => null },
  { id: "8", label: "SERVER 8", provider: "MultiEmbed", buildUrl: (id, type, s, e) => type === "movie" ? `https://multiembed.mov/?video_id=${id}&tmdb=1` : `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
  { id: "9", label: "SERVER 9", provider: "VidSrcMe", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidsrcme.su/embed/movie/${id}` : `https://vidsrcme.su/embed/tv/${id}/${s}/${e}` },
  { id: "10", label: "SERVER 10", provider: "AutoEmbed", buildUrl: (id, type, s, e) => type === "movie" ? `https://autoembed.co/movie/tmdb/${id}` : `https://autoembed.co/tv/tmdb/${id}-${s}-${e}` },
  { id: "11", label: "SERVER 11", provider: "2Embed", buildUrl: (id, type, s, e) => type === "movie" ? `https://www.2embed.cc/embed/${id}` : `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
  { id: "12", label: "SERVER 12", provider: "VidBolt", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidbolt.pro/movie/${id}` : `https://vidbolt.pro/tv/${id}/${s}/${e}` },
  { id: "13", label: "SERVER 13", provider: "Vidly", buildUrl: (id, type, s, e) => type === "movie" ? `https://vidly.pro/movie/${id}` : `https://vidly.pro/tv/${id}/${s}/${e}` },
  { id: "14", label: "SERVER 14", provider: "AnyEmbed", buildUrl: (id, type, s, e) => type === "movie" ? `https://anyembed.xyz/embed/tmdb-movie-${id}` : `https://anyembed.xyz/embed/tmdb-tv-${id}-${s}-${e}` },
];
