"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog, Disclosure, IconButton } from "@repo/ui";
import { Menu, X } from "lucide-react";
import { LinkButton } from "@/components/common/link-button";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import { LanguageSwitcher } from "./language-switcher";
import { navItems } from "./nav-items";

const linkStyles =
  "flex min-h-12 items-center aria-[current=page]:text-primary-ink";

export function MobileMenu({ className }: { className?: string }) {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (href: string) => (href === pathname ? "page" : undefined);

  return (
    <div className={className}>
      <IconButton
        label={t("Nav.openMenu")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden />
      </IconButton>
      <Dialog
        open={open}
        onClose={close}
        label={t("Nav.main")}
        className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-surface text-ink open:flex open:animate-drawer-in open:flex-col"
      >
        <div className="flex items-center justify-between px-5 pt-4">
          <LanguageSwitcher />
          <IconButton label={t("Nav.closeMenu")} onClick={close}>
            <X aria-hidden />
          </IconButton>
        </div>
        <nav
          aria-label={t("Nav.main")}
          className="flex-1 overflow-y-auto px-6 pb-8 text-lg"
        >
          {navItems.map((item) =>
            "links" in item ? (
              <Disclosure
                key={item.key}
                name="mobile-nav"
                summary={t(`Nav.${item.key}`)}
                open={item.links.some(({ href }) => href === pathname)}
              >
                <ul className="-mt-2 text-base">
                  {item.links.map(({ key, href }) => (
                    <li key={key}>
                      <Link
                        href={href}
                        onClick={close}
                        aria-current={current(href)}
                        className={linkStyles}
                      >
                        {t(`Nav.${key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Disclosure>
            ) : (
              <Link
                key={item.key}
                href={item.href}
                onClick={close}
                aria-current={current(item.href)}
                className={`${linkStyles} min-h-14 border-b border-line font-semibold`}
              >
                {t(`Nav.${item.key}`)}
              </Link>
            ),
          )}
        </nav>
        <div className="grid gap-3 border-t border-line p-6">
          <LinkButton href={routes.plan} size="lg" onClick={close}>
            {t("Nav.planTrip")}
          </LinkButton>
          <WhatsAppLink size="lg">{t("Common.chatOnWhatsApp")}</WhatsAppLink>
        </div>
      </Dialog>
    </div>
  );
}
