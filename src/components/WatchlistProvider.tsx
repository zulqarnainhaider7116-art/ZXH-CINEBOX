"use client";
import {createContext,useContext,type ReactNode} from "react";
import {useWatchlist} from "@/hooks/useWatchlist";
import type {Media} from "@/lib/types";
type WatchlistContextValue={items:Media[];has:(id:number)=>boolean;toggle:(item:Media)=>void;remove:(id:number)=>void;clear:()=>void;count:number;ready:boolean};
const Context=createContext<WatchlistContextValue|null>(null);
export function WatchlistProvider({children}:{children:ReactNode}){const value=useWatchlist();return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useSaved(){const value=useContext(Context);if(!value)throw new Error("useSaved must be used inside WatchlistProvider");return value;}
