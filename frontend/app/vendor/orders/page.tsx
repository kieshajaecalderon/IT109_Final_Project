
"use client";

import Link from "next/link";

export default function VendorOrdersPage() {
  const statistics = [
    {
      label: "Total Orders",
      description: "Orders received",
    },
    {
      label: "New Orders",
      description: "Awaiting preparation",
    },
    {
      label: "Preparing",
      description: "Currently being prepared",
    },
    {
      label: "Ready for Pickup",
      description: "Waiting for a runner",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/vendor"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] hover:underline"
        >
          ← Back to Vendor Dashboard
        </Link>

        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Vendor Portal
          </p>

          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            Order Management
          </h1>

          <p className="mt-3 text-sm text-[#77796D]">
            Review customer orders, monitor preparation, and manage order
            statuses.
          </p>
        </section>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#77796D]">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-[#52643D]">—</p>
              <p className="mt-1 text-xs text-[#929487]">
                {stat.description}
              </p>
            </div>
          ))}
        </section>

        {/* Sales Summary */}
        <section className="mb-8 rounded-2xl border border-[#E5E5D9] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#929487]">
                Order Sales
              </p>
              <p className="mt-2 text-2xl font-bold text-[#52643D]">—</p>
              <p className="mt-1 text-xs text-[#929487]">
                Sales information will appear when order data is connected.
              </p>
            </div>

            <div className="rounded-xl bg-[#F0F1E9] p-4 text-sm text-[#52643D]">
              <span className="font-semibold">Vendor workflow</span>
              <p className="mt-1 text-xs text-[#77796D]">
                Paid → Preparing → Ready for Pickup
              </p>
            </div>
          </div>
        </section>

        {/* Orders Empty State */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-10 text-center shadow-sm sm:p-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F1E9]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#718653]"
              aria-hidden="true"
            >
              <path d="M8 6h13" />
              <path d="M8 12h13" />
              <path d="M8 18h13" />
              <path d="M3 6h.01" />
              <path d="M3 12h.01" />
              <path d="M3 18h.01" />
            </svg>
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#303522]">
            Order Records Unavailable
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#77796D]">
            Customer orders will appear here once the vendor order
            management API is available and connected to the frontend.
            Order details, sales totals, and status updates will be
            displayed when the backend integration is ready.
          </p>

          <Link
            href="/vendor"
            className="mt-6 inline-flex rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            Back to Vendor Dashboard
          </Link>
        </section>
      </div>
    </main>
  );
}
