
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api/client";

type Filter = "All" | "Active" | "Completed";

type OrderItem = {
  id: number;
  item_name: string;
  quantity: number;
  unit_price_centavos: number;
  subtotal_centavos: number;
};

type Order = {
  id: number;
  order_number: string;
  status: string;
  subtotal_centavos: number;
  delivery_fee_centavos: number;
  total_centavos: number;
  created_at: string;
  canteen?: { name?: string } | null;
  items?: OrderItem[];
  payment?: { status?: string; payment_method?: string } | null;
};

type OrdersResponse = {
  data: {
    data: Order[];
  };
};

const filters: Filter[] = ["All", "Active", "Completed"];

const activeStatuses = [
  "pending_payment",
  "paid",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
];

function formatStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatCurrency(centavos: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format((centavos || 0) / 100);
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function OrderHistoryPage() {
  const { token, isLoading: authLoading } = useAuth();
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setOrders([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadOrders() {
      setLoading(true);
      setError("");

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
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your orders. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [token, authLoading]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = order.status.toLowerCase();

      if (activeFilter === "Active") {
        return activeStatuses.includes(status);
      }

      if (activeFilter === "Completed") {
        return status === "delivered";
      }

      return true;
    });
  }, [orders, activeFilter]);

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 text-[#303522] sm:px-5 md:px-6 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] transition hover:text-[#52643D] hover:underline"
        >
          &larr; Back to Dashboard
        </Link>

        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Customer Account
          </p>
          <h1 className="text-4xl font-bold">My Orders</h1>
          <p className="mt-2 text-sm text-[#77796D]">
            View your order history and track your food orders.
          </p>
        </section>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                activeFilter === filter
                  ? "bg-[#52643D] text-white"
                  : "border border-[#D8DCCB] bg-white text-[#52643D] hover:bg-[#F0F1E8]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E5E5D9] bg-white px-6 py-16 text-center">
            <p className="font-semibold">Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
            <p className="font-semibold text-red-700">Unable to load orders</p>
            <p className="mt-2 text-sm text-[#77796D]">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white hover:bg-[#718653]"
            >
              Try Again
            </button>
          </div>
        ) : !token ? (
          <div className="rounded-2xl border border-[#E5E5D9] bg-white px-6 py-12 text-center">
            <h2 className="text-xl font-bold">Please log in</h2>
            <p className="mt-2 text-sm text-[#77796D]">
              Log in to view your order history.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white hover:bg-[#718653]"
            >
              Log In
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <section className="rounded-2xl border border-[#E5E5D9] bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-[#303522]">
              {orders.length === 0
                ? "No order records available"
                : `No ${activeFilter.toLowerCase()} orders`}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
              {orders.length === 0
                ? "Your orders will appear here after you place an order."
                : "There are currently no orders in this category."}
            </p>
            <Link
              href="/canteens"
              className="mt-6 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
            >
              Browse Canteens
            </Link>
          </section>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-[#E5E5D9] bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5D9] pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#77796D]">
                      Order Number
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      {order.order_number}
                    </h2>
                    <p className="mt-1 text-sm text-[#77796D]">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#F0F1E8] px-4 py-2 text-xs font-bold text-[#52643D]">
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="py-4">
                  <p className="font-bold">
                    {order.canteen?.name || "Canteen"}
                  </p>

                  <div className="mt-3 space-y-2">
                    {(order.items ?? []).map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between gap-4 text-sm"
                      >
                        <span className="text-[#77796D]">
                          {item.item_name} x {item.quantity}
                        </span>
                        <span className="font-semibold">
                          {formatCurrency(item.subtotal_centavos)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5D9] pt-4">
                  <div>
                    <p className="text-xs text-[#77796D]">Payment</p>
                    <p className="text-sm font-semibold">
                      {formatStatus(order.payment?.status || "unavailable")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#77796D]">Order Total</p>
                    <p className="text-xl font-bold text-[#52643D]">
                      {formatCurrency(order.total_centavos)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/canteens"
            className="inline-block rounded-full border border-[#D8DCCB] bg-white px-7 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#F0F1E8]"
          >
            Order More Food
          </Link>
        </div>
      </div>
    </main>
  );
}
