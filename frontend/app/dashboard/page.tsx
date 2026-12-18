
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api/client";

type Order = {
  id: number;
  order_number: string;
  status: string;
  total_centavos: number;
  created_at: string;
  canteen?: { name?: string } | null;
  payment?: { status?: string } | null;
};

type OrdersResponse = {
  data: {
    data: Order[];
  };
};

const activeStatuses = [
  "pending_payment",
  "paid",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
];

function formatCurrency(centavos: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format((centavos || 0) / 100);
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function CustomerDashboard() {
  const { itemCount } = useCart();
  const { token, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    let cancelled = false;

    async function loadOrders() {
      setOrdersLoading(true);
      setOrdersError("");

      try {
        const response = await apiRequest<OrdersResponse>("/orders", {
          token,
          cache: "no-store",
        });

        if (!cancelled) {
          setOrders(response.data?.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setOrdersError(
            err instanceof Error ? err.message : "Unable to load orders."
          );
        }
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [token, authLoading]);

  const activeCount = orders.filter((order) =>
    activeStatuses.includes(order.status.toLowerCase())
  ).length;

  const completedCount = orders.filter(
    (order) => order.status.toLowerCase() === "delivered"
  ).length;

  const stats = [
    { label: "Total Orders", value: orders.length },
    { label: "Active Orders", value: activeCount },
    { label: "Completed Orders", value: completedCount },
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
                Browse Now &rarr;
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
                View Cart ({itemCount}) &rarr;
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
                    {ordersLoading ? "..." : stat.value}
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
                View All Orders &rarr;
              </Link>
            </div>

            {ordersLoading ? (
              <div className="py-12 text-center text-sm text-[#77796D]">
                Loading your recent orders...
              </div>
            ) : ordersError ? (
              <div className="py-12 text-center">
                <p className="font-semibold text-red-700">
                  Unable to load recent orders
                </p>
                <p className="mt-2 text-sm text-[#77796D]">
                  {ordersError}
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-lg font-semibold">
                  No order records available
                </p>

                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
                  Your recent orders will appear here after you place an order.
                </p>

                <Link
                  href="/canteens"
                  className="mt-5 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
                >
                  Explore Canteens
                </Link>
              </div>
            ) : (
              <div className="mt-6 divide-y divide-[#E5E5D9]">
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <div>
                      <p className="font-bold">{order.order_number}</p>

                      <p className="mt-1 text-sm text-[#77796D]">
                        {order.canteen?.name || "Canteen"}
                      </p>

                      <p className="mt-1 text-xs text-[#77796D]">
                        Payment:{" "}
                        {formatStatus(order.payment?.status || "unavailable")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-[#52643D]">
                        {formatCurrency(order.total_centavos)}
                      </p>

                      <span className="mt-1 inline-block rounded-full bg-[#F0F1E8] px-3 py-1 text-xs font-semibold text-[#52643D]">
                        {formatStatus(order.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </RoleGuard>
  );
}
