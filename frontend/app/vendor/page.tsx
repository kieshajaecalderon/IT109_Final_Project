
"use client";

import Link from "next/link";

const stats = [
  { label: "Total Orders", value: "24", change: "All-time orders" },
  { label: "Pending Orders", value: "5", change: "Need your attention" },
  { label: "Menu Items", value: "15", change: "Available food items" },
  { label: "Today's Sales", value: "₱2,450", change: "Sample sales amount" },
];

const recentOrders = [
  {
    id: "CH-2026-015",
    customer: "Juan Dela Cruz",
    items: "Chicken Ala King with Rice",
    total: 85,
    status: "Preparing",
  },
  {
    id: "CH-2026-014",
    customer: "Maria Santos",
    items: "Pork Adobo with Rice, Juice",
    total: 105,
    status: "Paid",
  },
  {
    id: "CH-2026-013",
    customer: "Pedro Reyes",
    items: "Fried Chicken with Rice",
    total: 90,
    status: "Ready for Pickup",
  },
];

function getStatusColor(status: string) {
  switch (status) {
    case "Paid":
      return "bg-blue-100 text-blue-700";
    case "Preparing":
      return "bg-yellow-100 text-yellow-700";
    case "Ready for Pickup":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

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
            Canteen in EDUC
          </h2>
          <p className="mt-2 text-sm text-white/80">
            Welcome to your vendor management workspace.
          </p>
        </section>

        {/* Statistics */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6"
            >
              <p className="text-sm text-[#77796D]">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-[#52643D]">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-[#929487]">{stat.change}</p>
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

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-[#EAEADE] text-xs uppercase tracking-wider text-[#929487]">
                  <th className="px-4 py-4">Order ID</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Items</th>
                  <th className="px-4 py-4">Total</th>
                  <th className="px-4 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#F0F0E8] text-sm last:border-0"
                  >
                    <td className="px-4 py-5 font-semibold">{order.id}</td>
                    <td className="px-4 py-5">{order.customer}</td>
                    <td className="px-4 py-5">{order.items}</td>
                    <td className="px-4 py-5 font-semibold">
                      ₱{order.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-5">
                      <span
                        className={`rounded-full px-3 py-2 text-xs font-bold ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
