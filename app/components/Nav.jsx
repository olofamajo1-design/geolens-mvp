"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Quick Brief" },
  { href: "/timeline", label: "Timeline" },
  { href: "/accounts", label: "Who says what" },
  { href: "/sources", label: "Sources" },
];

// Top bar from design/screens: wordmark, a Menu button on phones, links from tablet up.
export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="container screen-header">
      <div className="screen-col">
        <nav
          className="nav"
          aria-label="GeoLens screens"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        >
          <div className="nav__bar">
            <Link className="wordmark wordmark--small" href="/" aria-label="GeoLens">
              <span className="wordmark__geo">Geo</span>
              <span className="wordmark__lens">Lens</span>
            </Link>
            <button
              type="button"
              className="button button--secondary nav__toggle"
              aria-expanded={open}
              aria-controls="nav-links"
              onClick={() => setOpen(!open)}
            >
              Menu
            </button>
          </div>
          <ul className={open ? "nav__links is-open" : "nav__links"} id="nav-links" role="list">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
