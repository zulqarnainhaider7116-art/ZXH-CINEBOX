export interface AoneroomTitle {
  subjectId: string;
  detailPath: string;
  title: string;
  type: "movie" | "tv";
  cover: string;
  rating: number;
  releaseDate: string;
  genre: string;
  description: string;
}

export interface AoneroomDetail {
  detailPath: string;
  subjectId: string;
  title: string;
  type: "movie" | "tv";
  cover: string;
  description: string;
  genre: string;
  releaseDate: string;
  rating: number;
  country: string;
  duration: number;
  trailer: string;
  subtitles: string[];
  dubs: { subjectId: string; detailPath: string; lanName: string; lanCode: string; original: boolean; type: number }[];
  seasons: { season: number; maxEp: number; resolutions: number[] }[];
  cast: { name: string; character: string; avatarUrl: string; role: string }[];
}

export interface AoneroomStream {
  resolution: number;
  url: string;
  size: number;
  codec: string;
  vipLocked: boolean;
}

type UpstreamItem = {
  subjectId?: string | number;
  detailPath?: string;
  subjectType?: number;
  title?: string;
  cover?: string | { url?: string };
  imdbRatingValue?: string | number;
  releaseDate?: string;
  genre?: string;
  description?: string;
};

const API = "https://h5-api.aoneroom.com/wefeed-h5api-bff";
let cachedToken = "";
let tokenAt = 0;

function md5(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLength = bytes.length * 8;
  const length = (((bytes.length + 8) >>> 6) + 1) * 64;
  const data = new Uint8Array(length); data.set(bytes); data[bytes.length] = 0x80;
  const view = new DataView(data.buffer);
  view.setUint32(length - 8, bitLength >>> 0, true);
  view.setUint32(length - 4, Math.floor(bitLength / 0x100000000), true);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  const shifts=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const k=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*0x100000000)>>>0);
  for(let off=0;off<length;off+=64){const m=new Uint32Array(16);for(let i=0;i<16;i++)m[i]=view.getUint32(off+i*4,true);let a=a0,b=b0,cc=c0,d=d0;
    for(let i=0;i<64;i++){let f,g;if(i<16){f=(b&cc)|(~b&d);g=i;}else if(i<32){f=(d&b)|(~d&cc);g=(5*i+1)%16;}else if(i<48){f=b^cc^d;g=(3*i+5)%16;}else{f=cc^(b|~d);g=(7*i)%16;}const sum=(a+f+k[i]+m[g])>>>0;const rot=((sum<<shifts[i])|(sum>>>(32-shifts[i])))>>>0;const next=(b+rot)>>>0;a=d;d=cc;cc=b;b=next;}
    a0=(a0+a)>>>0;b0=(b0+b)>>>0;c0=(c0+cc)>>>0;d0=(d0+d)>>>0;}
  return [a0,b0,c0,d0].map(n=>[0,8,16,24].map(s=>((n>>>s)&255).toString(16).padStart(2,"0")).join("")).join("");
}
function clientToken(): string { const ts=String(Math.floor(Date.now()/1000)); return ts+","+md5(ts.split("").reverse().join("")); }
const SITE = "https://movibox.xyz";
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36";

function headers(referer = SITE + "/", protectedRequest = false, source?: string): HeadersInit {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "User-Agent": UA,
    "X-Client-Info": JSON.stringify({ timezone: "Asia/Karachi" }),
    "X-Request-Lang": "en",
    Origin: SITE,
    Referer: referer,
    ...(protectedRequest ? { "x-fetc-url": "h5sec " } : {}),
    ...(source !== undefined ? { "X-Source": source } : {}),
    ...(cachedToken ? { Authorization: "Bearer " + cachedToken } : { "X-Client-Token": clientToken() }),
  };
}

function asString(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function coverOf(value: UpstreamItem["cover"]): string {
  const url = typeof value === "string" ? value : value?.url ?? "";
  return url.startsWith("https://") ? url : "";
}

async function fetchJson(url: string, referer = SITE + "/", protectedRequest = false, source?: string): Promise<any> {
  if (!cachedToken || Date.now() - tokenAt > 6 * 24 * 60 * 60 * 1000) {
    const bootstrap = await fetch(`${API}/home`, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(15000) });
    const raw = bootstrap.headers.get("x-user");
    if (raw) { try { cachedToken = JSON.parse(raw).token || ""; if (cachedToken) tokenAt = Date.now(); } catch {} }
  }
  const response = await fetch(url, { headers: headers(referer, protectedRequest, source), cache: "no-store", signal: AbortSignal.timeout(15000) });
  const raw = response.headers.get("x-user");
  if (raw) { try { const token = JSON.parse(raw).token; if (token) { cachedToken = token; tokenAt = Date.now(); } } catch {} }
  if (!response.ok) throw new Error(`Aoneroom returned HTTP ${response.status}`);
  const payload = await response.json();
  if (!payload || typeof payload !== "object" || payload.code !== 0) throw new Error(payload?.message || "Invalid Aoneroom response");
  return payload;
}

/** Read-only public trending catalogue. */
export async function getAoneroomTrending(): Promise<AoneroomTitle[]> {
  const payload = await fetchJson(`${API}/subject/trending?page=1&perPage=24`);
  const data = payload.data;
  const list = Array.isArray(data) ? data : Array.isArray(data?.subjectList) ? data.subjectList : Array.isArray(data?.items) ? data.items : [];
  return (list as UpstreamItem[])
    .filter((item) => item && (item.subjectType === 1 || item.subjectType === 2))
    .map((item) => ({
      subjectId: asString(item.subjectId),
      detailPath: asString(item.detailPath),
      title: asString(item.title) || "Untitled",
      type: item.subjectType === 1 ? ("movie" as const) : ("tv" as const),
      cover: coverOf(item.cover),
      rating: Number.parseFloat(asString(item.imdbRatingValue)) || 0,
      releaseDate: asString(item.releaseDate),
      genre: asString(item.genre),
      description: asString(item.description),
    }))
    .filter((item) => item.subjectId && item.detailPath);
}

export async function getAoneroomDetail(detailPath: string): Promise<AoneroomDetail> {
  if (!/^[a-zA-Z0-9_-]{4,180}$/.test(detailPath)) throw new Error("Invalid Aoneroom title ID");
  const payload = await fetchJson(`${API}/detail?detailPath=${encodeURIComponent(detailPath)}`, SITE + "/", true);
  const data = payload.data;
  const subject = data?.subject;
  if (!subject) throw new Error("Aoneroom title not found");
  const resource = data.resource || {};
  const trailer = subject.trailer?.videoAddress?.url || "";
  return {
    detailPath,
    subjectId: asString(subject.subjectId),
    title: asString(subject.title) || "Untitled",
    type: subject.subjectType === 1 ? "movie" : "tv",
    cover: coverOf(subject.cover),
    description: asString(subject.description || data.metadata?.description),
    genre: asString(subject.genre),
    releaseDate: asString(subject.releaseDate),
    rating: Number.parseFloat(asString(subject.imdbRatingValue)) || 0,
    country: asString(subject.countryName),
    duration: Number(subject.duration) || 0,
    trailer: typeof trailer === "string" && trailer.startsWith("https://") ? trailer : "",
    subtitles: asString(subject.subtitles).split(",").map((s: string) => s.trim()).filter(Boolean),
    dubs: (subject.dubs || []).filter((d: any) => d.type === 0 && d.detailPath).map((d: any) => ({
      subjectId: asString(d.subjectId), detailPath: asString(d.detailPath), lanName: asString(d.lanName),
      lanCode: asString(d.lanCode), original: !!d.original, type: Number(d.type),
    })),
    seasons: (resource.seasons || []).map((s: any) => ({
      season: Number(s.se), maxEp: Number(s.maxEp) || 0,
      resolutions: (s.resolutions || []).map((r: any) => Number(r.resolution)).filter(Boolean),
    })),
    cast: (data.stars || []).map((s: any) => ({
      name: asString(s.name), character: asString(s.character), avatarUrl: coverOf(s.avatarUrl),
      role: s.staffType === 2 ? "Director" : "Cast",
    })),
  };
}

/** Resolve playable qualities for a selected language/episode using the public H5 play endpoint. */
export async function getAoneroomStreams(detailPath: string, season = 0, episode = 0, trackPath = detailPath, source = ""): Promise<AoneroomStream[]> {
  const detail = await getAoneroomDetail(trackPath);
  const isTv = detail.type === "tv";
  const se = isTv ? Math.max(1, Number(season) || 1) : 0;
  const ep = isTv ? Math.max(1, Number(episode) || 1) : 0;
  const playReferer = `${SITE}/play/${trackPath}`;
  const url = `${API}/subject/play?subjectId=${encodeURIComponent(detail.subjectId)}&se=${se}&ep=${ep}&detailPath=${encodeURIComponent(trackPath)}`;
  let payload = await fetchJson(url, playReferer, true, source);
  let streams = Array.isArray(payload.data?.streams) ? payload.data.streams : [];
  if (streams.length === 0) {
    const downloadUrl = `${API}/subject/download?subjectId=${encodeURIComponent(detail.subjectId)}&se=${se}&ep=${ep}&detailPath=${encodeURIComponent(trackPath)}`;
    try {
      payload = await fetchJson(downloadUrl, playReferer, true);
      streams = Array.isArray(payload.data?.downloads) ? payload.data.downloads : [];
    } catch {
      streams = [];
    }
  }
  return streams.map((s: any) => ({
    resolution: Number.parseInt(asString(s.resolutions || s.resolution)) || 0,
    url: typeof s.url === "string" && s.url.startsWith("https://") ? s.url : "",
    size: Number(s.size) || 0,
    codec: asString(s.codecName) || "h264",
    vipLocked: !!s.vipLocked,
  })).filter((s: AoneroomStream) => s.url && !s.vipLocked).sort((a: AoneroomStream, b: AoneroomStream) => b.resolution - a.resolution);
}
