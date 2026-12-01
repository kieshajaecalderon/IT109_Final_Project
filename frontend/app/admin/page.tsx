
"use client";

import Link from "next/link";

const stats = [
  {
    label: "Total Users",
    value: "1,248",
    description: "Registered platform users",
    icon: "👥",
  },
  {
    label: "Registered Canteens",
    value: "12",
    description: "Canteens on the platform",
    icon: "🏪",
  },
  {
    label: "Total Orders",
    value: "856",
    description: "Orders recorded",
    icon: "📦",
  },
  {
    label: "Active Runners",
    value: "35",
    description: "Available delivery runners",
    icon: "🛵",
  },
];

const managementLinks = [
  {
    title: "User Management",
    description:
      "View registered customers, canteen vendors, and student delivery runners.",
    href: "/admin/users",
    icon: "👥",
  },
  {
    title: "Canteen Management",
    description:
      "Review registered canteens and manage their platform access.",
    href: "/admin/canteens",
    icon: "🏪",
  },
  {
    title: "Order Monitoring",
    description:
      "Monitor orders and check their fulfillment status across canteens.",
    href: "/admin/orders",
    icon: "📋",
  },
];

const recentOrders = [
  {
    id: "CH-2026-025",
    customer: "Juan Dela Cruz",
    canteen: "Canteen in EDUC",
    total: 105,
    status: "Preparing",
  },
  {
    id: "CH-2026-024",
    customer: "Maria Santos",
    canteen: "Boffo",
    total: 110,
    status: "Out for Delivery",
  },
  {
    id: "CH-2026-023",
    customer: "Pedro Reyes",
    canteen: "Canteen in BBC",
    total: 90,
    status: "Delivered",
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
              CanteenHub Administration
            </p>
            <h1 className="font-serif text-4xl font-bold sm:text-5xl">
              Admin Dashboard
            </h1>
            <p className="mt-3 text-sm text-[#777B68]">
              Manage users, canteens, and platform activities in one place.
            </p>
          </div>

          <div className="w-fit rounded-2xl border border-[#DCE5D1] bg-white px-5 py-3">
            <p className="text-xs text-[#777B68]">Account Role</p>
            <p className="mt-1 font-bold text-[#52643D]">
              Administrator
            </p>
          </div>
        </div>

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-bold">
              Platform Overview
            </h2>
            <p className="mt-1 text-sm text-[#777B68]">
              A quick look at the platform's activity.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-3xl">{stat.icon}</span>
                  <span className="rounded-full bg-[#EEF3E8] px-3 py-1 text-xs font-semibold text-[#52643D]">
                    Overview
                  </span>
                </div>
                <p className="text-sm text-[#777B68]">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold">{stat.value}</p>
                <p className="mt-2 text-xs text-[#929582]">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Management Sections */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-bold">
              Management Center
            </h2>
            <p className="mt-1 text-sm text-[#777B68]">
              Choose an area to manage.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {managementLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#9AB17A] hover:shadow-md"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF3E8] text-3xl">
                  {item.icon}
                </div>

                <h3 className="text-lg font-bold transition group-hover:text-[#718653]">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#777B68]">
                  {item.description}
                </p>

                <p className="mt-5 text-sm font-bold text-[#52643D]">
                  Open Management →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Orders */}
        <section className="overflow-hidden rounded-3xl border border-[#E8E6D9] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#EEEDE5] p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl font-bold">
                Recent Platform Orders
              </h2>
              <p className="mt-1 text-sm text-[#777B68]">
                A preview of recent transactions.
              </p>
            </div>

            <Link
              href="/admin/orders"
              className="text-sm font-bold text-[#52643D] hover:text-[#718653]"
            >
              View All Orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-xs uppercase tracking-wider text-[#777B68]">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Canteen</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEEDE5]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FCFBF7]">
                    <td className="whitespace-nowrap px-6 py-4 font-semibold">
                      {order.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {order.customer}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {order.canteen}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold">
                      ₱{order.total}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="rounded-full bg-[#EEF3E8] px-3 py-1.5 text-xs font-semibold text-[#52643D]">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#929582]">
          CanteenHub Admin Portal · Frontend Demonstration
        </p>
      </div>
    </main>
  );
}
