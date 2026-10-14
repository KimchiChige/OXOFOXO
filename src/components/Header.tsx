import { site } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-latte/30 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
        <a href="#top" className="font-display text-xl font-bold">
          {site.name}
        </a>
        <nav className="flex gap-4 text-sm font-medium">
          <a href="#about" className="hover:text-caramel">
            О нас
          </a>
          <a href="#menu" className="hover:text-caramel">
            Меню
          </a>
          <a href="#contacts" className="hover:text-caramel">
            Контакты
          </a>
          <a href="#reviews" className="hover:text-caramel">
            Отзывы
          </a>
        </nav>
      </div>
    </header>
  );
}