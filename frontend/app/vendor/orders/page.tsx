
"use client";

import { useState } from "react";
import Link from "next/link";

type OrderStatus =
  | "Paid"
  | "Preparing"
  | "Ready for Pickup"
  | "Out for Delivery"
  | "Delivered";

type Order = {
  id: string;
  customer: string;
  phone: string;
  items: string[];
  total: number;
  payment: string;
  date: string;
  status: OrderStatus;
  canteenMessage: string;
  runnerMessage: string;
};

const initialOrders: Order[] = [
  {
    id: "CH-2026-015",
    customer: "Juan Dela Cruz",
    phone: "09123456789",
    items: ["Chicken Ala King with Rice x1", "Juice x1"],
    total: 105,
    payment: "COD",
    date: "November 29, 2026",
    status: "Paid",
    canteenMessage: "Please make the chicken less spicy.",
    runnerMessage: "Please call when you arrive.",
  },
  {
    id: "CH-2026-014",
    customer: "Maria Santos",
    phone: "09987654321",
    items: ["Pork Adobo with Rice x1", "Soft Drinks x1"],
    total: 110,
    payment: "GCash",
    date: "November 29, 2026",
    status: "Preparing",
    canteenMessage: "Extra rice if available.",
    runnerMessage: "Deliver to the main entrance.",
  },
  {
    id: "CH-2026-013",
    customer: "Pedro Reyes",
    phone: "09234567890",
    items: ["Fried Chicken with Rice x1"],
    total: 110,
    payment: "COD",
    date: "November 28, 2026",
    status: "Ready for Pickup",
    canteenMessage: "No special instructions.",
    runnerMessage: "Please handle the food carefully.",
  },
];

const vendorStatuses: OrderStatus[] = [
  "Paid",
  "Preparing",
  "Ready for Pickup",
];

function getStatusColor(status: OrderStatus) {
  switch (status) {
    case "Paid":
      return "bg-blue-100 text-blue-700";
    case "Preparing":
      return "bg-yellow-100 text-yellow-700";
    case "Ready for Pickup":
      return "bg-purple-100 text-purple-700";
    case "Out for Delivery":
      return "bg-orange-100 text-orange-700";
    case "Delivered":
      return "bg-green-100 text-green-700";
  }
}

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");

  function updateStatus(id: string, status: OrderStatus) {
    setOrders((current) =>
      current.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );

    setMessage(`Order ${id} updated to ${status}.`);
  }

  const filteredOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.status === filter);

  const pendingCount = orders.filter(
    (order) => order.status === "Paid"
  ).length;

  const preparingCount = orders.filter(
    (order) => order.status === "Preparing"
  ).length;

  const readyCount = orders.filter(
    (order) => order.status === "Ready for Pickup"
  ).length;

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522]">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/vendor"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] hover:underline"
        >
          ← Back to Vendor Dashboard
        </Link>

        {/* Header */}
        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Vendor Portal
          </p>
          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            Order Management
          </h1>
          <p className="mt-3 text-sm text-[#77796D]">
            Review incoming orders and manage food preparation.
          </p>
        </section>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "New Orders", value: pendingCount },
            { label: "Preparing", value: preparingCount },
            { label: "Ready for Pickup", value: readyCount },
          ].map((stat) => (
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

        {/* Filter */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2">
            {["All", ...vendorStatuses].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  filter === status
                    ? "bg-[#52643D] text-white"
                    : "border border-[#D8DCCB] bg-white text-[#52643D] hover:bg-[#F0F1E9]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </section>

        {message && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {/* Orders */}
        <section className="space-y-6">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E5D9] bg-white p-12 text-center">
              <h2 className="text-lg font-bold">No orders found</h2>
              <p className="mt-2 text-sm text-[#77796D]">
                There are no orders under this status.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const currentIndex = vendorStatuses.indexOf(order.status);
              const nextStatus = vendorStatuses[currentIndex + 1];

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#E5E5D9] bg-white p-6 md:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#929487]">
                        Order ID
                      </p>
                      <h2 className="mt-1 text-xl font-bold">{order.id}</h2>
                      <p className="mt-1 text-sm text-[#77796D]">
                        {order.date}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusColor(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="my-6 border-t border-[#EAEADE]" />

                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#929487]">
                        Customer Information
                      </p>
                      <p className="font-semibold">{order.customer}</p>
                      <p className="mt-1 text-sm text-[#77796D]">
                        {order.phone}
                      </p>
                    </div>

                    <div>
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#929487]">
                        Order Information
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold">Payment:</span>{" "}
                        {order.payment}
                      </p>
                      <p className="mt-2 text-sm">
                        <span className="font-semibold">Total:</span>{" "}
                        <span className="font-bold text-[#52643D]">
                          ₱{order.total.toFixed(2)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl bg-[#F8F7F0] p-5">
                    <p className="mb-3 text-sm font-bold">Ordered Items</p>
                    <ul className="space-y-2">
                      {order.items.map((item) => (
                        <li key={item} className="text-sm text-[#55584B]">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[#EAEADE] p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#929487]">
                        Message to Canteen
                      </p>
                      <p className="text-sm">{order.canteenMessage}</p>
                    </div>

                    <div className="rounded-xl border border-[#EAEADE] p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#929487]">
                        Message to Runner
                      </p>
                      <p className="text-sm">{order.runnerMessage}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#929487]">
                        Order Status
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#52643D]">
                        {order.status}
                      </p>
                    </div>

                    {nextStatus ? (
                      <button
                        onClick={() => updateStatus(order.id, nextStatus)}
                        className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
                      >
                        Mark as {nextStatus} →
                      </button>
                    ) : (
                      <p className="text-sm font-semibold text-[#718653]">
                        Waiting for delivery runner
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
