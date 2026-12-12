
"use client";

import Link from "next/link";

const stats = [
  "Total Orders",
  "Pending Orders",
  "Menu Items",
  "Today's Sales",
];

export default function VendorDashboard() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522]">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <section className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
              Vendor Portal
            </p>

            <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
              Vendor Dashboard
            </h1>

            <p className="mt-3 text-sm text-[#77796D]">
              Manage your canteen, food menu, and customer orders.
            </p>
          </div>

          <Link
            href="/vendor/menu"
            className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            + Manage Menu
          </Link>
        </section>

        {/* Canteen Information */}
        <section className="mb-8 rounded-2xl bg-[#52643D] p-7 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Your Canteen
          </p>

          <h2 className="mt-2 font-[var(--font-cormorant)] text-3xl font-bold">
            Canteen Information
          </h2>

          <p className="mt-2 text-sm text-white/80">
            Your assigned canteen information will appear here once the vendor
            account connection is available.
          </p>
        </section>

        {/* Statistics */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((label) => (
            <div
              key={label}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6"
            >
              <p className="text-sm text-[#77796D]">{label}</p>

              <p className="mt-3 text-3xl font-bold text-[#52643D]">—</p>

              <p className="mt-2 text-xs text-[#929487]">
                Awaiting backend data
              </p>
            </div>
          ))}
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <h2 className="mb-5 font-[var(--font-cormorant)] text-3xl font-bold">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/vendor/menu"
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6 transition hover:border-[#9AB17A]"
            >
              <h3 className="text-lg font-bold">Menu Management</h3>

              <p className="mt-2 text-sm text-[#77796D]">
                Add new meals, update prices, and manage item availability.
              </p>

              <span className="mt-5 inline-block text-sm font-bold text-[#52643D]">
                Manage Menu →
              </span>
            </Link>

            <Link
              href="/vendor/orders"
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6 transition hover:border-[#9AB17A]"
            >
              <h3 className="text-lg font-bold">Incoming Orders</h3>

              <p className="mt-2 text-sm text-[#77796D]">
                Review customer orders and update their preparation status.
              </p>

              <span className="mt-5 inline-block text-sm font-bold text-[#52643D]">
                View Orders →
              </span>
            </Link>
          </div>
        </section>

        {/* Recent Orders */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
                Recent Orders
              </h2>

              <p className="mt-1 text-sm text-[#77796D]">
                A quick look at your latest customer orders.
              </p>
            </div>

            <Link
              href="/vendor/orders"
              className="text-sm font-bold text-[#52643D] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="py-12 text-center">
            <h3 className="font-[var(--font-cormorant)] text-2xl font-bold">
              Order Records Unavailable
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77796D]">
              Recent customer orders will appear here when the vendor order
              management API is connected.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
