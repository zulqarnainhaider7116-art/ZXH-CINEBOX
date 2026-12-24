import styles from "./GlassSkeleton.module.css";
export function GlassSkeleton({className="",style}:{className?:string;style?:React.CSSProperties}){return <div aria-hidden="true" className={`${styles.skeleton} ${className}`} style={style}/>;}
export function PosterSkeletons({count=8}:{count?:number}){return <div className={styles.row}>{Array.from({length:count},(_,i)=><GlassSkeleton key={i} className={styles.poster}/>)}</div>;}
export function PageSkeleton(){return <main className="page-shell"><GlassSkeleton className={styles.hero}/><PosterSkeletons/></main>;}
