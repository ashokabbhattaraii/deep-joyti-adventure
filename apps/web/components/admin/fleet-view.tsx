"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Briefcase,
  Building2,
  Car,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { cn } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { CopyButton } from "@/components/admin/copy-button";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { deleteHotelAction, deleteVehicleAction } from "@/lib/admin/actions";
import type { AdminHotelRow, AdminVehicleRow } from "@/lib/admin/data";

type FleetTab = "vehicles" | "hotels";
type StatusFilter = "all" | "live" | "sample";

function formatNpr(amount: number | null) {
  return amount !== null && amount > 0
    ? `NPR ${amount.toLocaleString("en-US")}`
    : "DM for price";
}

export function FleetView({
  vehicles,
  hotels,
  initialTab = "vehicles",
  initialQuery = "",
}: {
  vehicles: AdminVehicleRow[];
  hotels: AdminHotelRow[];
  initialTab?: FleetTab;
  initialQuery?: string;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [tab, setTab] = useState<FleetTab>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedVehicle, setSelectedVehicle] =
    useState<AdminVehicleRow | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<AdminHotelRow | null>(
    null,
  );

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const filteredVehicles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (status === "live" && v.sample) return false;
      if (status === "sample" && !v.sample) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.slug.toLowerCase().includes(q) ||
        v.bestFor.toLowerCase().includes(q)
      );
    });
  }, [vehicles, query, status]);

  const filteredHotels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hotels.filter((h) => {
      if (status === "live" && h.sample) return false;
      if (status === "sample" && !h.sample) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.slug.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        h.type.toLowerCase().includes(q)
      );
    });
  }, [hotels, query, status]);

  const hasFilters = query.trim() !== "" || status !== "all";
  const activeCount =
    tab === "vehicles" ? filteredVehicles.length : filteredHotels.length;
  const totalCount = tab === "vehicles" ? vehicles.length : hotels.length;

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  async function handleDeleteVehicle(vehicle: AdminVehicleRow) {
    const ok = await confirm({
      title: "Delete vehicle?",
      description:
        "This vehicle will be permanently removed from your fleet listing.",
      itemName: vehicle.name,
      confirmLabel: "Delete vehicle",
      tone: "danger",
    });
    if (!ok) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteVehicleAction(vehicle.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      if (selectedVehicle?.slug === vehicle.slug) setSelectedVehicle(null);
      setFeedback({ type: "ok", text: `Deleted "${vehicle.name}".` });
      router.refresh();
    });
  }

  async function handleDeleteHotel(hotel: AdminHotelRow) {
    const ok = await confirm({
      title: "Delete hotel?",
      description:
        "This hotel will be permanently removed from the public site.",
      itemName: hotel.name,
      confirmLabel: "Delete hotel",
      tone: "danger",
    });
    if (!ok) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteHotelAction(hotel.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      if (selectedHotel?.slug === hotel.slug) setSelectedHotel(null);
      setFeedback({ type: "ok", text: `Deleted "${hotel.name}".` });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="alert"
          className={cn(
            "flex items-center gap-2 rounded-control border px-4 py-3 text-sm",
            feedback.type === "ok"
              ? "border-success/30 bg-success-soft text-success"
              : "border-danger/30 bg-danger-soft text-danger",
          )}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          ) : (
            <AlertCircle className="size-4 shrink-0" aria-hidden />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Fleet categories"
        className="inline-flex rounded-panel border border-line bg-surface-raised p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "vehicles"}
          onClick={() => setTab("vehicles")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors",
            tab === "vehicles"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-ink-muted hover:bg-surface-muted hover:text-ink",
          )}
        >
          <Car className="size-4" aria-hidden />
          Vehicles
          <span className="tabular-nums opacity-80">{vehicles.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "hotels"}
          onClick={() => setTab("hotels")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors",
            tab === "hotels"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-ink-muted hover:bg-surface-muted hover:text-ink",
          )}
        >
          <Building2 className="size-4" aria-hidden />
          Hotels
          <span className="tabular-nums opacity-80">{hotels.length}</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-panel border border-line bg-surface-raised p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              tab === "vehicles"
                ? "Search vehicles by name or best for…"
                : "Search hotels by name, location, or type…"
            }
            aria-label={`Search ${tab}`}
            className="h-10 w-full rounded-control border border-line bg-surface pr-9 pl-9 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/80 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-ink-muted hover:text-ink"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="h-10 cursor-pointer rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All statuses</option>
            <option value="live">Live only</option>
            <option value="sample">Sample only</option>
          </select>

          {tab === "vehicles" ? (
            <ExportCsvButton
              filename="vehicles-export.csv"
              headers={[
                "Slug",
                "Name",
                "Passengers",
                "Luggage",
                "Best For",
                "Rate / Day (NPR)",
                "Status",
              ]}
              rows={filteredVehicles.map((v) => [
                v.slug,
                v.name,
                v.passengers,
                v.luggage,
                v.bestFor,
                v.pricePerDayNpr ?? "On request",
                v.sample ? "Sample" : "Live",
              ])}
            />
          ) : (
            <ExportCsvButton
              filename="hotels-export.csv"
              headers={[
                "Slug",
                "Property",
                "Location",
                "Type",
                "Rate / Night (NPR)",
                "Check-in",
                "Check-out",
                "Status",
              ]}
              rows={filteredHotels.map((h) => [
                h.slug,
                h.name,
                h.location,
                h.type,
                h.pricePerNightNpr ?? "On request",
                h.checkIn,
                h.checkOut,
                h.sample ? "Sample" : "Live",
              ])}
            />
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-ink-muted">
        <p>
          Showing{" "}
          <span className="font-semibold text-ink tabular-nums">
            {activeCount}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-ink tabular-nums">
            {totalCount}
          </span>{" "}
          {tab}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex cursor-pointer items-center gap-1 font-medium text-primary-ink hover:underline"
          >
            <RotateCcw className="size-3" aria-hidden />
            Reset filters
          </button>
        )}
      </div>

      {activeCount === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No {tab} match your filters
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Clear filters
          </button>
        </div>
      ) : tab === "vehicles" ? (
        <>
          <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Passengers</th>
                  <th className="px-5 py-3">Luggage</th>
                  <th className="px-5 py-3">Best For</th>
                  <th className="px-5 py-3">Rate / Day</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredVehicles.map((vehicle) => (
                  <tr
                    key={vehicle.slug}
                    onClick={() => setSelectedVehicle(vehicle)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5 font-medium text-ink">
                      {vehicle.name}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {vehicle.passengers}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {vehicle.luggage} bags
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {vehicle.bestFor}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted whitespace-nowrap">
                      {formatNpr(vehicle.pricePerDayNpr)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={vehicle.sample ? "warning" : "success"}
                        dot
                      >
                        {vehicle.sample ? "Sample" : "Live"}
                      </StatusBadge>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDeleteVehicle(vehicle)}
                        aria-label={`Delete ${vehicle.name}`}
                        title="Delete vehicle"
                        className="inline-grid size-7 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filteredVehicles.map((vehicle) => (
              <button
                key={vehicle.slug}
                type="button"
                onClick={() => setSelectedVehicle(vehicle)}
                className="w-full cursor-pointer rounded-panel border border-line bg-surface-raised p-4 text-left hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{vehicle.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {vehicle.bestFor}
                    </p>
                  </div>
                  <StatusBadge
                    tone={vehicle.sample ? "warning" : "success"}
                    dot
                  >
                    {vehicle.sample ? "Sample" : "Live"}
                  </StatusBadge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-muted">
                  <span className="tabular-nums">
                    {vehicle.passengers} pax · {vehicle.luggage} bags
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatNpr(vehicle.pricePerDayNpr)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Rate / Night</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredHotels.map((hotel) => (
                  <tr
                    key={hotel.slug}
                    onClick={() => setSelectedHotel(hotel)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5 font-medium text-ink">
                      {hotel.name}
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {hotel.location}
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{hotel.type}</td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted whitespace-nowrap">
                      {formatNpr(hotel.pricePerNightNpr)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={hotel.sample ? "warning" : "success"}
                        dot
                      >
                        {hotel.sample ? "Sample" : "Live"}
                      </StatusBadge>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDeleteHotel(hotel)}
                        aria-label={`Delete ${hotel.name}`}
                        title="Delete hotel"
                        className="inline-grid size-7 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filteredHotels.map((hotel) => (
              <button
                key={hotel.slug}
                type="button"
                onClick={() => setSelectedHotel(hotel)}
                className="w-full cursor-pointer rounded-panel border border-line bg-surface-raised p-4 text-left hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{hotel.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {hotel.location} · {hotel.type}
                    </p>
                  </div>
                  <StatusBadge tone={hotel.sample ? "warning" : "success"} dot>
                    {hotel.sample ? "Sample" : "Live"}
                  </StatusBadge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-muted">
                  <span>
                    In {hotel.checkIn} · Out {hotel.checkOut}
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatNpr(hotel.pricePerNightNpr)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Vehicle Drawer */}
      <AdminDrawer
        open={selectedVehicle !== null}
        onClose={() => setSelectedVehicle(null)}
        title={selectedVehicle?.name ?? ""}
        subtitle={selectedVehicle?.bestFor}
        badge={
          selectedVehicle && (
            <StatusBadge
              tone={selectedVehicle.sample ? "warning" : "success"}
              dot
            >
              {selectedVehicle.sample ? "Sample" : "Live"}
            </StatusBadge>
          )
        }
        footer={
          selectedVehicle && (
            <CopyButton value={selectedVehicle.slug} label="Copy slug" />
          )
        }
      >
        {selectedVehicle && (
          <div className="space-y-5 text-sm">
            <p className="leading-relaxed text-ink-muted">
              {selectedVehicle.description}
            </p>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Capacity
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Users className="size-3.5 text-ink-muted" aria-hidden />
                  {selectedVehicle.passengers} passengers
                </dd>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Luggage
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Briefcase className="size-3.5 text-ink-muted" aria-hidden />
                  {selectedVehicle.luggage} bags
                </dd>
              </div>
              <div className="col-span-2 rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Rate / Day
                </dt>
                <dd className="mt-1 font-semibold text-ink tabular-nums">
                  {formatNpr(selectedVehicle.pricePerDayNpr)}
                </dd>
              </div>
            </dl>
            {selectedVehicle.features.length > 0 && (
              <div className="border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Features
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedVehicle.features.map((feat) => (
                    <span
                      key={feat}
                      className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </AdminDrawer>

      {/* Hotel Drawer */}
      <AdminDrawer
        open={selectedHotel !== null}
        onClose={() => setSelectedHotel(null)}
        title={selectedHotel?.name ?? ""}
        subtitle={
          selectedHotel
            ? `${selectedHotel.location} · ${selectedHotel.type}`
            : undefined
        }
        badge={
          selectedHotel && (
            <StatusBadge
              tone={selectedHotel.sample ? "warning" : "success"}
              dot
            >
              {selectedHotel.sample ? "Sample" : "Live"}
            </StatusBadge>
          )
        }
        footer={
          selectedHotel && (
            <CopyButton value={selectedHotel.slug} label="Copy slug" />
          )
        }
      >
        {selectedHotel && (
          <div className="space-y-5 text-sm">
            <p className="leading-relaxed text-ink-muted">
              {selectedHotel.description}
            </p>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Rate / Night
                </dt>
                <dd className="mt-1 font-semibold text-ink tabular-nums">
                  {formatNpr(selectedHotel.pricePerNightNpr)}
                </dd>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Check-in / out
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Clock className="size-3.5 text-ink-muted" aria-hidden />
                  {selectedHotel.checkIn} / {selectedHotel.checkOut}
                </dd>
              </div>
            </dl>
            {selectedHotel.rooms.length > 0 && (
              <div className="border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Room Types
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                  {selectedHotel.rooms.map((room) => (
                    <li key={room}>{room}</li>
                  ))}
                </ul>
              </div>
            )}
            {selectedHotel.amenities.length > 0 && (
              <div className="border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Amenities
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedHotel.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
