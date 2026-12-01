
"use client";

import { useState } from "react";
import Link from "next/link";

type Delivery = {
  id: string;
  orderId: string;
  customer: string;
  canteen: string;
  destination: string;
  items: string[];
  deliveryFee: number;
  status: "Out for Delivery" | "Delivered";
  instructions: string;
};

const initialDeliveries: Delivery[] = [
  {
    id: "DEL-001",
    orderId: "CH-2026-018",
    customer: "Juan Dela Cruz",
    canteen: "Canteen in EDUC",
    destination: "Student Dormitory",
    items: ["Chicken Ala King with Rice", "Juice"],
    deliveryFee: 25,
    status: "Out for Delivery",
    instructions: "Please handle the drinks carefully.",
  },
  {
    id: "DEL-002",
    orderId: "CH-2026-017",
    customer: "Maria Santos",
    canteen: "Boffo",
    destination: "University Library",
    items: ["Cheeseburger", "Soft Drinks"],
    deliveryFee: 30,
    status: "Delivered",
    instructions: "Please call upon arrival.",
  },
  {
    id: "DEL-003",
    orderId: "CH-2026-016",
    customer: "Pedro Reyes",
    canteen: "Canteen in KH - Left Side",
    destination: "College Building",
    items: ["Pork Adobo with Rice"],
    deliveryFee: 20,
    status: "Out for Delivery",
    instructions: "No special instructions.",
  },
];

export default function RunnerDeliveriesPage() {
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [filter, setFilter] = useState("All");

  const handleMarkDelivered = (deliveryId: string) => {
    setDeliveries((current) =>
      current.map((delivery) =>
        delivery.id === deliveryId
          ? { ...delivery, status: "Delivered" }
          : delivery
      )
    );
  };

  const activeCount = deliveries.filter(
    (delivery) => delivery.status === "Out for Delivery"
  ).length;

  const completedCount = deliveries.filter(
    (delivery) => delivery.status === "Delivered"
  ).length;

  const totalEarnings = deliveries
    .filter((delivery) => delivery.status === "Delivered")
    .reduce((total, delivery) => total + delivery.deliveryFee, 0);

  const filteredDeliveries = deliveries.filter((delivery) => {
    if (filter === "All") return true;
    return delivery.status === filter;
  });

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/runner"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Runner Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
                Runner Portal
              </p>
              <h1 className="font-serif text-4xl font-bold sm:text-5xl">
                My Deliveries
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777B68]">
                Track your assigned deliveries and update their status when
                orders reach their destinations.
              </p>
            </div>

            <Link
              href="/runner/jobs"
              className="w-fit rounded-full border border-[#9AB17A] px-5 py-3 text-sm font-semibold text-[#52643D] transition hover:bg-[#E4DFB5]"
            >
              Browse Available Jobs →
            </Link>
          </div>
        </div>

        {/* Delivery Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5">
            <p className="text-sm text-[#777B68]">Active Deliveries</p>
            <p className="mt-2 text-3xl font-bold">{activeCount}</p>
          </div>

          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5">
            <p className="text-sm text-[#777B68]">Completed Deliveries</p>
            <p className="mt-2 text-3xl font-bold">{completedCount}</p>
          </div>

          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5">
            <p className="text-sm text-[#777B68]">Completed Delivery Fees</p>
            <p className="mt-2 text-3xl font-bold text-[#52643D]">
              ₱{totalEarnings.toLocaleString("en-PH")}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {["All", "Out for Delivery", "Delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                filter === status
                  ? "bg-[#52643D] text-white"
                  : "border border-[#DCDDCB] bg-white text-[#626653] hover:bg-[#EAEEDF]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Delivery List */}
        {filteredDeliveries.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E6D9] bg-white px-6 py-16 text-center">
            <div className="mb-4 text-5xl">📦</div>
            <h2 className="font-serif text-2xl font-bold">
              No Deliveries Found
            </h2>
            <p className="mt-2 text-sm text-[#777B68]">
              There are no deliveries under this status yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {filteredDeliveries.map((delivery) => (
              <article
                key={delivery.id}
                className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#718653]">
                      {delivery.id}
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      {delivery.orderId}
                    </h2>
                    <p className="mt-1 text-sm text-[#777B68]">
                      {delivery.canteen}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      delivery.status === "Delivered"
                        ? "bg-[#EAF0E2] text-[#52643D]"
                        : "bg-[#FFF0D9] text-[#9A6727]"
                    }`}
                  >
                    {delivery.status}
                  </span>
                </div>

                <div className="space-y-4 border-y border-[#EEEDE5] py-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Customer
                    </p>
                    <p className="mt-1 font-semibold">{delivery.customer}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Destination
                    </p>
                    <p className="mt-1 text-sm">{delivery.destination}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Order Items
                    </p>
                    <ul className="mt-2 space-y-1">
                      {delivery.items.map((item) => (
                        <li key={item} className="text-sm text-[#626653]">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Instructions
                    </p>
                    <p className="mt-1 text-sm text-[#626653]">
                      {delivery.instructions}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#777B68]">Delivery Fee</p>
                    <p className="text-2xl font-bold text-[#52643D]">
                      ₱{delivery.deliveryFee}
                    </p>
                  </div>

                  {delivery.status === "Out for Delivery" ? (
                    <button
                      onClick={() => handleMarkDelivered(delivery.id)}
                      className="rounded-full bg-[#52643D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#718653]"
                    >
                      Mark as Delivered
                    </button>
                  ) : (
                    <span className="text-sm font-semibold text-[#52643D]">
                      ✓ Delivery Completed
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
