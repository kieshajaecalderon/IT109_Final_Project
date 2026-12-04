
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type DeliveryStatus = "Out for Delivery" | "Delivered";

type Delivery = {
  id: string;
  orderId: string;
  customer: string;
  canteen: string;
  destination: string;
  items: string[];
  deliveryFee: number;
  status: DeliveryStatus;
  instructions: string;
};

export default function RunnerDeliveriesPage() {
  const [deliveries] = useState<Delivery[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const activeCount = deliveries.filter(
    (delivery) => delivery.status === "Out for Delivery"
  ).length;

  const completedCount = deliveries.filter(
    (delivery) => delivery.status === "Delivered"
  ).length;

  const totalEarnings = deliveries
    .filter((delivery) => delivery.status === "Delivered")
    .reduce((total, delivery) => total + delivery.deliveryFee, 0);

  const filteredDeliveries = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return deliveries.filter((delivery) => {
      const matchesFilter =
        filter === "All" || delivery.status === filter;

      const matchesSearch = [
        delivery.id,
        delivery.orderId,
        delivery.customer,
        delivery.canteen,
        delivery.destination,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));

      return matchesFilter && matchesSearch;
    });
  }, [deliveries, filter, search]);

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <Link
            href="/runner"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#718653] transition hover:text-[#52643D]"
          >
            ← Back to Runner Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
                Runner Portal
              </p>

              <h1 className="font-serif text-4xl font-bold sm:text-5xl">
                My Deliveries
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777B68]">
                Keep track of your assigned orders and monitor their delivery
                status once they become available.
              </p>
            </div>

            <Link
              href="/runner/jobs"
              className="w-fit rounded-full border border-[#9AB17A] px-5 py-3 text-sm font-semibold text-[#52643D] transition hover:bg-[#E4DFB5]"
            >
              Browse Available Jobs →
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#777B68]">Active Deliveries</p>
              <span className="rounded-full bg-[#FFF0D9] px-3 py-1 text-xs font-semibold text-[#9A6727]">
                In progress
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold tabular-nums">
              {activeCount}
            </p>

            <p className="mt-1 text-xs text-[#929582]">
              Orders waiting to be delivered
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#777B68]">Completed Deliveries</p>
              <span className="rounded-full bg-[#EAF0E2] px-3 py-1 text-xs font-semibold text-[#52643D]">
                Completed
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold tabular-nums">
              {completedCount}
            </p>

            <p className="mt-1 text-xs text-[#929582]">
              Successfully delivered orders
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#777B68]">
              Completed Delivery Fees
            </p>

            <p className="mt-3 text-3xl font-bold tabular-nums text-[#52643D]">
              ₱{totalEarnings.toLocaleString("en-PH")}
            </p>

            <p className="mt-1 text-xs text-[#929582]">
              Fees from completed deliveries
            </p>
          </div>
        </section>

        {/* Search */}
        <section className="mb-6 rounded-3xl border border-[#E8E6D9] bg-white p-5 shadow-sm sm:p-6">
          <label
            htmlFor="delivery-search"
            className="mb-2 block text-sm font-semibold text-[#626653]"
          >
            Search My Deliveries
          </label>

          <input
            id="delivery-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search delivery ID, order ID, customer, or canteen..."
            className="w-full rounded-xl border border-[#E8E6D9] bg-[#FCFBF7] px-4 py-3 text-sm outline-none transition placeholder:text-[#A0A18F] focus:border-[#9AB17A] focus:ring-2 focus:ring-[#9AB17A]/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#929582]">
              Showing {filteredDeliveries.length} of {deliveries.length}{" "}
              deliveries
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-sm font-semibold text-[#718653] underline hover:text-[#52643D]"
              >
                Clear search
              </button>
            )}
          </div>
        </section>

        {/* Status Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {["All", "Out for Delivery", "Delivered"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                filter === status
                  ? "bg-[#52643D] text-white"
                  : "border border-[#DCDDCB] bg-white text-[#626653] hover:bg-[#EAEEDF]"
              }`}
            >
              {status}
              {status === "All"
                ? ` (${deliveries.length})`
                : status === "Delivered"
                  ? ` (${completedCount})`
                  : ` (${activeCount})`}
            </button>
          ))}
        </div>

        {/* Delivery List */}
        {filteredDeliveries.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E6D9] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl">📦</div>

            <h2 className="font-serif text-2xl font-bold">
              No Deliveries Found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777B68]">
              {deliveries.length === 0
                ? "You do not have any assigned deliveries available yet. Your deliveries will appear here once the runner delivery service is connected."
                : "No deliveries match your current search or selected status."}
            </p>

            {(search || filter !== "All") && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[#52643D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718653]"
              >
                Clear Filters
              </button>
            )}

            <div>
              <Link
                href="/runner/jobs"
                className="mt-5 inline-block text-sm font-semibold text-[#52643D] underline"
              >
                Browse Available Jobs →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {filteredDeliveries.map((delivery) => (
              <article
                key={delivery.id}
                className="rounded-3xl border border-[#E8E6D9] bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#718653]">
                      {delivery.id}
                    </p>

                    <h2 className="mt-1 text-lg font-bold">
                      {delivery.orderId}
                    </h2>

                    <p className="mt-1 text-sm text-[#777B68]">
                      {delivery.canteen}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      delivery.status === "Delivered"
                        ? "bg-[#EAF0E2] text-[#52643D]"
                        : "bg-[#FFF0D9] text-[#9A6727]"
                    }`}
                  >
                    {delivery.status === "Delivered"
                      ? "✓ Delivered"
                      : "In Progress"}
                  </span>
                </div>

                <div className="space-y-4 border-y border-[#EEEDE5] py-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Customer
                    </p>
                    <p className="mt-1 font-semibold">
                      {delivery.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Destination
                    </p>
                    <p className="mt-1 text-sm leading-6">
                      {delivery.destination}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Order Items
                    </p>

                    <ul className="mt-2 space-y-1">
                      {delivery.items.map((item, index) => (
                        <li
                          key={`${delivery.id}-${index}`}
                          className="flex gap-2 text-sm text-[#626653]"
                        >
                          <span className="text-[#718653]">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#F8F7F0] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Instructions
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[#626653]">
                      {delivery.instructions}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-[#777B68]">Delivery Fee</p>
                    <p className="text-2xl font-bold text-[#52643D]">
                      ₱{delivery.deliveryFee.toLocaleString("en-PH")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-3 text-center text-sm font-semibold ${
                      delivery.status === "Delivered"
                        ? "bg-[#EAF0E2] text-[#52643D]"
                        : "bg-[#FFF0D9] text-[#9A6727]"
                    }`}
                  >
                    {delivery.status === "Delivered"
                      ? "✓ Delivery Completed"
                      : "Delivery In Progress"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
