import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  MapPin,
  Sparkles,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { getAdminOverview } from "@/lib/admin/data";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  const { counts, tourCategories, recentTours, inquiries } =
    await getAdminOverview();

  const livePercent =
    counts.tours > 0 ? Math.round((counts.liveTours / counts.tours) * 100) : 0;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        meta="Dashboard"
        title="Overview"
        description="Manage your tours, destinations, fleet, and incoming trip inquiries."
        actions={
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-surface-raised px-3.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
          >
            Open public site
            <ExternalLink className="size-4 text-ink-muted" aria-hidden />
          </Link>
        }
      />

      <section
        aria-label="Key metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Inquiries"
          value={counts.inquiries}
          hint={`${counts.openInquiries} new awaiting review`}
          icon={Inbox}
          href="/admin/inquiries"
          tone={counts.openInquiries > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Tours & Treks"
          value={counts.tours}
          hint={`${counts.featuredTours} featured · ${counts.sampleTours} sample`}
          icon={Compass}
          href="/admin/tours"
          tone="primary"
        />
        <StatCard
          label="Destinations"
          value={counts.destinations}
          hint={`${counts.activities} activities listed`}
          icon={MapPin}
          href="/admin/destinations"
        />
        <StatCard
          label="Fleet & Stays"
          value={counts.vehicles + counts.hotels}
          hint={`${counts.vehicles} vehicles · ${counts.hotels} hotels`}
          icon={Building2}
          href="/admin/fleet"
          tone={counts.sampleFleet === 0 ? "success" : "default"}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Tours preview */}
        <section className="overflow-hidden rounded-panel border border-line bg-surface-raised">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Tours & Packages
              </h2>
              <p className="text-xs text-ink-muted">
                Showing {recentTours.length} of {counts.tours} published tours
              </p>
            </div>
            <Link
              href="/admin/tours"
              className="inline-flex items-center gap-1 rounded-control px-2.5 py-1.5 text-xs font-medium text-primary-ink transition-colors hover:bg-accent-soft"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Days</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentTours.map((tour) => (
                  <tr
                    key={tour.slug}
                    className="transition-colors hover:bg-surface-muted/40"
                  >
                    <td className="px-5 py-3 font-medium">
                      <Link
                        href={`/admin/tours?q=${encodeURIComponent(tour.slug)}`}
                        className="inline-flex items-center gap-1.5 text-ink hover:text-primary-ink hover:underline"
                      >
                        {tour.title}
                        {tour.featured && (
                          <Sparkles
                            className="size-3.5 shrink-0 text-primary-ink"
                            aria-label="Featured"
                          />
                        )}
                      </Link>
                    </td>
                    <td className="px-5 py-3 capitalize text-ink-muted">
                      {tour.category}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-ink-muted">
                      {tour.days}d
                    </td>
                    <td className="px-5 py-3 tabular-nums text-ink-muted whitespace-nowrap">
                      {tour.priceNpr !== null && tour.priceNpr > 0
                        ? `NPR ${tour.priceNpr.toLocaleString("en-US")}`
                        : "DM for price"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        tone={tour.sample ? "warning" : "success"}
                        dot
                      >
                        {tour.sample ? "Sample" : "Live"}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-line md:hidden">
            {recentTours.map((tour) => (
              <li key={tour.slug}>
                <Link
                  href={routes.tour(tour.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {tour.title}
                    </p>
                    <p className="text-xs capitalize text-ink-muted">
                      {tour.category} · {tour.days}d
                    </p>
                  </div>
                  <StatusBadge tone={tour.sample ? "warning" : "success"} dot>
                    {tour.sample ? "Sample" : "Live"}
                  </StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Right column */}
        <div className="space-y-6">
          {/* Content readiness */}
          <section className="rounded-panel border border-line bg-surface-raised p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-ink">
                Tour Readiness
              </h2>
              <span className="text-xs font-semibold tabular-nums text-ink">
                {livePercent}% live
              </span>
            </div>
            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-muted"
              role="progressbar"
              aria-valuenow={livePercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Live tours percentage"
            >
              <div
                className="h-full rounded-full bg-success transition-all duration-300"
                style={{ width: `${livePercent}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-ink-muted">
              {counts.liveTours} live · {counts.sampleTours} sample records
              awaiting final details.
            </p>
          </section>

          {/* Recent inquiries */}
          <section className="rounded-panel border border-line bg-surface-raised p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Recent Inquiries
              </h2>
              <Link
                href="/admin/inquiries"
                className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-xs font-medium text-primary-ink hover:bg-accent-soft"
              >
                Manage
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            {inquiries.length === 0 ? (
              <p className="mt-4 rounded-control border border-dashed border-line bg-surface-muted/40 p-4 text-sm text-ink-muted">
                No stored inquiries yet. Connect a database (e.g. Supabase) in{" "}
                <code className="font-mono text-xs text-ink">
                  lib/inquiries/store.ts
                </code>{" "}
                to persist form submissions.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {inquiries.map((inq) => (
                  <li
                    key={inq.reference}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-mono text-xs text-ink">
                      {inq.reference}
                    </span>
                    <StatusBadge tone="info" dot>
                      {inq.status}
                    </StatusBadge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Catalog breakdown */}
          <section className="rounded-panel border border-line bg-surface-raised p-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Catalog Breakdown
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {tourCategories.map(([category, count]) => {
                const share =
                  counts.tours > 0 ? Math.round((count / counts.tours) * 100) : 0;
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <dt className="capitalize text-ink-muted">{category}</dt>
                      <dd className="text-xs font-semibold tabular-nums text-ink">
                        {count}{" "}
                        <span className="font-normal text-ink-muted">
                          ({share}%)
                        </span>
                      </dd>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between border-t border-line pt-3 text-ink-muted">
                <dt className="inline-flex items-center gap-1.5">
                  <ImageIcon className="size-3.5" aria-hidden />
                  Gallery photos
                </dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {counts.gallery}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
