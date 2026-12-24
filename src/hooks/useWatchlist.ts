"use client";
import {useCallback,useEffect,useState} from "react";
import type {Media} from "@/lib/types";
const KEY="cinebox-watchlist-v1";
export function useWatchlist(){
 const [items,setItems]=useState<Media[]>([]); const [ready,setReady]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const parsed:Media[]=JSON.parse(raw);setItems(parsed);}}catch{localStorage.removeItem(KEY);}setReady(true);},[]);
 useEffect(()=>{if(ready)localStorage.setItem(KEY,JSON.stringify(items));},[items,ready]);
 const has=(id:number)=>items.some(item=>item.id===id);
 const toggle=useCallback((item:Media)=>setItems(current=>current.some(x=>x.id===item.id)?current.filter(x=>x.id!==item.id):[item,...current]),[]);
 const remove=useCallback((id:number)=>setItems(current=>current.filter(x=>x.id!==id)),[]);
 const clear=useCallback(()=>setItems([]),[]);
 return {items,has,toggle,remove,clear,count:items.length,ready};
}
