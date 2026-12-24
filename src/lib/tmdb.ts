import type { MediaPage, MediaDetails, SeasonDetails, Video } from "@/lib/types";
const BASE = "https://api.themoviedb.org/3";
function authHeaders(): HeadersInit {
 const token = process.env.TMDB_READ_TOKEN;
 return token ? { Authorization: `Bearer ${token}`, Accept: "application/json" } : { Accept: "application/json" };
}
export async function tmdb<T>(path: string, params: Record<string,string|number|boolean|undefined> = {}): Promise<T> {
 const url = new URL(`${BASE}/${path.replace(/^\\//, "")}`);
 for (const [key,value] of Object.entries(params)) if (value !== undefined && value !== "") url.searchParams.set(key,String(value));
 if (process.env.TMDB_API_KEY) url.searchParams.set("api_key",process.env.TMDB_API_KEY);
 if (!process.env.TMDB_READ_TOKEN && !process.env.TMDB_API_KEY) throw new Error("TMDB credentials are not configured. Add TMDB_API_KEY or TMDB_READ_TOKEN to .env.local.");
 const response = await fetch(url.toString(),{headers:authHeaders(),next:{revalidate:3600}});
 if (!response.ok) throw new Error(`TMDB request failed (${response.status})`);
 return response.json() as Promise<T>;
}
export async function trending(page=1): Promise<MediaPage> {
 const [movies,tv] = await Promise.all([tmdb<MediaPage>("trending/movie/week",{page}),tmdb<MediaPage>("trending/tv/week",{page})]);
 return {page,results:[...movies.results.map(x=>({...x,media_type:"movie" as const})),...tv.results.map(x=>({...x,media_type:"tv" as const}))].sort((a,b)=>(b.popularity??b.vote_average)-(a.popularity??a.vote_average)),total_pages:Math.max(movies.total_pages,tv.total_pages),total_results:movies.total_results+tv.total_results};
}
export async function mixedCollection(slug: string, page=1): Promise<MediaPage> {
 const {getCollection}=await import("@/lib/collections"); const config=getCollection(slug); if(!config) throw new Error("Unknown collection");
 if(slug==="trending") return trending(page);
 const params={...config.movieParams,sort_by:"popularity.desc",page};
 const tvParams={...config.tvParams,sort_by:"popularity.desc",page};
 const [movies,tv]=await Promise.all([tmdb<MediaPage>("discover/movie",params),tmdb<MediaPage>("discover/tv",tvParams)]);
 return {page,results:[...movies.results.map(x=>({...x,media_type:"movie" as const})),...tv.results.map(x=>({...x,media_type:"tv" as const}))].sort((a,b)=>b.popularity!-a.popularity!),total_pages:Math.max(movies.total_pages,tv.total_pages),total_results:movies.total_results+tv.total_results};
}
export async function details(type: string,id: string): Promise<MediaDetails> { return tmdb<MediaDetails>(`${type}/${id}`,{append_to_response:"videos,credits,similar"}); }
export async function seasonDetails(id:string,season:number):Promise<SeasonDetails>{return tmdb<SeasonDetails>(`tv/${id}/season/${season}`);}
export async function searchMulti(query:string,page=1):Promise<MediaPage>{return tmdb<MediaPage>("search/multi",{query,page,include_adult:false});}
export async function trailerFor(type:string,id:string):Promise<Video|undefined>{const d=await details(type,id);return d.videos?.results.find(v=>v.site==="YouTube"&&v.type==="Trailer"&&v.official)??d.videos?.results.find(v=>v.site==="YouTube"&&v.type==="Trailer");}
