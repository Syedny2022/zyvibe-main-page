import Link from "next/link";
import { NAV } from "@/lib/site";
import type { SearchEntry } from "@/lib/content";
import { GlobalSearch } from "./GlobalSearch";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader({ searchIndex }: { searchIndex: SearchEntry[] }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Zyvibe home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/zyvibe-wordmark.svg"
            alt="Zyvibe"
            aria-label="Zyvibe"
            width={112}
            height={32}
          />
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-right">
          <GlobalSearch entries={searchIndex} />
          <ThemeToggle />
        </div>

        <MobileMenu primary={[...NAV]} />
      </div>
    </header>
  );
}
