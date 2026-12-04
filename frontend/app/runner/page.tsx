
"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

const runnerActions = [
  {
    title: "Available Delivery Jobs",
    description:
      "Browse orders waiting for a runner and review their delivery details.",
    href: "/runner/jobs",
    action: "Browse Available Jobs",
    icon: "📦",
  },
  {
    title: "My Deliveries",
    description:
      "View your assigned deliveries and manage their progress.",
    href: "/runner/deliveries",
    action: "Manage Deliveries",
    icon: "🚴",
  },
];

export default function RunnerDashboard() {
  const { user, isLoading } = useAuth();

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Runner";

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Student Delivery Portal
          </p>

          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            Runner Dashboard
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#77796D] md:text-base">
            Manage your delivery activities, find available jobs, and keep
            track of your assigned orders.
          </p>
        </section>

        {/* Welcome Section */}
        <section className="relative mb-10 overflow-hidden rounded-3xl bg-[#52643D] p-6 text-white sm:p-8 md:p-10">
          <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-8 h-48 w-48 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
              Welcome{!isLoading && user ? "," : ""}
            </p>

            <h2 className="mt-3 font-[var(--font-cormorant)] text-3xl font-bold md:text-4xl">
              {isLoading ? "Welcome, Runner!" : `Hello, ${firstName}!`}
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/80 md:text-base">
              Ready for your next delivery? Help make campus food ordering
              convenient by bringing meals safely to their destinations.
            </p>

            <Link
              href="/runner/jobs"
              className="mt-6 inline-flex items-center rounded-full bg-[#FBE8CE] px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#E4DFB5] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#52643D]"
            >
              Find Delivery Jobs
              <span className="ml-2" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
              Your Delivery Activities
            </h2>

            <p className="mt-1 text-sm text-[#77796D]">
              Choose an activity to get started.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {runnerActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-2xl border border-[#E5E5D9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#9AB17A] hover:shadow-md sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F1E9] text-2xl">
                      {action.icon}
                    </span>

                    <h3 className="text-lg font-bold text-[#303522]">
                      {action.title}
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-[#77796D]">
                      {action.description}
                    </p>
                  </div>

                  <span
                    className="text-xl text-[#718653] transition group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </div>

                <p className="mt-6 text-sm font-bold text-[#52643D] group-hover:underline">
                  {action.action}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Deliveries */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-5 shadow-sm sm:p-7 md:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
                Recent Deliveries
              </h2>

              <p className="mt-1 text-sm text-[#77796D]">
                Your latest assigned and completed delivery activities.
              </p>
            </div>

            <Link
              href="/runner/deliveries"
              className="w-fit text-sm font-bold text-[#52643D] transition hover:underline"
            >
              View All Deliveries →
            </Link>
          </div>

          <div className="mt-6 rounded-xl bg-[#F8F7F0] px-5 py-12 text-center">
            <div className="mb-4 text-4xl" aria-hidden="true">
              📦
            </div>

            <h3 className="text-lg font-bold text-[#303522]">
              No Recent Deliveries
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77796D]">
              Your assigned deliveries will appear here once they are
              available.
            </p>

            <Link
              href="/runner/jobs"
              className="mt-5 inline-flex items-center rounded-full bg-[#52643D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718653]"
            >
              Browse Delivery Jobs
              <span className="ml-2" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
