"use client";
import {useMemo,useState} from "react";
import type {Media} from "@/lib/types";
import PosterCard from "@/components/PosterCard";
import styles from "./CatalogHome.module.css";

export default function CatalogHome({items}:{items:Media[]}){
  const [tab,setTab]=useState<"all"|"movie"|"series"|"anime">("all");
  const filtered=useMemo(()=>items.filter(item=>{
    const type=item.media_type??(item.title?"movie":"tv");
    if(tab==="movie")return type==="movie";
    if(tab==="series")return type==="tv"&&!((item.genre_ids??[]).includes(16)&&item.original_language==="ja");
    if(tab==="anime")return type==="tv"&&(item.genre_ids??[]).includes(16)&&item.original_language==="ja";
    return true;
  }),[items,tab]);
  return <section className={styles.catalog}>
    <div className={styles.heading}>
      <div><h2>Trending Now</h2><p>Live trending movies, series, and anime.</p></div>
      <div className={styles.controls}>
        <div className={styles.filters} aria-label="Catalog filters">
          {(["all","movie","series","anime"] as const).map(value=><button key={value} type="button" onClick={()=>setTab(value)} className={tab===value?styles.active:""}>{value==="all"?"All":value==="movie"?"Movies":value==="series"?"Series":"Anime"}</button>)}
        </div>
      </div>
    </div>
    {filtered.length?<div className={styles.row}>{filtered.map(item=><PosterCard key={`${item.media_type}-${item.id}`} item={item}/>)}</div>:<div className={styles.empty}>No titles in this category right now.</div>}
  </section>;
}
