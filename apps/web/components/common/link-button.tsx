import type { ComponentProps } from "react";
import { buttonStyles, cn, type ButtonStyleProps } from "@repo/ui";
import Link from "next/link";

type LinkButtonProps = Omit<ComponentProps<"a">, "href"> &
  ButtonStyleProps & { href: string };

/** Looks like <Button>. Site paths use Next.js Link; other URLs open as given. */
export function LinkButton({
  href,
  variant,
  size,
  block,
  className,
  ...props
}: LinkButtonProps) {
  const classes = cn(buttonStyles({ variant, size, block }), className);

  if (href.startsWith("/")) {
    return <Link href={href} className={classes} {...props} />;
  }

  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={classes}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      {...props}
    />
  );
}
