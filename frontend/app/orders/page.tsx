
"use client";

import Link from "next/link";
import { useState } from "react";

type Filter = "All" | "Active" | "Completed";

const filters: Filter[] = ["All", "Active", "Completed"];

export default function OrderHistoryPage() {
  const [activeFilter, setActiveFilter] = useState<Filter>("All");

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-5 md:px-6 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] transition hover:text-[#52643D] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Customer Account
          </p>

          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            My Orders
          </h1>

          <p className="mt-3 text-sm text-[#77796D] md:text-base">
            View your order history and keep track of your food deliveries.
          </p>
        </section>

        {/* Order Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {filters.map((filter) => {
            const selected = activeFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={selected}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  selected
                    ? "bg-[#52643D] text-white shadow-sm"
                    : "border border-[#D8DCCB] bg-white text-[#52643D] hover:bg-[#F0F1E8]"
                }`}
              >
                {filter === "All" ? "All Orders" : filter}
              </button>
            );
          })}
        </div>

        {/* Empty Orders State */}
        <section className="rounded-2xl border border-dashed border-[#D8DCCB] bg-white px-6 py-14 text-center shadow-sm sm:py-16">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F1E8] text-2xl">
            <span aria-hidden="true">🛍️</span>
          </div>

          <h2 className="text-xl font-bold text-[#303522]">
            {activeFilter === "All"
              ? "No order records available"
              : `No ${activeFilter.toLowerCase()} orders`}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
            Your order history and delivery progress will appear here once
            the customer order management API is connected.
          </p>

          <Link
            href="/canteens"
            className="mt-6 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            Browse Canteens
          </Link>
        </section>

        <div className="mt-10 text-center">
          <Link
            href="/canteens"
            className="inline-block rounded-full border border-[#D8DCCB] bg-white px-7 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#F0F1E8]"
          >
            Order More Food
          </Link>
        </div>
      </div>
    </main>
  );
}
