import type { ComponentProps, ComponentType } from "react";
import type { SocialNetwork } from "@/content/site";

type IconProps = ComponentProps<"svg">;

const icon = (path: string) =>
  function SocialIcon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
        <path d={path} />
      </svg>
    );
  };

export const socialIcons: Record<
  SocialNetwork,
  { label: string; Icon: ComponentType<IconProps> }
> = {
  facebook: {
    label: "Facebook",
    Icon: icon(
      "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.4 0-4 1.4-4 4v2.2H7.8v3h2.6V21h3.1Z",
    ),
  },
  instagram: {
    label: "Instagram",
    Icon: icon(
      "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm0 1.8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8H8Zm4 2.7a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 1.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Zm4.7-3a1 1 0 1 1 0 2.1 1 1 0 0 1 0-2.1Z",
    ),
  },
  youtube: {
    label: "YouTube",
    Icon: icon(
      "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200 26 26 0 0 0 2 12c0 1.600.1 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.3-1.600.4-3.200.4-4.800s-.1-3.200-.4-4.800ZM10 15V9l5.200 3L10 15Z",
    ),
  },
  tripadvisor: {
    label: "Tripadvisor",
    Icon: icon(
      "M7 8.500a4.500 4.500 0 1 0 3.400 7.450L12 17.700l1.600-1.750A4.500 4.500 0 1 0 17 8.500h3L21.500 7h-4A10 10 0 0 0 12 5.500 10 10 0 0 0 6.500 7h-4L4 8.500h3Zm0 1.800a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400Zm10 0a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400ZM7 11.800a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Zm10 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Z",
    ),
  },
};
