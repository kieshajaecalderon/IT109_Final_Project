
"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import RoleGuard from "@/components/auth/RoleGuard";

export default function CustomerDashboard() {
  const { itemCount } = useCart();

  const stats = [
    { label: "Total Orders", value: "—" },
    { label: "Active Orders", value: "—" },
    { label: "Completed Orders", value: "—" },
  ];

  const headingFont = {
    fontFamily: "var(--font-cormorant)",
  };

  return (
    <RoleGuard allowedRole="customer">
      <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl">
          {/* Welcome Section */}
          <section className="mb-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
              Customer Dashboard
            </p>

            <h1
              style={headingFont}
              className="text-4xl font-bold md:text-5xl"
            >
              Welcome Back!
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#77796D] md:text-base">
              Discover meals, manage your orders, and enjoy convenient campus
              dining.
            </p>
          </section>

          {/* Quick Actions */}
          <section className="mb-10 grid gap-4 sm:grid-cols-2">
            <Link
              href="/canteens"
              className="rounded-2xl bg-[#52643D] p-6 text-white transition hover:bg-[#718653]"
            >
              <h2 className="text-xl font-bold">Explore Canteens</h2>

              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Browse campus canteens and discover available meals.
              </p>

              <span className="mt-5 inline-block text-sm font-bold">
                Browse Now →
              </span>
            </Link>

            <Link
              href="/cart"
              className="rounded-2xl border border-[#D8DCCB] bg-white p-6 transition hover:border-[#9AB17A] hover:shadow-sm"
            >
              <h2 className="text-xl font-bold">My Cart</h2>

              <p className="mt-2 text-sm leading-relaxed text-[#77796D]">
                Review the meals you selected before checkout.
              </p>

              <span className="mt-5 inline-block text-sm font-bold text-[#52643D]">
                View Cart ({itemCount}) →
              </span>
            </Link>
          </section>

          {/* Order Statistics */}
          <section className="mb-10">
            <h2
              style={headingFont}
              className="mb-5 text-3xl font-bold"
            >
              Order Overview
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E5E5D9] bg-white p-6 shadow-sm"
                >
                  <p className="text-sm text-[#77796D]">{stat.label}</p>

                  <p className="mt-3 text-3xl font-bold text-[#52643D]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Orders */}
          <section className="rounded-2xl border border-[#E5E5D9] bg-white p-5 shadow-sm sm:p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  style={headingFont}
                  className="text-3xl font-bold"
                >
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-[#77796D]">
                  Keep track of your latest food orders.
                </p>
              </div>

              <Link
                href="/orders"
                className="text-sm font-bold text-[#52643D] hover:underline"
              >
                View All Orders →
              </Link>
            </div>

            <div className="py-12 text-center">
              <p className="text-lg font-semibold">
                No order records available
              </p>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
                Your recent orders will appear here once the customer order
                management API is connected.
              </p>

              <Link
                href="/canteens"
                className="mt-5 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
              >
                Explore Canteens
              </Link>
            </div>
          </section>
        </div>
      </main>
    </RoleGuard>
  );
}
