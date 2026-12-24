import type { CollectionConfig } from "@/lib/types";
export const collections: CollectionConfig[] = [
 {slug:"trending",title:"Trending Now",description:"The titles everyone is talking about.",movieParams:{},tvParams:{}},
 {slug:"hollywood",title:"Hollywood",description:"Popular stories from around the world of English-language cinema.",movieParams:{with_original_language:"en"},tvParams:{with_original_language:"en"}},
 {slug:"bollywood",title:"Bollywood & Hindi",description:"Hindi-language films and series worth adding to your list.",movieParams:{with_original_language:"hi"},tvParams:{with_original_language:"hi"}},
 {slug:"korean",title:"K-Drama & Korean",description:"Korean films and series, from romance to thrillers.",movieParams:{with_original_language:"ko"},tvParams:{with_original_language:"ko"}},
 {slug:"chinese",title:"Chinese — C-Drama & Movies",description:"Chinese-language stories for every mood.",movieParams:{with_original_language:"zh"},tvParams:{with_original_language:"zh"}},
 {slug:"anime",title:"Japanese Anime",description:"Japanese animation across movies and series.",movieParams:{with_genres:"16",with_original_language:"ja"},tvParams:{with_genres:"16",with_original_language:"ja"}},
 {slug:"action",title:"Action & Adventure",description:"Big adventures, bold heroes and high-energy stories.",movieParams:{with_genres:"28"},tvParams:{with_genres:"10759"}},
 {slug:"scifi",title:"Sci-Fi & Fantasy",description:"Other worlds, impossible futures and magical journeys.",movieParams:{with_genres:"878"},tvParams:{with_genres:"10765"}},
 {slug:"horror",title:"Horror & Mystery",description:"Dark mysteries and spine-tingling stories.",movieParams:{with_genres:"27"},tvParams:{with_genres:"9648"}},
 {slug:"comedy",title:"Comedy Hits",description:"Feel-good favourites and laugh-out-loud picks.",movieParams:{with_genres:"35"},tvParams:{with_genres:"35"}}
];
export function getCollection(slug: string): CollectionConfig | undefined { return collections.find((item) => item.slug === slug); }
