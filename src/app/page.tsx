import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationMenu from "@/components/LocationMenu";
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
        {/* Главная */}
        <section id="top" className="bg-espresso text-cream">
          <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:py-32">
            <h1 className="font-display text-4xl font-bold sm:text-6xl">
              {site.name}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-latte sm:text-lg">
              {site.tagline}
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
              <a
                href="#menu"
                className="rounded-full bg-caramel px-6 py-3 text-center font-semibold text-white transition hover:bg-latte hover:text-espresso"
              >
                Смотреть меню
              </a>
              <a
                href="#contacts"
                className="rounded-full border border-latte px-6 py-3 text-center font-semibold transition hover:bg-latte hover:text-espresso"
              >
                Наши адреса
              </a>
            </div>
          </div>
        </section>

        {/* О нас */}
        <section id="about" className="scroll-mt-16 bg-latte/20">
          <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:py-16">
            <h2 className="mb-6 font-display text-3xl font-bold">О нас</h2>
            {site.about.map((p) => (
              <p key={p} className="mb-4 text-base leading-relaxed sm:text-lg">
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* Меню и контакты по адресам */}
        <LocationMenu locations={locations} menu={menu} />

        {/* Отзывы */}
        <Reviews reviews={reviews} locations={locations} />
      </main>
      <Footer />
    </>
  );
}