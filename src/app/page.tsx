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
    {hero&&<HeroBanner item={hero}/>}
    <section className="home-catalog">
      <div className="home-catalog-heading">
        <div>
          <span className="home-eyebrow">CINEBOX COLLECTION</span>
          <h2>Trending Now</h2>
          <p>Discover what everyone is watching right now.</p>
        </div>
        <span className="home-count">{trend.total_results.toLocaleString()} TITLES</span>
      </div>
      <CollectionGrid initialItems={trend.results.slice(0,20)} slug="trending"/>
    </section>
    <CollectionRow title={collections[1].title} slug="hollywood" items={first.results.slice(0,20)} description={collections[1].description}/>
    <CollectionRow title={collections[2].title} slug="bollywood" items={second.results.slice(0,20)} description={collections[2].description}/>
    {collections.slice(3).map(config=><CollectionLazyRow key={config.slug} slug={config.slug} title={config.title} description={config.description}/>)}
  </main>;
}
