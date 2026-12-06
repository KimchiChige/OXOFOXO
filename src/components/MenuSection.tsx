import type { MenuItem } from "@/lib/menu";
import { site } from "@/lib/site";
import MenuCard from "@/components/MenuCard";
import Reveal from "@/components/Reveal";

function categoryRank(category: string) {
  const i = site.categoryOrder.indexOf(category);
  return i === -1 ? 999 : i;
}

// Меню общее для всех точек: показываем все категории и все напитки
export default function MenuSection({ menu }: { menu: MenuItem[] }) {
  const groups = new Map<string, MenuItem[]>();
  for (const item of menu) {
    if (item.hidden) continue;
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }
  const categories = Array.from(groups.entries()).sort(
    ([a], [b]) => categoryRank(a) - categoryRank(b) || a.localeCompare(b, "ru"),
  );

  return (
    <section
      id="menu"
      className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-24"
    >
      <Reveal>
      <p className="eyebrow mb-4 text-center">Напитки</p>
      <h2 className="mb-10 text-center font-display text-3xl font-light tracking-tight sm:text-5xl">
        Меню
      </h2>

      {categories.length > 1 && (
        <nav
          aria-label="Разделы меню"
          className="mb-12 flex flex-wrap justify-center gap-x-8 gap-y-3 sm:mb-16"
        >
          {categories.map(([category], i) => (
            <a
              key={category}
              href={`#menu-${i}`}
              className="text-xs font-medium uppercase tracking-[0.18em] text-muted transition hover:text-espresso"
            >
              {category}
            </a>
          ))}
        </nav>
      )}
      </Reveal>

      {categories.length === 0 ? (
        <p className="text-center text-muted">Меню скоро появится.</p>
      ) : (
        <div className="space-y-16 sm:space-y-24">
          {categories.map(([category, items], i) => (
            <Reveal key={category}>
            <div id={`menu-${i}`} className="scroll-mt-24">
              <h3 className="mb-6 border-b border-espresso pb-3 text-xs font-semibold uppercase tracking-[0.22em] sm:mb-8">
                {category}
              </h3>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {items.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </ul>
            </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}