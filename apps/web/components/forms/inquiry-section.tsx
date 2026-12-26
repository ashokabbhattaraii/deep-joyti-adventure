import type { ReactNode } from "react";
import { Container, Section, SectionHeader } from "@repo/ui";

type InquirySectionProps = {
  title: string;
  lead: string;
  /** Extra help beside the form, such as phone and WhatsApp links. */
  aside?: ReactNode;
  children: ReactNode;
};

/** Heading on the left, form on the right. Links target it with #inquiry. */
export function InquirySection({
  title,
  lead,
  aside,
  children,
}: InquirySectionProps) {
  return (
    <Section id="inquiry" tone="muted">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeader title={title} lead={lead} />
          {aside && <div className="mt-8">{aside}</div>}
        </div>
        {children}
      </Container>
    </Section>
  );
}
