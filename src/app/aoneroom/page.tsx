import Image from "next/image";
import Link from "next/link";
import { getAoneroomTrending, type AoneroomTitle } from "@/lib/aoneroom";
import styles from "./aoneroom.module.css";

export const dynamic = "force-dynamic";
export const revalidate = 900;

export default async function AoneroomPage() {
  let items: AoneroomTitle[] = [];
  let unavailable = false;

  try {
    items = await getAoneroomTrending();
  } catch {
    unavailable = true;
  }

  return (
    <main className={`page-shell ${styles.page}`}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>SEPARATE CATALOGUE</span>
          <h1>Aoneroom Discover</h1>
          <p>Trending movies and series from the Aoneroom catalogue.</p>
        </div>
        <Link href="https://h5-static.aoneroom.com" target="_blank" rel="noreferrer" className="pill-button">
          Official site ↗
        </Link>
      </div>

      <div className={styles.notice}>
        Separate catalogue · Aoneroom titles open their own detail page and playback flow. TMDB IDs and existing CineBox sources remain separate.
      </div>

      {unavailable ? (
        <div className={styles.state}>
          <strong>Catalogue temporarily unavailable</strong>
          <span>The public Aoneroom catalogue endpoint did not respond. Your CineBox TMDB catalogue and player are unaffected.</span>
        </div>
      ) : items.length === 0 ? (
        <div className={styles.state}>
          <strong>No catalogue titles returned</strong>
          <span>The endpoint responded, but did not provide a supported movie or series list.</span>
        </div>
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <Link href={`/aoneroom/${encodeURIComponent(item.detailPath)}`} className={styles.item} key={item.subjectId}>
              <div className={styles.poster}>
                {item.cover ? (
                  <Image src={item.cover} alt={item.title} fill sizes="(max-width:600px) 42vw, (max-width:1000px) 25vw, 190px" unoptimized />
                ) : (
                  <div className={styles.noPoster}>CineBox</div>
                )}
                <span>{item.type === "movie" ? "MOVIE" : "SERIES"}</span>
              </div>
              <strong className={styles.title}>{item.title}</strong>
              <div className={styles.meta}>
                <span>{item.releaseDate.slice(0, 4) || "—"}</span>
                {item.rating > 0 && <span>★ {item.rating.toFixed(1)}</span>}
              </div>
              {item.genre && <p className={styles.genre}>{item.genre}</p>}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
