# Deep Jyoti Adventure Tours and Travels

Website for a travel agency in Kathmandu: tours, trekking, vehicle rental, hotel
stays and inquiries, in English and Nepali.

Built with Next.js, TypeScript, Tailwind CSS and next-intl, in a pnpm and
Turborepo monorepo.

## Run it

```bash
pnpm install
pnpm --filter web dev
```

Open http://localhost:3000. The site redirects to `/en` or `/ne`.

| Command            | What it does                        |
| ------------------ | ----------------------------------- |
| `pnpm build`       | Production build                    |
| `pnpm lint`        | ESLint                              |
| `pnpm check-types` | TypeScript                          |
| `pnpm format`      | Prettier, with Tailwind class order |

Copy `apps/web/.env.example` to `apps/web/.env.local` and set
`NEXT_PUBLIC_SITE_URL` before going live. It is used for canonical links,
the sitemap and social previews.

## Where things are

```
packages/ui/              Reusable components with no travel-specific code
  src/components/         Button, Field, Section, Heading, Dialog, ...
  src/styles/tokens.css   Every colour, for the light and dark themes
  src/styles/theme.css    Tokens exposed as Tailwind utilities
  src/styles/scroll.css   Scroll animations
  src/styles/hover.css    Hover effects
  src/scroll-driver.ts    Runs the scroll animations in older browsers

apps/web/
  app/[locale]/           One folder per page. Pages fetch data and arrange
                          sections; they hold no markup of their own to speak of
  components/home/        The homepage sections, one file each
  components/journey/     The road journey: a coach that drives as you scroll
  components/common/      Shared pieces: photo, price, breadcrumbs, page header
  components/forms/       The inquiry form and its fields
  components/layout/      Header, footer, floating WhatsApp button
  components/<feature>/   tours, destinations, vehicles, hotels, gallery, ...
  content/                Tours, vehicles, hotels, photos and business details
  messages/               Interface text: en.json and ne.json
  lib/catalog.ts          The only file that reads content/
  lib/inquiries/          Form fields, validation and submission
```

## Common changes

**Colours.** Edit `packages/ui/src/styles/tokens.css`. The top block holds the
palette taken from the logo; the blocks below assign it to roles for each theme.

**Interface text.** Edit `messages/en.json` and `messages/ne.json`. TypeScript
reports an error when a key exists in only one of them.

**Tours, vehicles, hotels.** Edit the files in `content/`. Entries with
`sample: true` show a "Sample" label; remove it once the details are real.

**Phone, email, map, social links.** Edit `content/site.ts`. A social icon
appears once its URL is filled in.

**Photos.** Put the file in `assets/photos/` and add it to `content/photos.ts`.
The current photos come from Wikimedia Commons and must keep their credit.

**A new inquiry form.** Describe its fields in `lib/inquiries/forms.ts`. The
form, validation and WhatsApp message are built from that description.

**The road journey.** Edit the stops, altitudes and notes in
`content/journey.ts`. `lib/journey.ts` draws the road and times the vehicles
from them, so no CSS needs changing.

## Animation

The utilities in `scroll.css` tie each effect to the scroll position. Current
browsers run them from CSS alone. Older ones, such as Safari before iOS 26 and
Firefox, load `packages/ui/src/scroll-driver.ts`, which reads the same CSS and
moves the same animations. Lenis smooths the mouse wheel.

Animations are always on. By the owner's decision the site does not follow the
device's "Reduce Motion" setting and has no control to stop them.

A new effect must set `--scroll-range`, and `--scroll-subject` when it follows
an ancestor; the comment at the top of `scroll.css` explains both.

Clip an animated photo with `overflow-clip`, not `overflow-hidden`: a hidden
parent becomes a scroll container and the animation stops tracking the page.

## Connecting a database

1. Replace the bodies of the functions in `lib/catalog.ts` with queries. Their
   return types stay the same, so no page or component changes.
2. Store inquiries in `saveInquiry()` in `lib/inquiries/store.ts` and return
   `true`. The form then confirms the inquiry instead of asking the visitor to
   send it by WhatsApp or email.

Keep keys in environment variables, and never prefix a secret with
`NEXT_PUBLIC_`: those are sent to the browser.
# deep-joyti-adventure
# deep-joyti-adventure
