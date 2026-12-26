"use client";
import Image from "next/image";
import Link from "next/link";
import {useEffect,useState} from "react";
import {BookmarkPlus,BookmarkCheck,Maximize2,RotateCw,X} from "lucide-react";
import type {MediaDetails,Media,SeasonDetails,Video} from "@/lib/types";
import {useSaved} from "@/components/WatchlistProvider";
import PosterCard from "@/components/PosterCard";
import SourceSelector from "@/components/SourceSelector";
import EpisodePicker from "@/components/EpisodePicker";
import styles from "./PlayerScreen.module.css";
import {AUTHORIZED_CUSTOM_SOURCES} from "@/config/authorizedSources";
import {STREAM_SERVERS} from "@/config/streamServers";

export default function PlayerScreen({item,type,video,seasonData,viewTrailer=false}:{item:MediaDetails;type:"movie"|"tv";video?:Video;seasonData?:SeasonDetails;viewTrailer?:boolean}){
 const {has,toggle}=useSaved();
 const [season,setSeason]=useState(seasonData?.season_number??item.seasons?.find(s=>s.season_number>0)?.season_number??1);
 const [episodes,setEpisodes]=useState(seasonData?.episodes??[]);
 const [busy,setBusy]=useState(false);
 const [episode,setEpisode]=useState<number|undefined>();
 const [selectedServerId,setSelectedServerId]=useState("1");
 const [full,setFull]=useState(false);
 const [landscape,setLandscape]=useState(false);
 const [showInfo,setShowInfo]=useState(false);
 const saved=has(item.id);
 const customSources=AUTHORIZED_CUSTOM_SOURCES.filter(source=>source.tmdbId===item.id&&source.mediaType===type);
 const media:Media={...item,media_type:type};
 const selectedServer=STREAM_SERVERS.find(server=>server.id===selectedServerId)??STREAM_SERVERS[0];
 const streamUrl=selectedServer?.buildUrl(item.id,type,season,episode??1)??null;

 useEffect(()=>{if(type!=="tv"||seasonData)return;let active=true;fetch(`/api/tmdb/tv/${item.id}/season/${season}`).then(r=>r.json()).then(data=>{if(active&&Array.isArray(data.episodes))setEpisodes(data.episodes as SeasonDetails["episodes"]);}).catch(()=>undefined);return()=>{active=false};},[item.id,season,type,seasonData]);
 const trailer=video?.site==="YouTube"?`https://www.youtube.com/embed/${video.key}?autoplay=0&rel=0&origin=${encodeURIComponent(typeof window!=="undefined"?window.location.origin:"https://cinebox.app")}`:null;
 const more=(item.similar?.results??[]).slice(0,8);
 const toggleFullscreen=()=>{const node=document.querySelector(`.${styles.stage}`);if(!node)return;if(document.fullscreenElement){void document.exitFullscreen();setFull(false);}else{void node.requestFullscreen().then(()=>setFull(true)).catch(()=>setFull(false));}};
 const toggleLandscape=async()=>{const node=document.querySelector(`.${styles.stage}`) as HTMLElement|null;if(!node)return;if(landscape){try{if(typeof (screen.orientation as any).unlock==="function")(screen.orientation as any).unlock();}catch{}if(document.fullscreenElement===node)await document.exitFullscreen().catch(()=>undefined);setLandscape(false);setFull(false);return;}try{if(document.fullscreenElement!==node){await node.requestFullscreen();setFull(true);}setLandscape(true);if(typeof (screen.orientation as any).lock==="function"){try{await (screen.orientation as any).lock("landscape");}catch{/* CSS fullscreen fallback rotates the player on portrait-only browsers. */}}}catch{setLandscape(false);setFull(Boolean(document.fullscreenElement));}};
 useEffect(()=>{const sync=()=>{if(!document.fullscreenElement){setFull(false);setLandscape(false);try{if(typeof (screen.orientation as any).unlock==="function")(screen.orientation as any).unlock();}catch{}}};document.addEventListener("fullscreenchange",sync);return()=>document.removeEventListener("fullscreenchange",sync);},[]);
 return <main className="page-shell"><div className={styles.top}><Link href="/" className="pill-button">← Back</Link><div><button className={styles.controlButton} onClick={toggleFullscreen}><Maximize2 size={14}/> {full?"Exit fullscreen":"Fullscreen"}</button><button className={styles.controlButton} onClick={toggleLandscape}><RotateCw size={14}/> {landscape?"Exit landscape":"Landscape"}</button><button className={styles.controlButton} onClick={()=>setShowInfo(value=>!value)}>Info</button><button className={styles.saveButton} onClick={()=>toggle(media)}>{saved?<BookmarkCheck size={15}/>:<BookmarkPlus size={15}/>} {saved?"Saved":"My List"}</button></div></div>
 <div className={styles.layout}><div className={styles.main}><div className={styles.stage}>{viewTrailer&&trailer?<><iframe src={trailer} title={`${item.title??item.name} official trailer`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><a className={styles.youtube} href={`https://www.youtube.com/watch?v=${video?.key}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></>:!viewTrailer&&streamUrl?<iframe key={streamUrl} src={streamUrl} title={`${item.title??item.name} · ${selectedServer.label}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<div className={styles.emptyStage}>{item.backdrop_path&&<Image src={`https://image.tmdb.org/t/p/w1280${item.backdrop_path}`} alt="" fill sizes="(max-width:900px) 100vw, 70vw"/>}<div><span>▶</span><strong>{viewTrailer?"Trailer unavailable":selectedServer?.provider==="Dynamic"?"Dynamic server unavailable":"Stream unavailable"}</strong><small>{viewTrailer?"There is no official YouTube trailer listed for this title.":selectedServer?.provider==="Dynamic"?"This legacy Dynamic server requires a separate resolver and has no static embed URL.":"This provider did not return an embeddable stream for the selected title."}</small></div></div>}</div>
 <SourceSelector videos={item.videos?.results??[]} sources={customSources} selectedServerId={selectedServerId} onServerChange={setSelectedServerId}/>
 </div>
 <aside className={styles.side}>{type==="tv"?<EpisodePicker seasons={item.seasons??[]} episodes={episodes} activeSeason={season} activeEpisode={episode} onEpisode={setEpisode} onSeason={async n=>{setBusy(true);setSeason(n);setEpisode(undefined);try{const r=await fetch(`/api/tmdb/tv/${item.id}/season/${n}`);const d=await r.json() as SeasonDetails;setEpisodes(d.episodes??[]);}finally{setBusy(false);}}} loading={busy}/>:null}</aside></div>
 {showInfo&&<div className={styles.infoOverlay} onClick={()=>setShowInfo(false)}><section className={styles.infoModal} role="dialog" aria-modal="true" aria-label={`${item.title??item.name} information`} onClick={event=>event.stopPropagation()}><button type="button" className={styles.infoClose} onClick={()=>setShowInfo(false)} aria-label="Close information"><X size={21}/></button><div className={styles.infoHero}>{(item.backdrop_path||item.poster_path)&&<Image src={`https://image.tmdb.org/t/p/w1280${item.backdrop_path??item.poster_path}`} alt="" fill priority sizes="(max-width:700px) 100vw, 800px"/>}<div className={styles.infoHeroShade}/><div className={styles.infoHeroText}><span>{type==="movie"?"MOVIE":"TV SERIES"}</span><h1>{item.title??item.name}</h1><p>★ {item.vote_average.toFixed(1)} · {(item.release_date??item.first_air_date??"").slice(0,4)} · {item.runtime?`${item.runtime} min`:""}</p></div></div><div className={styles.infoBody}><p className={styles.overview}>{item.overview||"No synopsis is available."}</p><div className={styles.chips}>{item.genres?.map(g=><span key={g.id}>{g.name}</span>)}</div><h3>Cast & Crew</h3><div className={styles.cast}>{item.credits?.cast.slice(0,16).map(person=><div key={person.id}>{person.profile_path?<Image src={`https://image.tmdb.org/t/p/w185${person.profile_path}`} alt="" width={36} height={36}/>:<span className={styles.avatar}>{person.name[0]}</span>}<span>{person.name}</span></div>)}</div></div></section></div>}
 {more.length>0&&<section className={styles.related}><div className={styles.relatedHead}><h2>More Like This</h2></div><div className={styles.more}>{more.map(x=><PosterCard key={x.id} item={{...x,media_type:type}}/>)}</div></section>}</main>;
}
