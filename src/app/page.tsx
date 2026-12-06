import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import MenuSection from "@/components/MenuSection";
import Locations from "@/components/Locations";
import Reviews from "@/components/Reviews";
import { getLocations } from "@/lib/locations";
import { getMenu } from "@/lib/menu";
import { getApprovedReviews } from "@/lib/reviews";
import { site } from "@/lib/site";

export const revalidate = 60;

export default async function Home() {
  const [locations, menu, reviews] = await Promise.all([
    getLocations(),
    getMenu(),
    getApprovedReviews(),
  ]);

  return (
    <>
      <Header />
      <main>
        {/* Главная: фото и настройки в components/Hero.tsx */}
        <Hero />

        {/* О нас */}
        <section id="about" className="scroll-mt-16 bg-cream">
          <Reveal className="mx-auto max-w-2xl px-4 py-16 text-center sm:py-24">
            <p className="eyebrow mb-4">О нас</p>
            <div className="mt-8 space-y-5">
              {site.about.map((p) => (
                <p
                  key={p}
                  className="text-lg font-light leading-relaxed sm:text-2xl"
                >
                  {p}
                </p>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Меню: общее для всех точек */}
        <MenuSection menu={menu} />

        {/* Наши точки */}
        <Locations locations={locations} />

        {/* Отзывы */}
        <Reviews reviews={reviews} locations={locations} />
      </main>
      <Footer />
    </>
  );
}