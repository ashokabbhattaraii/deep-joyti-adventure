"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import {
  createHotelAction,
  createVehicleAction,
  deleteHotelAction,
  deleteVehicleAction,
  updateHotelAction,
  updateVehicleAction,
} from "@/lib/admin/actions";
import type { AdminHotelRow, AdminVehicleRow } from "@/lib/admin/data";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function FleetCrudPanel({
  vehicles,
  hotels,
  photoKeys,
}: {
  vehicles: AdminVehicleRow[];
  hotels: AdminHotelRow[];
  photoKeys: string[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [mode, setMode] = useState<"vehicle" | "hotel" | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<AdminVehicleRow | null>(
    null,
  );
  const [editingHotel, setEditingHotel] = useState<AdminHotelRow | null>(null);
  const [selectedVehicleSlug, setSelectedVehicleSlug] = useState("");
  const [selectedHotelSlug, setSelectedHotelSlug] = useState("");

  // Shared fields
  const [nameEn, setNameEn] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [price, setPrice] = useState("");
  const [photoKey, setPhotoKey] = useState(photoKeys[0] ?? "jeep");
  const [sample, setSample] = useState(false);

  // Vehicle fields
  const [passengers, setPassengers] = useState("4");
  const [luggage, setLuggage] = useState("3");
  const [bestForEn, setBestForEn] = useState("");
  const [availability, setAvailability] = useState<"onRequest" | "unavailable">(
    "onRequest",
  );

  // Hotel fields
  const [locationEn, setLocationEn] = useState("");
  const [typeEn, setTypeEn] = useState("");
  const [checkIn, setCheckIn] = useState("14:00");
  const [checkOut, setCheckOut] = useState("12:00");

  function openNewVehicle() {
    setEditingVehicle(null);
    setNameEn("");
    setDescriptionEn("");
    setPrice("");
    setPassengers("4");
    setLuggage("3");
    setBestForEn("");
    setAvailability("onRequest");
    setPhotoKey("jeep");
    setSample(false);
    setMode("vehicle");
  }

  function openEditVehicle(v: AdminVehicleRow) {
    setEditingVehicle(v);
    setNameEn(v.name);
    setDescriptionEn(v.description);
    setPrice(v.pricePerDayNpr !== null ? String(v.pricePerDayNpr) : "");
    setPassengers(String(v.passengers));
    setLuggage(String(v.luggage));
    setBestForEn(v.bestFor);
    setAvailability(v.availability);
    setPhotoKey(v.photoKey);
    setSample(v.sample);
    setMode("vehicle");
  }

  function openNewHotel() {
    setEditingHotel(null);
    setNameEn("");
    setDescriptionEn("");
    setPrice("");
    setLocationEn("");
    setTypeEn("");
    setCheckIn("14:00");
    setCheckOut("12:00");
    setPhotoKey("stayLakeside");
    setSample(false);
    setMode("hotel");
  }

  function openEditHotel(h: AdminHotelRow) {
    setEditingHotel(h);
    setNameEn(h.name);
    setDescriptionEn(h.description);
    setPrice(h.pricePerNightNpr !== null ? String(h.pricePerNightNpr) : "");
    setLocationEn(h.location);
    setTypeEn(h.type);
    setCheckIn(h.checkIn);
    setCheckOut(h.checkOut);
    setPhotoKey(h.photoKey);
    setSample(h.sample);
    setMode("hotel");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = price.trim() ? Number(price) : null;
    const safePrice =
      parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null;

    startTransition(async () => {
      const res =
        mode === "vehicle"
          ? editingVehicle
            ? await updateVehicleAction(editingVehicle.slug, {
                nameEn,
                passengers: Number(passengers) || 1,
                luggage: Number(luggage) || 1,
                pricePerDayNpr: safePrice,
                availability,
                bestForEn,
                descriptionEn,
                sample,
                photoKey,
              })
            : await createVehicleAction({
                nameEn,
                passengers: Number(passengers) || 1,
                luggage: Number(luggage) || 1,
                pricePerDayNpr: safePrice,
                availability,
                bestForEn,
                descriptionEn,
                sample,
                photoKey,
              })
          : editingHotel
            ? await updateHotelAction(editingHotel.slug, {
                nameEn,
                locationEn,
                typeEn,
                descriptionEn,
                pricePerNightNpr: safePrice,
                checkIn,
                checkOut,
                sample,
                photoKey,
              })
            : await createHotelAction({
                nameEn,
                locationEn,
                typeEn,
                descriptionEn,
                pricePerNightNpr: safePrice,
                checkIn,
                checkOut,
                sample,
                photoKey,
              });

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setMode(null);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  const sv = vehicles.find((v) => v.slug === selectedVehicleSlug);
  const sh = hotels.find((h) => h.slug === selectedHotelSlug);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-panel border border-line bg-surface-raised p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedVehicleSlug}
            onChange={(e) => setSelectedVehicleSlug(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface px-2.5 text-xs text-ink"
          >
            <option value="">Vehicle…</option>
            {vehicles.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.name}
              </option>
            ))}
          </select>
          {sv && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => openEditVehicle(sv)}
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-danger"
                onClick={async () => {
                  const ok = await confirm({
                    title: "Delete vehicle?",
                    description:
                      "This vehicle will be permanently removed from your fleet listing.",
                    itemName: sv.name,
                    confirmLabel: "Delete vehicle",
                    tone: "danger",
                  });
                  if (!ok) return;
                  startTransition(async () => {
                    const r = await deleteVehicleAction(sv.slug);
                    setFeedback(
                      r.ok
                        ? { type: "ok", text: r.message ?? "Deleted." }
                        : { type: "err", text: r.error },
                    );
                    if (r.ok) {
                      setSelectedVehicleSlug("");
                      router.refresh();
                    }
                  });
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </>
          )}

          <select
            value={selectedHotelSlug}
            onChange={(e) => setSelectedHotelSlug(e.target.value)}
            className="ml-2 h-9 rounded-control border border-line bg-surface px-2.5 text-xs text-ink"
          >
            <option value="">Hotel…</option>
            {hotels.map((h) => (
              <option key={h.slug} value={h.slug}>
                {h.name}
              </option>
            ))}
          </select>
          {sh && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => openEditHotel(sh)}
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-danger"
                onClick={async () => {
                  const ok = await confirm({
                    title: "Delete hotel?",
                    description:
                      "This hotel will be permanently removed from the public site.",
                    itemName: sh.name,
                    confirmLabel: "Delete hotel",
                    tone: "danger",
                  });
                  if (!ok) return;
                  startTransition(async () => {
                    const r = await deleteHotelAction(sh.slug);
                    setFeedback(
                      r.ok
                        ? { type: "ok", text: r.message ?? "Deleted." }
                        : { type: "err", text: r.error },
                    );
                    if (r.ok) {
                      setSelectedHotelSlug("");
                      router.refresh();
                    }
                  });
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </>
          )}
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={openNewVehicle} className="gap-1">
            <Plus className="size-3.5" /> Add Vehicle
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={openNewHotel}
            className="gap-1"
          >
            <Plus className="size-3.5" /> Add Hotel
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-3.5 py-2 text-sm text-success"
              : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2 text-sm text-danger"
          }
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <AdminDrawer
        open={mode !== null}
        onClose={() => setMode(null)}
        title={
          mode === "vehicle"
            ? editingVehicle
              ? `Edit ${editingVehicle.name}`
              : "Add Vehicle"
            : editingHotel
              ? `Edit ${editingHotel.name}`
              : "Add Hotel"
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMode(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="fleet-crud-form"
              size="sm"
              loading={pending}
            >
              Save
            </Button>
          </>
        }
      >
        <form id="fleet-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Name</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className={inputClass}
            />
          </div>

          {mode === "vehicle" ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Passengers
                  </label>
                  <input
                    required
                    type="number"
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Luggage
                  </label>
                  <input
                    required
                    type="number"
                    value={luggage}
                    onChange={(e) => setLuggage(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Price/day (NPR)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) =>
                      setAvailability(
                        e.target.value as "onRequest" | "unavailable",
                      )
                    }
                    className={inputClass}
                  >
                    <option value="onRequest">On request</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Best for
                </label>
                <input
                  required
                  value={bestForEn}
                  onChange={(e) => setBestForEn(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Location
                  </label>
                  <input
                    required
                    value={locationEn}
                    onChange={(e) => setLocationEn(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Type
                  </label>
                  <input
                    required
                    value={typeEn}
                    onChange={(e) => setTypeEn(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Price/night (NPR)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Check-in
                  </label>
                  <input
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Check-out
                  </label>
                  <input
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Photo</label>
            <select
              value={photoKey}
              onChange={(e) => setPhotoKey(e.target.value)}
              className={inputClass}
            >
              {photoKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={sample}
              onChange={(e) => setSample(e.target.checked)}
              className="size-4 accent-primary"
            />
            Mark as sample data
          </label>
        </form>
      </AdminDrawer>
    </div>
  );
}
