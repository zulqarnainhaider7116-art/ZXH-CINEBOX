"use client";
import type {Video} from "@/lib/types";
import type {AuthorizedSource} from "@/config/authorizedSources";
import {STREAM_SERVERS} from "@/config/streamServers";
import styles from "./SourceSelector.module.css";

export default function SourceSelector({videos: _videos,sources,selectedServerId,onServerChange}:{videos:Video[];sources:AuthorizedSource[];selectedServerId:string;onServerChange:(id:string)=>void}){
 return <section className={styles.box} aria-label="Streaming servers">
  <div className={styles.sourceList}>
   {STREAM_SERVERS.map(server=><button key={server.id} type="button" className={selectedServerId===server.id?styles.selected:""} onClick={()=>onServerChange(server.id)} aria-pressed={selectedServerId===server.id}><strong>{server.label}</strong><span>{server.provider}</span></button>)}
   {sources.map(source=><span key={source.id} className={styles.customSource}>{source.label}</span>)}
  </div>
 </section>;
}
