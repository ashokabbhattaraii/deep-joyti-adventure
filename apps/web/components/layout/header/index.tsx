import { useTranslations } from "next-intl";
import { Container } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Logo } from "@/components/layout/logo";
import { routes } from "@/lib/routes";
import { ContactBar } from "./contact-bar";
import { DesktopNav } from "./desktop-nav";
import { HeaderShell } from "./header-shell";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <HeaderShell>
      <ContactBar />
      <Container className="flex h-20 items-center justify-between gap-4">
        <Logo preload />
        <DesktopNav className="max-xl:hidden" />
        <div className="flex items-center gap-1">
          <LanguageSwitcher className="max-sm:hidden" />
          <ThemeToggle />
          <LinkButton href={routes.plan} className="ml-2 max-md:hidden">
            {t("planTrip")}
          </LinkButton>
          <MobileMenu className="xl:hidden" />
        </div>
      </Container>
    </HeaderShell>
  );
}
