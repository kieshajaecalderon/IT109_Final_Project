
"use client";

import { useMemo, useState } from "react";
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
  canteen: string;
  date: string;
  items: number;
  total: number;
  status: OrderStatus;
};

const initialOrders: Order[] = [
  {
    id: "CH-2026-025",
    customer: "Maria Santos",
    canteen: "Canteen in EDUC",
    date: "Dec 1, 2026",
    items: 2,
    total: 175,
    status: "Preparing",
  },
  {
    id: "CH-2026-024",
    customer: "John Reyes",
    canteen: "Canteen in CAA",
    date: "Dec 1, 2026",
    items: 3,
    total: 210,
    status: "Ready for Pickup",
  },
  {
    id: "CH-2026-023",
    customer: "Angela Cruz",
    canteen: "Boffo",
    date: "Nov 30, 2026",
    items: 2,
    total: 130,
    status: "Out for Delivery",
  },
  {
    id: "CH-2026-022",
    customer: "Mark Dela Cruz",
    canteen: "BBC",
    date: "Nov 30, 2026",
    items: 1,
    total: 85,
    status: "Delivered",
  },
  {
    id: "CH-2026-021",
    customer: "Sofia Garcia",
    canteen: "Canteen in Batok Hall",
    date: "Nov 29, 2026",
    items: 2,
    total: 150,
    status: "Paid",
  },
  {
    id: "CH-2026-020",
    customer: "Daniel Flores",
    canteen: "Canteen in Hiraya",
    date: "Nov 29, 2026",
    items: 3,
    total: 195,
    status: "Delivered",
  },
];

const statusOptions: OrderStatus[] = [
  "Paid",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
];

function getStatusStyle(status: OrderStatus) {
  switch (status) {
    case "Paid":
      return "bg-[#F1F0E5] text-[#718653]";
    case "Preparing":
      return "bg-[#FBE8CE] text-[#A56845]";
    case "Ready for Pickup":
      return "bg-[#E4DFB5] text-[#716A35]";
    case "Out for Delivery":
      return "bg-[#E5EDE0] text-[#52643D]";
    case "Delivered":
      return "bg-[#DDEBDD] text-[#3F7046]";
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchValue) ||
        order.customer.toLowerCase().includes(searchValue) ||
        order.canteen.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const countByStatus = (status: OrderStatus) =>
    orders.filter((order) => order.status === status).length;

  const totalRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((sum, order) => sum + order.total, 0);

  const advanceStatus = (orderId: string) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== orderId) return order;

        const currentIndex = statusOptions.indexOf(order.status);
        const nextStatus = statusOptions[currentIndex + 1];

        return nextStatus
          ? { ...order, status: nextStatus }
          : order;
      })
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

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
            Admin Portal
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            Order Monitoring
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#858876]">
            Monitor customer orders, track fulfillment progress, and review
            order activity across campus canteens.
          </p>
        </div>

        {/* Summary Cards */}
        <section className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Total Orders</p>
            <p className="mt-3 font-heading text-4xl font-semibold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">In Progress</p>
            <p className="mt-3 font-heading text-4xl font-semibold text-[#A56845]">
              {orders.filter((order) =>
                ["Paid", "Preparing", "Ready for Pickup", "Out for Delivery"].includes(
                  order.status
                )
              ).length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Delivered Orders</p>
            <p className="mt-3 font-heading text-4xl font-semibold text-[#52643D]">
              {countByStatus("Delivered")}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Delivered Order Value</p>
            <p className="mt-3 font-heading text-4xl font-semibold">
              ₱{totalRevenue.toLocaleString("en-PH")}
            </p>
          </div>
        </section>

        {/* Order Status Overview */}
        <section className="mt-8 rounded-2xl border border-[#EAE8DC] bg-white p-5 sm:p-6">
          <h2 className="font-heading text-2xl font-semibold">
            Fulfillment Overview
          </h2>

          <p className="mt-1 text-sm text-[#858876]">
            Current order counts by fulfillment status.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {statusOptions.map((status) => (
              <div
                key={status}
                className="rounded-xl bg-[#F8F7F0] p-4"
              >
                <p className="text-xs font-medium text-[#858876]">
                  {status}
                </p>
                <p className="mt-2 font-heading text-3xl font-semibold">
                  {countByStatus(status)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Orders Table */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#EAE8DC] bg-white">
          <div className="border-b border-[#EAE8DC] p-5 sm:p-6">
            <h2 className="font-heading text-2xl font-semibold">
              Customer Orders
            </h2>

            <p className="mt-1 text-sm text-[#858876]">
              Search and monitor orders from all registered canteens.
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order ID, customer, or canteen..."
                className="w-full rounded-xl border border-[#E5E3D8] bg-[#F8F7F0] px-4 py-3 text-sm outline-none transition placeholder:text-[#A2A393] focus:border-[#9AB17A]"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-xl border border-[#E5E3D8] bg-[#F8F7F0] px-4 py-3 text-sm outline-none focus:border-[#9AB17A]"
              >
                <option value="All">All Order Statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#FCFBF7]">
                <tr className="text-xs font-bold uppercase tracking-wider text-[#858876]">
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Canteen</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEECE2]">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="text-sm transition hover:bg-[#FCFBF7]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-bold text-[#52643D]">
                          {order.id}
                        </p>
                        <p className="mt-1 text-xs text-[#858876]">
                          {order.items} items
                        </p>
                      </td>

                      <td className="px-6 py-5 font-medium">
                        {order.customer}
                      </td>

                      <td className="px-6 py-5 text-[#718653]">
                        {order.canteen}
                      </td>

                      <td className="px-6 py-5 text-[#858876]">
                        {order.date}
                      </td>

                      <td className="px-6 py-5 font-semibold">
                        ₱{order.total.toLocaleString("en-PH")}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {order.status !== "Delivered" ? (
                          <button
                            type="button"
                            onClick={() => advanceStatus(order.id)}
                            className="whitespace-nowrap rounded-full bg-[#52643D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#40502F]"
                          >
                            Advance Status
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-[#718653]">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center"
                    >
                      <h3 className="font-heading text-2xl font-semibold">
                        No Orders Found
                      </h3>
                      <p className="mt-2 text-sm text-[#858876]">
                        Try changing your search or status filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#EAE8DC] bg-[#FCFBF7] px-5 py-4 text-xs text-[#858876]">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-[#A2A393]">
          CanteenHub Admin Portal · Frontend Demonstration
        </p>
      </div>
    </main>
  );
}
