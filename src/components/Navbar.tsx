"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useState} from "react";
import {Bookmark,Menu,X} from "lucide-react";
import {useSaved} from "@/components/WatchlistProvider";
import styles from "./Navbar.module.css";
const navItems=[{label:"Home",href:"/"},{label:"Movies",href:"/collection/hollywood"},{label:"Series",href:"/collection/korean"},{label:"Anime",href:"/collection/anime"},{label:"Aoneroom",href:"/aoneroom"}];
export default function Navbar(){
 const path=usePathname();const router=useRouter();const [query,setQuery]=useState("");const [menu,setMenu]=useState(false);const {count}=useSaved();
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(query.trim()){router.push(`/search?q=${encodeURIComponent(query.trim())}`);setMenu(false);}};
 const search=(mobile=false)=><form className={mobile?styles.mobileSearch:styles.search} onSubmit={submit}><span aria-hidden="true">⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search movies & series" aria-label="Search movies and series"/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}>×</button>}</form>;
 return <header className={styles.wrap}>
  <div className={styles.nav}>
   <Link href="/" className={styles.brand}><span className={styles.logo}>▶</span><span>Cine<span>Box</span></span></Link>
   <nav className={styles.links}>{navItems.map(item=><Link key={item.href} className={path===item.href||(item.href!=="/"&&path.startsWith(item.href))?styles.active:""} href={item.href}>{item.label}</Link>)}</nav>
   <div className={styles.actions}>{search()}<Link href="/watchlist" className={styles.bookmarkPill} aria-label={`My List, ${count} saved items`}><Bookmark size={16} strokeWidth={2.4}/><span>My List</span><b>{count}</b></Link><button className={styles.menuButton} aria-label="Toggle navigation menu" aria-expanded={menu} onClick={()=>setMenu(v=>!v)}>{menu?<X size={18}/>:<Menu size={18}/>}</button></div>
  </div>
  {menu&&<div className={styles.dropdown}>{search(true)}<nav>{navItems.map(item=><Link key={item.href} className={path===item.href||(item.href!=="/"&&path.startsWith(item.href))?styles.active:""} href={item.href} onClick={()=>setMenu(false)}>{item.label}</Link>)}</nav></div>}
 </header>;
}
