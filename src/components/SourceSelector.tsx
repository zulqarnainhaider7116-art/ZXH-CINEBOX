"use client";
import type {Video} from "@/lib/types";
import type {AuthorizedSource} from "@/config/authorizedSources";
import {STREAM_SERVERS} from "@/config/streamServers";
import styles from "./SourceSelector.module.css";

export default function SourceSelector({videos,sources,selectedServerId,onServerChange}:{videos:Video[];sources:AuthorizedSource[];selectedServerId:string;onServerChange:(id:string)=>void}){
 const languageVideos=videos.filter(v=>v.site==="YouTube"&&v.type==="Trailer");
 const hindi=languageVideos.filter(v=>v.iso_639_1==="hi");
 return <section className={styles.box}>
  <div><h3>Streaming Servers</h3><p>14 server slots · provider availability may vary</p></div>
  <div className={styles.tags}><span>All</span><span>Hindi</span><span>Multi</span><span>English</span></div>
  <div className={styles.sourceList}>{STREAM_SERVERS.map(server=><button key={server.id} type="button" className={selectedServerId===server.id?styles.selected:""} onClick={()=>onServerChange(server.id)} aria-pressed={selectedServerId===server.id}><strong>{server.label}</strong><span>{server.provider}{server.id==="7"?" · Resolver needed":""}</span></button>)}</div>
  {sources.length>0&&<div className={styles.sourceList}>{sources.map(source=><span key={source.id} className={styles.customSource}>{source.label} · {source.type.toUpperCase()}</span>)}</div>}
  {hindi.length>0?<p className={styles.verified}>✓ TMDB lists {hindi.length} Hindi-language official video item(s)</p>:<p className={styles.notice}>Hindi audio availability is not verified by TMDB.</p>}
 </section>;
}
