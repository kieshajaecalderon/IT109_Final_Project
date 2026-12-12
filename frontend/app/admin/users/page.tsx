
"use client";

import Link from "next/link";

const stats = [
  {
    label: "Total Users",
    icon: "👥",
    description: "User statistics will appear when the API is connected.",
  },
  {
    label: "Customers",
    icon: "🎓",
    description: "Customer account statistics are not available yet.",
  },
  {
    label: "Vendors",
    icon: "🏪",
    description: "Vendor account statistics are not available yet.",
  },
  {
    label: "Runners",
    icon: "🛵",
    description: "Runner account statistics are not available yet.",
  },
];

export default function AdminUsersPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Back Navigation */}
        <Link
          href="/admin"
          className="mb-5 inline-flex text-sm font-semibold text-[#718653] transition hover:text-[#52643D]"
        >
          ← Back to Admin Dashboard
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Admin Portal
          </p>

          <h1 className="font-serif text-4xl font-bold sm:text-5xl">
            User Management
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777B68]">
            View registered platform users and manage customer, vendor,
            runner, and administrator accounts.
          </p>
        </div>

        {/* Summary Cards */}
        <section className="mb-8">
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-bold">
              User Overview
            </h2>

            <p className="mt-1 text-sm text-[#777B68]">
              Account statistics will be displayed when user management
              is connected to the backend.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-[#777B68]">
                    {stat.label}
                  </p>

                  <span className="text-2xl">{stat.icon}</span>
                </div>

                <p className="text-3xl font-bold tabular-nums">—</p>

                <p className="mt-2 text-xs leading-5 text-[#929582]">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Registered Users */}
        <section className="overflow-hidden rounded-3xl border border-[#E8E6D9] bg-white shadow-sm">
          <div className="border-b border-[#EEEDE5] p-6">
            <h2 className="font-serif text-2xl font-bold">
              Registered Users
            </h2>

            <p className="mt-1 text-sm text-[#777B68]">
              Manage platform accounts and their assigned roles.
            </p>
          </div>

          <div className="px-6 py-16 text-center">
            <div className="mb-4 text-5xl">👥</div>

            <h3 className="font-serif text-2xl font-bold">
              User Records Unavailable
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#777B68]">
              Registered user records will appear here once the Admin
              User Management API is available and connected.
            </p>

            <p className="mx-auto mt-3 max-w-lg text-xs leading-5 text-[#929582]">
              Account search, role filtering, status management, and
              activation controls will be available when backend
              integration is completed.
            </p>

            <Link
              href="/admin"
              className="mt-6 inline-flex rounded-full bg-[#52643D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718653]"
            >
              Return to Admin Dashboard
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#929582]">
          CanteenHub Admin Portal
        </p>
      </div>
    </main>
  );
}
