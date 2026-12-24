export type MediaType = "movie" | "tv";
export interface Genre { id: number; name: string }
export interface Person { id: number; name: string; character?: string; profile_path: string | null }
export interface Video { id: string; key: string; name: string; site: string; type: string; official: boolean; iso_639_1: string; }
export interface Media {
  id: number; title?: string; name?: string; overview: string; poster_path: string | null; backdrop_path: string | null;
  vote_average: number; popularity?: number; vote_count?: number; release_date?: string; first_air_date?: string; original_language: string;
  genre_ids?: number[]; genres?: Genre[]; media_type?: MediaType; adult?: boolean;
}
export interface MediaPage { page: number; results: Media[]; total_pages: number; total_results: number }
export interface Season { id: number; season_number: number; name: string; episode_count: number; poster_path: string | null; }
export interface Episode { id: number; episode_number: number; name: string; overview: string; still_path: string | null; air_date: string; vote_average: number }
export interface SeasonDetails extends Season { episodes: Episode[] }
export interface MediaDetails extends Media { genres: Genre[]; seasons?: Season[]; runtime?: number; number_of_seasons?: number; credits?: { cast: Person[] }; videos?: { results: Video[] }; similar?: MediaPage }
export interface CollectionConfig { slug: string; title: string; description: string; movieParams: Record<string,string>; tvParams: Record<string,string> }
