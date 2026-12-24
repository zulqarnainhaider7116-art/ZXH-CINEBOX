import { NextRequest, NextResponse } from "next/server";
import { mixedCollection } from "@/lib/tmdb";
const BASE="https://api.themoviedb.org/3";
const allowed=/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/;
export async function GET(request:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params; const joined=path.join("/");
 if(!allowed.test(joined)) return NextResponse.json({error:"Invalid TMDB path"},{status:400});
 if(!process.env.TMDB_READ_TOKEN&&!process.env.TMDB_API_KEY) return NextResponse.json({error:"TMDB credentials are not configured"},{status:503});
 if(path[0]==="collection"&&path.length===2){
  try{const page=Number(request.nextUrl.searchParams.get("page")??"1");const data=await mixedCollection(path[1],Number.isFinite(page)&&page>0?page:1);return NextResponse.json(data,{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}});}
  catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Collection unavailable"},{status:404});}
 }
 const target=new URL(`${BASE}/${joined}`); request.nextUrl.searchParams.forEach((v,k)=>{if(k!=="api_key")target.searchParams.set(k,v);});
 if(process.env.TMDB_API_KEY)target.searchParams.set("api_key",process.env.TMDB_API_KEY);
 const headers:HeadersInit=process.env.TMDB_READ_TOKEN?{Authorization:`Bearer ${process.env.TMDB_READ_TOKEN}`} : {};
 const upstream=await fetch(target,{headers,next:{revalidate:3600}});
 return new NextResponse(upstream.body,{status:upstream.status,headers:{"Content-Type":"application/json","Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}});
}
