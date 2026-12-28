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
import { useFormState } from "@/lib/use-form-state";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

type FleetFormData = {
  nameEn: string;
  descriptionEn: string;
  price: string;
  photoKey: string;
  sample: boolean;
  passengers: string;
  luggage: string;
  bestForEn: string;
  availability: "onRequest" | "unavailable";
  locationEn: string;
  typeEn: string;
  checkIn: string;
  checkOut: string;
};

const baseFleetForm = (photoKey: string): FleetFormData => ({
  nameEn: "",
  descriptionEn: "",
  price: "",
  photoKey,
  sample: false,
  passengers: "4",
  luggage: "3",
  bestForEn: "",
  availability: "onRequest",
  locationEn: "",
  typeEn: "",
  checkIn: "14:00",
  checkOut: "12:00",
});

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

  const { form, updateField, resetForm } = useFormState<FleetFormData>(
    baseFleetForm(photoKeys[0] ?? "jeep"),
  );

  function openNewVehicle() {
    setEditingVehicle(null);
    resetForm(baseFleetForm("jeep"));
    setMode("vehicle");
  }

  function openEditVehicle(v: AdminVehicleRow) {
    setEditingVehicle(v);
    resetForm({
      ...baseFleetForm(v.photoKey),
      nameEn: v.name,
      descriptionEn: v.description,
      price: v.pricePerDayNpr !== null ? String(v.pricePerDayNpr) : "",
      passengers: String(v.passengers),
      luggage: String(v.luggage),
      bestForEn: v.bestFor,
      availability: v.availability,
      sample: v.sample,
    });
    setMode("vehicle");
  }

  function openNewHotel() {
    setEditingHotel(null);
    resetForm(baseFleetForm("stayLakeside"));
    setMode("hotel");
  }

  function openEditHotel(h: AdminHotelRow) {
    setEditingHotel(h);
    resetForm({
      ...baseFleetForm(h.photoKey),
      nameEn: h.name,
      descriptionEn: h.description,
      price: h.pricePerNightNpr !== null ? String(h.pricePerNightNpr) : "",
      locationEn: h.location,
      typeEn: h.type,
      checkIn: h.checkIn,
      checkOut: h.checkOut,
      sample: h.sample,
    });
    setMode("hotel");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = form.price.trim() ? Number(form.price) : null;
    const safePrice =
      parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null;

    startTransition(async () => {
      const res =
        mode === "vehicle"
          ? editingVehicle
            ? await updateVehicleAction(editingVehicle.slug, {
                nameEn: form.nameEn,
                passengers: Number(form.passengers) || 1,
                luggage: Number(form.luggage) || 1,
                pricePerDayNpr: safePrice,
                availability: form.availability,
                bestForEn: form.bestForEn,
                descriptionEn: form.descriptionEn,
                sample: form.sample,
                photoKey: form.photoKey,
              })
            : await createVehicleAction({
                nameEn: form.nameEn,
                passengers: Number(form.passengers) || 1,
                luggage: Number(form.luggage) || 1,
                pricePerDayNpr: safePrice,
                availability: form.availability,
                bestForEn: form.bestForEn,
                descriptionEn: form.descriptionEn,
                sample: form.sample,
                photoKey: form.photoKey,
              })
          : editingHotel
            ? await updateHotelAction(editingHotel.slug, {
                nameEn: form.nameEn,
                locationEn: form.locationEn,
                typeEn: form.typeEn,
                descriptionEn: form.descriptionEn,
                pricePerNightNpr: safePrice,
                checkIn: form.checkIn,
                checkOut: form.checkOut,
                sample: form.sample,
                photoKey: form.photoKey,
              })
            : await createHotelAction({
                nameEn: form.nameEn,
                locationEn: form.locationEn,
                typeEn: form.typeEn,
                descriptionEn: form.descriptionEn,
                pricePerNightNpr: safePrice,
                checkIn: form.checkIn,
                checkOut: form.checkOut,
                sample: form.sample,
                photoKey: form.photoKey,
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
              value={form.nameEn}
              onChange={(e) => updateField("nameEn", e.target.value)}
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
                    value={form.passengers}
                    onChange={(e) =>
                      updateField("passengers", e.target.value)
                    }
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
                    value={form.luggage}
                    onChange={(e) => updateField("luggage", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Price/day (NPR, optional)
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="DM for price"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Availability
                  </label>
                  <select
                    value={form.availability}
                    onChange={(e) =>
                      updateField(
                        "availability",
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
                  value={form.bestForEn}
                  onChange={(e) => updateField("bestForEn", e.target.value)}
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
                    value={form.locationEn}
                    onChange={(e) => updateField("locationEn", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Type
                  </label>
                  <input
                    required
                    value={form.typeEn}
                    onChange={(e) => updateField("typeEn", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Price/night (NPR, optional)
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="DM for price"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Check-in
                  </label>
                  <input
                    value={form.checkIn}
                    onChange={(e) => updateField("checkIn", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Check-out
                  </label>
                  <input
                    value={form.checkOut}
                    onChange={(e) => updateField("checkOut", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Photo</label>
            <select
              value={form.photoKey}
              onChange={(e) => updateField("photoKey", e.target.value)}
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
              value={form.descriptionEn}
              onChange={(e) => updateField("descriptionEn", e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.sample}
              onChange={(e) => updateField("sample", e.target.checked)}
              className="size-4 accent-primary"
            />
            Mark as sample data
          </label>
        </form>
      </AdminDrawer>
    </div>
  );
}
