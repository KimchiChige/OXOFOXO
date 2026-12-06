import { site } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { href: site.telegram, label: "Telegram" },
    { href: site.instagram, label: "Instagram" },
  ].filter((s) => s.href);

  return (
    <footer className="bg-espresso text-cream/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="font-display text-sm font-semibold tracking-[0.28em] text-cream">
          {site.name}
        </p>
        {socials.length > 0 && (
          <div className="flex gap-6">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs uppercase tracking-[0.18em] transition hover:text-cream"
              >
                {s.label}
              </a>
            ))}
          </div>
        )}
        <p className="text-xs">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}