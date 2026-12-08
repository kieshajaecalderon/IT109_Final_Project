
"use client";

import { useMemo, useState } from "react";

const statusOptions = [
  "Paid",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
] as const;

type OrderStatus = (typeof statusOptions)[number];

type AdminOrder = {
  id: string;
  customer: string;
  canteen: string;
  date: string;
  total: number;
  items: number;
  status: OrderStatus;
};

export default function AdminOrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Real order records will be loaded after backend API integration.
  // No fictional orders are displayed as actual customer transactions.
  const orders: AdminOrder[] = [];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchTerm = search.trim().toLowerCase();

      const matchesSearch =
        searchTerm === "" ||
        order.id.toLowerCase().includes(searchTerm) ||
        order.customer.toLowerCase().includes(searchTerm) ||
        order.canteen.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const countByStatus = (status: OrderStatus) => {
    return orders.filter((order) => order.status === status).length;
  };

  const totalRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((total, order) => total + order.total, 0);

  const inProgressCount = orders.filter((order) =>
    ["Paid", "Preparing", "Ready for Pickup", "Out for Delivery"].includes(
      order.status
    )
  ).length;

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#718653]">
            Administration
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold text-[#30382B]">
            Order Management
          </h1>

          <p className="mt-2 text-sm text-[#858876]">
            Monitor customer orders and fulfillment across all registered
            canteens.
          </p>
        </div>

        {/* Integration Notice */}
        <div className="mt-6 rounded-2xl border border-[#EAE8DC] bg-white p-5">
          <p className="font-semibold text-[#52643D]">
            Backend integration pending
          </p>

          <p className="mt-2 text-sm leading-6 text-[#858876]">
            Order records and status updates will appear here once the
            order management API is connected. No sample orders are being
            displayed as actual customer transactions.
          </p>
        </div>

        {/* Order Statistics */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">Total Orders</p>
            <p className="mt-3 font-heading text-4xl font-semibold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE8DC] bg-white p-5">
            <p className="text-sm text-[#858876]">In Progress</p>
            <p className="mt-3 font-heading text-4xl font-semibold text-[#A56845]">
              {inProgressCount}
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
                        <span className="inline-block whitespace-nowrap rounded-full bg-[#F8F7F0] px-3 py-1.5 text-xs font-bold">
                          {order.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="text-xs text-[#858876]">
                          API integration pending
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <h3 className="font-heading text-2xl font-semibold">
                        {search.trim() || statusFilter !== "All"
                          ? "No Orders Found"
                          : "No Order Records Yet"}
                      </h3>

                      <p className="mt-2 text-sm text-[#858876]">
                        {search.trim() || statusFilter !== "All"
                          ? "No orders match your current search or status filter."
                          : "Customer orders will appear here after the order management API is connected."}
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

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-[#A2A393]">
          CanteenHub Admin Portal · Frontend Demonstration
        </p>
      </div>
    </main>
  );
}
