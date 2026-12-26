import type { Messages } from "next-intl";

/** Message groups used by Client Components. The rest never leave the server. */
const clientNamespaces = [
  "Common",
  "Nav",
  "Whatsapp",
  "Home",
  "Tour",
  "Tours",
  "Gallery",
  "Inquiry",
] as const satisfies (keyof Messages)[];

export function pickClientMessages(messages: Messages) {
  return Object.fromEntries(
    clientNamespaces.map((name) => [name, messages[name]]),
  ) as Pick<Messages, (typeof clientNamespaces)[number]>;
}
