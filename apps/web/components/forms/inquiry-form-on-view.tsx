"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { InquiryFormProps } from "./inquiry-form";

const InquiryForm = dynamic(
  () => import("./inquiry-form").then((module) => module.InquiryForm),
  { ssr: false },
);

/** How far below the screen the form may be when its code starts loading. */
const HEAD_START = "1200px";

/**
 * <InquiryForm> for long pages where it comes last. The form and its
 * validation are a third of the page's JavaScript, so they wait until the
 * visitor gets near.
 */
export function InquiryFormOnView(props: InquiryFormProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && setNear(true),
      { rootMargin: HEAD_START },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-[36rem]">
      {near && <InquiryForm {...props} />}
    </div>
  );
}
