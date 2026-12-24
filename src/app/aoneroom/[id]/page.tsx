import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAoneroomDetail } from "@/lib/aoneroom";
import AoneroomDetailClient from "@/components/AoneroomDetailClient";
import styles from "./detail.module.css";

export const dynamic = "force-dynamic";

export default async function AoneroomTitlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let item;
  try { item = await getAoneroomDetail(decodeURIComponent(id)); }
  catch { notFound(); }
  return <main className={`page-shell ${styles.page}`}>
    <Link href="/aoneroom" className={styles.back}>← Aoneroom Discover</Link>
    <section className={styles.hero}>
      <div className={styles.poster}>{item.cover && <Image src={item.cover} alt={item.title} fill sizes="(max-width:700px) 38vw, 240px" unoptimized />}</div>
      <div className={styles.info}>
        <span className={styles.kind}>{item.type === "movie" ? "MOVIE" : "SERIES"} · AONEROOM</span>
        <h1>{item.title}</h1>
        <div className={styles.meta}>{item.releaseDate.slice(0,4)}{item.country ? ` · ${item.country}` : ""}{item.rating ? ` · ★ ${item.rating.toFixed(1)}` : ""}</div>
        {item.genre && <p className={styles.genre}>{item.genre.replaceAll(",", " · ")}</p>}
        <p className={styles.description}>{item.description}</p>
        {item.trailer && <a className={styles.trailer} href={item.trailer} target="_blank" rel="noreferrer">Watch trailer ↗</a>}
      </div>
    </section>
    <AoneroomDetailClient item={item}/>
    {item.cast.length > 0 && <section className={styles.cast}><h2>Cast & Crew</h2><div>{item.cast.slice(0,12).map((person,i)=><span key={i}><b>{person.name}</b>{person.character && <small>{person.character}</small>}</span>)}</div></section>}
  </main>;
}