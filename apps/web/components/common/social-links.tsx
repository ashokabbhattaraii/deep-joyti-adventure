import { cn } from "@repo/ui";
import { socialIcons } from "@/components/icons/social-icons";
import { site, type SocialNetwork } from "@/content/site";

export const activeSocials = (
  Object.entries(site.socials) as [SocialNetwork, string | null][]
).flatMap(([network, url]) => (url ? [{ network, url }] : []));

/** Renders nothing until a profile URL is added in content/site.ts. */
export function SocialLinks({ className }: { className?: string }) {
  if (activeSocials.length === 0) return null;

  return (
    <ul className={cn("flex items-center", className)}>
      {activeSocials.map(({ network, url }) => {
        const { label, Icon } = socialIcons[network];
        return (
          <li key={network}>
            <a
              href={url}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className="grid size-10 place-items-center rounded-control hover:bg-current/10"
            >
              <Icon className="size-4.5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
