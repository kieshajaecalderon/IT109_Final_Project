
"use client";

import Link from "next/link";

const stats = [
  { label: "Available Jobs", value: "4" },
  { label: "Active Deliveries", value: "2" },
  { label: "Completed Deliveries", value: "12" },
  { label: "Total Earnings", value: "₱1,200" },
];

const recentDeliveries = [
  {
    id: "DEL-001",
    canteen: "Canteen in EDUC",
    customer: "Juan Dela Cruz",
    status: "Out for Delivery",
  },
  {
    id: "DEL-002",
    canteen: "Boffo",
    customer: "Maria Santos",
    status: "Delivered",
  },
];

export default function RunnerDashboard() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522]">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Student Delivery Portal
          </p>
          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            Runner Dashboard
          </h1>
          <p className="mt-3 text-sm text-[#77796D] md:text-base">
            Find delivery jobs, manage your active deliveries, and track your
            completed tasks.
          </p>
        </section>

        {/* Welcome Card */}
        <section className="mb-8 rounded-2xl bg-[#52643D] p-7 text-white md:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Welcome, Student Runner
          </p>
          <h2 className="mt-3 font-[var(--font-cormorant)] text-3xl font-bold md:text-4xl">
            Ready for your next delivery?
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Help students receive their campus meals conveniently while
            earning through every successful delivery.
          </p>
          <Link
            href="/runner/jobs"
            className="mt-6 inline-block rounded-full bg-[#FBE8CE] px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#E4DFB5]"
          >
            Find Delivery Jobs →
          </Link>
        </section>

        {/* Statistics */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6"
            >
              <p className="text-sm text-[#77796D]">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-[#52643D]">
                {stat.value}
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
              href="/runner/jobs"
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6 transition hover:border-[#9AB17A]"
            >
              <h3 className="text-lg font-bold">Available Delivery Jobs</h3>
              <p className="mt-2 text-sm text-[#77796D]">
                Browse available orders and accept delivery requests.
              </p>
              <span className="mt-5 inline-block text-sm font-bold text-[#52643D]">
                Browse Jobs →
              </span>
            </Link>

            <Link
              href="/runner/deliveries"
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6 transition hover:border-[#9AB17A]"
            >
              <h3 className="text-lg font-bold">My Deliveries</h3>
              <p className="mt-2 text-sm text-[#77796D]">
                View active deliveries and update their progress.
              </p>
              <span className="mt-5 inline-block text-sm font-bold text-[#52643D]">
                Manage Deliveries →
              </span>
            </Link>
          </div>
        </section>

        {/* Recent Deliveries */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
                Recent Deliveries
              </h2>
              <p className="mt-1 text-sm text-[#77796D]">
                A quick overview of your recent delivery activities.
              </p>
            </div>

            <Link
              href="/runner/deliveries"
              className="text-sm font-bold text-[#52643D] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-4">
            {recentDeliveries.map((delivery) => (
              <div
                key={delivery.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAEADE] p-5"
              >
                <div>
                  <p className="font-bold">{delivery.id}</p>
                  <p className="mt-1 text-sm text-[#77796D]">
                    {delivery.canteen} · {delivery.customer}
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-bold ${
                    delivery.status === "Delivered"
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {delivery.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
