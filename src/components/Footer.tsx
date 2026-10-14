import { site } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-espresso py-8 text-center text-sm text-cream/70">
      <p>
        © {year} {site.name}. Все права защищены.
      </p>
    </footer>
  );
}