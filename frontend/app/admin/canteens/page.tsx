
"use client";

import Link from "next/link";

export default function AdminCanteensPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-5 py-10 text-[#303522] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#718653] transition hover:text-[#52643D]"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
            Admin Portal
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            Canteen Management
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#858876]">
            Manage registered campus canteens and monitor their account
            information and status.
          </p>
        </div>

        {/* Summary Cards */}
        <section className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Total Canteens",
            "Active Canteens",
            "Inactive Canteens",
            "Categories",
          ].map((label) => (
            <div
              key={label}
              className="rounded-2xl border border-[#EAE8DC] bg-white p-5"
            >
              <p className="text-sm text-[#858876]">{label}</p>
              <p className="mt-3 font-heading text-4xl font-semibold">—</p>
              <p className="mt-1 text-xs text-[#A2A393]">
                Awaiting backend data
              </p>
            </div>
          ))}
        </section>

        {/* Canteen List */}
        <section className="mt-9 overflow-hidden rounded-2xl border border-[#EAE8DC] bg-white">
          <div className="border-b border-[#EAE8DC] p-5 sm:p-6">
            <h2 className="font-heading text-2xl font-semibold">
              Registered Canteens
            </h2>

            <p className="mt-1 text-sm text-[#858876]">
              Canteen records and management controls will appear here once
              the admin API is connected.
            </p>
          </div>

          <div className="px-5 py-16 text-center sm:px-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F1F0E5]">
              <span className="text-3xl text-[#718653]">⌂</span>
            </div>

            <h3 className="mt-5 font-heading text-2xl font-semibold">
              Canteen Records Unavailable
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#858876]">
              No canteen records are currently displayed. The list will be
              populated when the admin canteen management API is connected.
            </p>
          </div>

          <div className="border-t border-[#EAE8DC] bg-[#FCFBF7] px-5 py-4 text-xs text-[#858876]">
            Canteen records have not been loaded.
          </div>
        </section>

        <div className="mt-8 flex justify-center">
          <Link
            href="/admin"
            className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#40502F]"
          >
            Back to Admin Dashboard
          </Link>
        </div>

        <p className="mt-8 text-center text-xs text-[#A2A393]">
          CanteenHub Admin Portal
        </p>
      </div>
    </main>
  );
}
