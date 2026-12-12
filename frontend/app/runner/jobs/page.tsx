
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export default function RunnerJobsPage() {
  const [search, setSearch] = useState("");
  const [feeFilter, setFeeFilter] = useState("all");

  // No runner jobs API is available yet.
  // Keep the list empty until real backend data can be connected.
  const jobs: never[] = [];

  const filteredJobs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch = JSON.stringify(job)
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesFee = feeFilter === "all";

      return matchesSearch && matchesFee;
    });
  }, [jobs, search, feeFilter]);

  const clearFilters = () => {
    setSearch("");
    setFeeFilter("all");
  };

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <section className="mb-8">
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

              <h1 className="font-[var(--font-cormorant)] text-4xl font-bold sm:text-5xl">
                Available Delivery Jobs
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777B68]">
                Browse available orders, review delivery details, and find
                delivery opportunities around campus.
              </p>
            </div>

            <Link
              href="/runner/deliveries"
              className="w-fit rounded-full border border-[#9AB17A] px-5 py-3 text-sm font-semibold text-[#52643D] transition hover:bg-[#E4DFB5]"
            >
              My Deliveries →
            </Link>
          </div>
        </section>

        {/* Job Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#777B68]">Available Jobs</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#52643D]">
              {jobs.length}
            </p>
            <p className="mt-1 text-xs text-[#929582]">
              Currently available delivery opportunities
            </p>
          </article>

          <article className="rounded-2xl border border-[#E8E6D9] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#777B68]">Potential Delivery Fees</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#52643D]">
              ₱0.00
            </p>
            <p className="mt-1 text-xs text-[#929582]">
              Fees will appear when delivery jobs are available
            </p>
          </article>
        </section>

        {/* Search and Filters */}
        <section className="mb-7 rounded-3xl border border-[#E8E6D9] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold">Find a Delivery Job</h2>
            <p className="mt-1 text-sm text-[#777B68]">
              Search available orders or filter them by delivery fee.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
            <div>
              <label
                htmlFor="job-search"
                className="mb-2 block text-sm font-semibold text-[#626653]"
              >
                Search Jobs
              </label>

              <input
                id="job-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search job ID, customer, or canteen..."
                className="w-full rounded-xl border border-[#E8E6D9] bg-[#FCFBF7] px-4 py-3 text-sm outline-none transition placeholder:text-[#A0A18F] focus:border-[#9AB17A] focus:ring-2 focus:ring-[#9AB17A]/20"
              />
            </div>

            <div>
              <label
                htmlFor="fee-filter"
                className="mb-2 block text-sm font-semibold text-[#626653]"
              >
                Delivery Fee
              </label>

              <select
                id="fee-filter"
                value={feeFilter}
                onChange={(event) => setFeeFilter(event.target.value)}
                className="w-full rounded-xl border border-[#E8E6D9] bg-[#FCFBF7] px-4 py-3 text-sm outline-none transition focus:border-[#9AB17A] focus:ring-2 focus:ring-[#9AB17A]/20"
              >
                <option value="all">All Delivery Fees</option>
                <option value="20">₱20 and below</option>
                <option value="25">₱25 only</option>
                <option value="30">₱30 and above</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#929582]">
              Showing {filteredJobs.length} of {jobs.length} available jobs
            </p>

            {(search || feeFilter !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-[#718653] underline transition hover:text-[#52643D]"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* Empty State */}
        {filteredJobs.length === 0 && (
          <section className="rounded-3xl border border-[#E8E6D9] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl" aria-hidden="true">
              📦
            </div>

            <h2 className="font-[var(--font-cormorant)] text-2xl font-bold">
              No Available Jobs
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777B68]">
              There are currently no delivery jobs to display. New delivery
              opportunities will appear here when they become available.
            </p>

            {(search || feeFilter !== "all") && (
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
                href="/runner/deliveries"
                className="mt-5 inline-block text-sm font-semibold text-[#52643D] underline"
              >
                View My Deliveries →
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
