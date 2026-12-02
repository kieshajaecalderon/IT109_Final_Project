
"use client";

import Link from "next/link";

const sampleOrders = [
  {
    id: "CH-2026-001",
    date: "November 29, 2026",
    canteen: "Canteen in EDUC",
    items: "Chicken Ala King with Rice, Juice",
    total: 105,
    status: "Preparing",
  },
  {
    id: "CH-2026-002",
    date: "November 28, 2026",
    canteen: "Boffo",
    items: "Cheeseburger, Soft Drinks",
    total: 75,
    status: "Delivered",
  },
];

const statusSteps = [
  "Paid",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
];

function getStatusColor(status: string) {
  if (status === "Delivered") return "bg-green-100 text-green-700";
  if (status === "Preparing") return "bg-yellow-100 text-yellow-700";
  if (status === "Paid") return "bg-blue-100 text-blue-700";
  if (status === "Ready for Pickup") return "bg-purple-100 text-purple-700";
  if (status === "Out for Delivery") return "bg-orange-100 text-orange-700";
  return "bg-gray-100 text-gray-700";
}

export default function OrderHistoryPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Customer Account
          </p>
          <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
            My Orders
          </h1>
          <p className="mt-3 text-sm text-[#77796D] md:text-base">
            View your order history and keep track of your food deliveries.
          </p>
        </section>

        <div className="mb-8 flex flex-wrap gap-3">
          <div className="rounded-full bg-[#52643D] px-5 py-2 text-sm font-semibold text-white">
            All Orders (2)
          </div>
          <div className="rounded-full border border-[#D8DCCB] bg-white px-5 py-2 text-sm font-semibold">
            Active (1)
          </div>
          <div className="rounded-full border border-[#D8DCCB] bg-white px-5 py-2 text-sm font-semibold">
            Completed (1)
          </div>
        </div>

        <section className="space-y-6">
          {sampleOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#E5E5D9] bg-white p-6 shadow-sm md:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A8C80]">
                    Order ID
                  </p>
                  <h2 className="mt-1 text-lg font-bold">{order.id}</h2>
                  <p className="mt-1 text-sm text-[#77796D]">{order.date}</p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusColor(order.status)}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="my-6 border-t border-[#EAEADE]" />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A8C80]">
                    Canteen
                  </p>
                  <p className="mt-2 font-semibold">{order.canteen}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A8C80]">
                    Items
                  </p>
                  <p className="mt-2 text-sm">{order.items}</p>
                </div>
              </div>

              <div className="my-6 border-t border-[#EAEADE]" />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A8C80]">
                    Total Amount
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#52643D]">
                    ₱{order.total.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <p className="mb-4 text-sm font-bold">Order Progress</p>

                <div className="space-y-3">
                  {statusSteps.map((step, index) => {
                    const currentIndex = statusSteps.indexOf(order.status);
                    const completed = index <= currentIndex;

                    return (
                      <div key={step} className="flex items-center gap-3">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            completed
                              ? "bg-[#52643D] text-white"
                              : "bg-[#EAEADE] text-[#8A8C80]"
                          }`}
                        >
                          {completed ? "✓" : index + 1}
                        </div>

                        <p
                          className={`text-sm ${
                            completed
                              ? "font-semibold text-[#52643D]"
                              : "text-[#999B90]"
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </section>

        <div className="mt-10 text-center">
          <Link
            href="/canteens"
            className="inline-block rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            Order More Food
          </Link>
        </div>
      </div>
    </main>
  );
}
