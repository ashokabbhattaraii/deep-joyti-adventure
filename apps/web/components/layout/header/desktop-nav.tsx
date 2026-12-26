"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavDropdown } from "./nav-dropdown";
import { navItems } from "./nav-items";

const itemStyles =
  "relative flex h-11 items-center gap-1 px-3 text-[0.9375rem] font-semibold whitespace-nowrap after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-200 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 data-[current=true]:after:scale-x-100";

export function DesktopNav({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("main")} className={className}>
      <ul className="flex items-center">
        {navItems.map((item) =>
          "links" in item ? (
            <NavDropdown
              key={item.key}
              label={t(item.key)}
              links={item.links}
              className={itemStyles}
            />
          ) : (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={item.href === pathname ? "page" : undefined}
                className={itemStyles}
              >
                {t(item.key)}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
