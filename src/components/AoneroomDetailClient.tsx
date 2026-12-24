"use client";
import { useState } from "react";
import type { AoneroomDetail, AoneroomStream } from "@/lib/aoneroom";
import styles from "./AoneroomDetailClient.module.css";

export default function AoneroomDetailClient({item}:{item:AoneroomDetail}){
 const [season,setSeason]=useState(item.seasons[0]?.season||1);
 const [episode,setEpisode]=useState(1);
 const [track,setTrack]=useState(item.dubs.find(d=>d.original)?.detailPath||item.detailPath);
 const [qualities,setQualities]=useState<AoneroomStream[]>([]);
 const [playing,setPlaying]=useState("");
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const tracks=item.dubs.length?item.dubs:[{subjectId:item.subjectId,detailPath:item.detailPath,lanName:"Original audio",lanCode:"",original:true,type:0}];
 async function play(){
  setLoading(true);setError("");setPlaying("");setQualities([]);
  try{
   const params=new URLSearchParams({id:item.detailPath,track,season:String(item.type==="tv"?season:0),episode:String(item.type==="tv"?episode:0)});
   const res=await fetch(`/api/aoneroom/stream?${params}`);
   const data=await res.json();
   if(!res.ok)throw new Error(data.error||"Stream unavailable");
   const found=(data.qualities||[]) as AoneroomStream[];
   if(!found.length)throw new Error("Aoneroom did not return a playable stream for this selection.");
   setQualities(found);setPlaying(`/api/aoneroom/media?url=${encodeURIComponent(found[0].url)}`);
  }catch(e){setError(e instanceof Error?e.message:"Unable to load stream");}
  finally{setLoading(false);}
 }
 return <section className={styles.watch}>
  <div className={styles.top}><div><span>WATCH NOW</span><h2>Choose audio & episode</h2></div><button onClick={play} disabled={loading}>{loading?"Loading…":"▶ Play"}</button></div>
  <div className={styles.controls}>
   {item.type==="tv"&&<><label>Season<select value={season} onChange={e=>{setSeason(Number(e.target.value));setEpisode(1);setQualities([]);setPlaying("");}}>{item.seasons.map(s=><option key={s.season} value={s.season}>Season {s.season}</option>)}</select></label><label>Episode<select value={episode} onChange={e=>{setEpisode(Number(e.target.value));setQualities([]);setPlaying("");}}>{Array.from({length:item.seasons.find(s=>s.season===season)?.maxEp||1},(_,i)=>i+1).map(n=><option key={n} value={n}>Episode {n}</option>)}</select></label></>}
   <label className={styles.audio}>Audio<select value={track} onChange={e=>{setTrack(e.target.value);setQualities([]);setPlaying("");}}>{tracks.map(t=><option key={t.detailPath} value={t.detailPath}>{t.lanName||"Original audio"}{t.original?" · Original":""}</option>)}</select></label>
  </div>
  {error&&<p className={styles.error}>{error}</p>}
  {playing&&<div className={styles.player}><video key={playing} src={playing} controls autoPlay playsInline preload="metadata"/><div className={styles.qualities}>{qualities.map(q=><button key={q.resolution} className={playing.includes(encodeURIComponent(q.url))?"selected":""} onClick={()=>setPlaying(`/api/aoneroom/media?url=${encodeURIComponent(q.url)}`)}>{q.resolution}p</button>)}</div></div>}
  {!playing&&!error&&<p className={styles.hint}>Select language and episode, then press Play. Available streams depend on Aoneroom availability and region.</p>}
 </section>;
}