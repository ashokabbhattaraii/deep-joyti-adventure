import Link from "next/link";
import { buttonStyles, Container, Section } from "@repo/ui";
import { routes } from "@/lib/routes";

/** Self-contained root 404 (works outside public `(site)` i18n provider). */
export default function NotFound() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-display font-medium">
          Page not found
        </h1>
        <p className="mt-5 max-w-xl text-lead text-ink-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={routes.home} className={buttonStyles()}>
            Back to home
          </Link>
          <Link
            href={routes.nepalTours}
            className={buttonStyles({ variant: "outline" })}
          >
            Browse tours
          </Link>
        </div>
      </Container>
    </Section>
  );
}
