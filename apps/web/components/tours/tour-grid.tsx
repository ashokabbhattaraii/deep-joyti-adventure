import type { Tour } from "@/types/content";
import { TourCard } from "./tour-card";

export function TourGrid({ tours }: { tours: Tour[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tours.map((tour) => (
        <li key={tour.slug} className="flex">
          <TourCard tour={tour} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
