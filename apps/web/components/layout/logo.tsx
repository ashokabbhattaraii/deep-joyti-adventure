import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@repo/ui";
import logo from "@/assets/brand/logo.png";
import Link from "next/link";
import { routes } from "@/lib/routes";

type LogoProps = { className?: string; preload?: boolean };

/** The seal is too detailed to read when small, so the name sits beside it. */
export function Logo({ className, preload }: LogoProps) {
  const t = useTranslations("Meta");
  const words = t("siteTitle").split(" ");

  return (
    <Link
      href={routes.home}
      aria-label={t("siteTitle")}
      className={cn("flex items-center gap-3", className)}
    >
      <Image
        src={logo}
        alt=""
        sizes="64px"
        preload={preload}
        className="h-14 w-auto shrink-0 sm:h-15"
      />
      <span aria-hidden className="leading-tight">
        <span className="block font-display text-xl font-semibold tracking-tight sm:text-[1.375rem]">
          {words.slice(0, 2).join(" ")}
        </span>
        <span className="block text-xs opacity-80 max-[22rem]:hidden">
          {words.slice(2).join(" ")}
        </span>
      </span>
    </Link>
  );
}
