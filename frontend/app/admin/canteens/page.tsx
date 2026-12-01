
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Canteen = {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  status: "Active" | "Inactive";
};

const initialCanteens: Canteen[] = [
  {
    id: "1",
    name: "Canteen in EDUC",
    category: "Rice Meals",
    description:
      "Enjoy affordable-style meals, snacks, and refreshments for your campus day.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
    status: "Active",
  },
  {
    id: "2",
    name: "Canteen in CAA",
    category: "Rice Meals",
    description:
      "Find satisfying Filipino meals and quick snacks between classes.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
    status: "Active",
  },
  {
    id: "3",
    name: "Canteen in Batok Hall",
    category: "Rice Meals",
    description:
      "Your convenient campus stop for everyday meals and refreshments.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
    status: "Active",
  },
  {
    id: "4",
    name: "Boffo",
    category: "Rice Meals",
    description:
      "Enjoy filling meals, tasty snacks, and refreshing drinks.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
    status: "Active",
  },
  {
    id: "5",
    name: "BBC",
    category: "Rice Meals",
    description:
      "Discover familiar food favorites for your everyday campus cravings.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
    status: "Active",
  },
  {
    id: "6",
    name: "Canteen in KH – Left Side",
    category: "Rice Meals",
    description:
      "Grab a satisfying meal or a quick snack during your school day.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
    status: "Active",
  },
  {
    id: "7",
    name: "Canteen in KH – Right Side",
    category: "Rice Meals",
    description:
      "Enjoy convenient meals and refreshments while on campus.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
    status: "Active",
  },
  {
    id: "8",
    name: "Canteen in KH – Back Side",
    category: "Rice Meals",
    description:
      "A convenient place for rice meals, snacks, and drinks.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
    status: "Active",
  },
  {
    id: "9",
    name: "Canteen in Hiraya",
    category: "Rice Meals",
    description:
      "Find your favorite everyday meals and quick campus snacks.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
    status: "Active",
  },
];

export default function AdminCanteensPage() {
  const [canteens, setCanteens] = useState(initialCanteens);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const filteredCanteens = useMemo(() => {
    return canteens.filter((canteen) => {
      const matchesSearch =
        canteen.name.toLowerCase().includes(search.toLowerCase()) ||
        canteen.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || canteen.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || canteen.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [canteens, search, statusFilter, categoryFilter]);

  const activeCount = canteens.filter(
    (canteen) => canteen.status === "Active"
  ).length;

  const inactiveCount = canteens.length - activeCount;

  const toggleStatus = (id: string) => {
    setCanteens((current) =>
      current.map((canteen) =>
        canteen.id === id
          ? {
              ...canteen,
              status:
                canteen.status === "Active" ? "Inactive" : "Active",
            }
          : canteen
      )
    );
  };

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-5 py-10 text-[#303522] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#718653] transition hover:text-[#52643D]"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
              Admin Portal
            </p>
            <h1 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
              Canteen Management
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#858876]">
              Manage registered campus canteens and monitor their account
              status.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#E4DFB5] px-4 py-2 text-xs font-bold text-[#52643D]">
            {canteens.length} Registered Canteens
          </span>
        </div>

        {/* Summary Cards */}
        <section className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Total Canteens</p>
            <p className="mt-3 font-heading text-4xl font-semibold">
              {canteens.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Active Canteens</p>
            <p className="mt-3 font-heading text-4xl font-semibold text-[#52643D]">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Inactive Canteens</p>
            <p className="mt-3 font-heading text-4xl font-semibold text-[#B77955]">
              {inactiveCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Categories</p>
            <p className="mt-3 font-heading text-4xl font-semibold">1</p>
            <p className="mt-1 text-xs text-[#858876]">Rice Meals</p>
          </div>
        </section>

        {/* Canteen List */}
        <section className="mt-9 overflow-hidden rounded-2xl border border-[#EAE8DC] bg-white">
          <div className="border-b border-[#EAE8DC] p-5 sm:p-6">
            <h2 className="font-heading text-2xl font-semibold">
              Registered Canteens
            </h2>
            <p className="mt-1 text-sm text-[#858876]">
              Search, filter, and manage the canteen listings.
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search canteen..."
                className="w-full rounded-xl border border-[#E5E3D8] bg-[#F8F7F0] px-4 py-3 text-sm outline-none transition placeholder:text-[#A2A393] focus:border-[#9AB17A] md:col-span-1"
              />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="w-full rounded-xl border border-[#E5E3D8] bg-[#F8F7F0] px-4 py-3 text-sm outline-none focus:border-[#9AB17A]"
              >
                <option value="All">All Categories</option>
                <option value="Rice Meals">Rice Meals</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-xl border border-[#E5E3D8] bg-[#F8F7F0] px-4 py-3 text-sm outline-none focus:border-[#9AB17A]"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#EEECE2]">
            {filteredCanteens.length > 0 ? (
              filteredCanteens.map((canteen) => (
                <div
                  key={canteen.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[#FCFBF7] sm:flex-row sm:items-center sm:justify-between sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={canteen.image}
                      alt={canteen.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#303522]">
                        {canteen.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#858876]">
                        {canteen.description}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-[#F1F0E5] px-3 py-1 text-[11px] font-semibold text-[#718653]">
                        {canteen.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        canteen.status === "Active"
                          ? "bg-[#EAF1E2] text-[#52643D]"
                          : "bg-[#FBE8CE] text-[#A56845]"
                      }`}
                    >
                      {canteen.status}
                    </span>

                    <Link
                      href={`/canteens/${canteen.id}`}
                      className="rounded-full border border-[#D9DDCC] px-4 py-2 text-xs font-bold text-[#52643D] transition hover:bg-[#F1F3EB]"
                    >
                      View Canteen
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleStatus(canteen.id)}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                        canteen.status === "Active"
                          ? "bg-[#FBE8CE] text-[#9B6545] hover:bg-[#F4D9B8]"
                          : "bg-[#52643D] text-white hover:bg-[#40502F]"
                      }`}
                    >
                      {canteen.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-16 text-center">
                <h3 className="font-heading text-2xl font-semibold">
                  No Canteens Found
                </h3>
                <p className="mt-2 text-sm text-[#858876]">
                  Try changing your search or filter options.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-[#EAE8DC] bg-[#FCFBF7] px-5 py-4 text-xs text-[#858876]">
            Showing {filteredCanteens.length} of {canteens.length} canteens
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-[#A2A393]">
          CanteenHub Admin Portal · Frontend Demonstration
        </p>
      </div>
    </main>
  );
}
