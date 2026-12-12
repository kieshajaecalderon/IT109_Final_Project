
"use client";

import Link from "next/link";

const stats = [
  "Total Menu Items",
  "Available Items",
  "Unavailable Items",
];

export default function VendorMenuPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/vendor"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] hover:underline"
        >
          ← Back to Vendor Dashboard
        </Link>

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#718653]">
              Vendor Portal
            </p>

            <h1 className="font-[var(--font-cormorant)] text-4xl font-bold sm:text-5xl">
              Menu Management
            </h1>

            <p className="mt-2 text-sm text-[#77796D]">
              Add, update, and manage your canteen&apos;s food listings.
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((label) => (
            <div
              key={label}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-5"
            >
              <p className="text-sm text-[#77796D]">{label}</p>
              <p className="mt-2 text-3xl font-bold">—</p>
              <p className="mt-1 text-xs text-[#929487]">
                Awaiting menu data
              </p>
            </div>
          ))}
        </section>

        {/* Menu Management */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-5 sm:p-6 md:p-8">
          <div className="mb-6">
            <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
              Your Menu Items
            </h2>

            <p className="mt-1 text-sm text-[#77796D]">
              Manage your food and beverage listings.
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-[#D8DCCB] bg-[#FCFBF7] px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F1E9]">
              <span className="text-3xl text-[#718653]">☷</span>
            </div>

            <h3 className="mt-5 font-[var(--font-cormorant)] text-2xl font-bold">
              Menu Records Unavailable
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77796D]">
              Your menu items will appear here once your vendor account is
              connected to its assigned canteen. Menu management will be
              available after that connection is established.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
