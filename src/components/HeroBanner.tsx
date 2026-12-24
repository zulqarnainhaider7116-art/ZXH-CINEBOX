"use client";
import Image from "next/image";
import Link from "next/link";
import {BookmarkPlus,Play} from "lucide-react";
import type {Media} from "@/lib/types";
import {useSaved} from "@/components/WatchlistProvider";
import styles from "./HeroBanner.module.css";
export default function HeroBanner({item}:{item:Media}){
 const {has,toggle}=useSaved();const type=item.media_type??(item.title?"movie":"tv");const name=item.title??item.name??"Featured title";const saved=has(item.id);
 return <section className={styles.hero}>{item.backdrop_path&&<Image className={styles.backdrop} src={`https://image.tmdb.org/t/p/w1280${item.backdrop_path}`} alt="" fill priority sizes="100vw"/>}<div className={styles.shade}/><div className={styles.content}><span className={styles.eyebrow}>✦ FEATURED THIS WEEK</span><h1>{name}</h1><div className={styles.meta}><span>★ {item.vote_average.toFixed(1)}</span><span>{(item.release_date??item.first_air_date??"").slice(0,4)}</span><span>{type==="movie"?"Movie":"Series"}</span></div><p>{item.overview||"Discover your next favourite story on CineBox."}</p><div className={styles.actions}><Link href={`/watch/${type}/${item.id}?view=trailer`} className={styles.trailer}><Play size={16} fill="currentColor" strokeWidth={2.5}/>Watch Trailer</Link><button className={styles.secondary} onClick={()=>toggle(item)}><BookmarkPlus size={17} strokeWidth={2.2}/>{saved?"Added to My List":"My List"}</button></div></div></section>;
}