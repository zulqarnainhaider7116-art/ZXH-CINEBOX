"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Bookmark,Compass,Film,Sparkles,Tv} from "lucide-react";
import {useSaved} from "@/components/WatchlistProvider";
import styles from "./MobileBottomNav.module.css";
const items=[{label:"Home",href:"/",Icon:Compass},{label:"Movies",href:"/collection/hollywood",Icon:Film},{label:"Series",href:"/collection/korean",Icon:Tv},{label:"Anime",href:"/collection/anime",Icon:Sparkles},{label:"List",href:"/watchlist",Icon:Bookmark}];
export default function MobileBottomNav(){const path=usePathname();const {count}=useSaved();return <nav className={styles.bar} aria-label="Mobile navigation">{items.map(({label,href,Icon})=><Link key={href} className={path===href||(href!=="/"&&path.startsWith(href))?styles.active:""} href={href}><span className={styles.icon}><Icon size={20} strokeWidth={2.1}/>{label==="List"&&<i>{count}</i>}</span><small>{label}</small></Link>)}</nav>}