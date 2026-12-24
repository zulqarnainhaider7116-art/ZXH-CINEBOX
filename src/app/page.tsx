import HeroBanner from "@/components/HeroBanner";
import CollectionGrid from "@/components/CollectionGrid";
import CollectionRow from "@/components/CollectionRow";
import CollectionLazyRow from "@/components/CollectionLazyRow";
import {trending,mixedCollection} from "@/lib/tmdb";
import {collections} from "@/lib/collections";

export const revalidate=3600;

export default async function Home(){
  const [trend,first,second]=await Promise.all([
    trending(),
    mixedCollection("hollywood"),
    mixedCollection("bollywood")
  ]);
  const hero=trend.results[0]??first.results[0];
  return <main className="page-shell">
    {hero&&<section className="hero-frame"><HeroBanner item={hero}/></section>}
    <section className="home-catalog">
      <div className="home-catalog-heading">
        <div>
          <h2>Trending Now</h2>
          <p>Live movies, series, and anime powered by TMDB.</p>
        </div>
      </div>
      <CollectionGrid initialItems={trend.results.slice(0,20)} slug="trending"/>
    </section>
    <CollectionRow title={collections[1].title} slug="hollywood" items={first.results.slice(0,20)} description={collections[1].description}/>
    <CollectionRow title={collections[2].title} slug="bollywood" items={second.results.slice(0,20)} description={collections[2].description}/>
    {collections.slice(3).map(config=><CollectionLazyRow key={config.slug} slug={config.slug} title={config.title} description={config.description}/>)}
    <footer className="cinebox-footer"><div><span className="footer-logo">▶</span><strong>CineBox</strong><span>· Movies, Series &amp; Anime</span></div><p>Powered by TMDB API</p></footer>
  </main>;
}
