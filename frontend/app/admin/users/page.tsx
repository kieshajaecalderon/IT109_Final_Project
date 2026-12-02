
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type UserRole = "Customer" | "Vendor" | "Runner" | "Admin";

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: "Active" | "Inactive";
  joined: string;
};

const initialUsers: User[] = [
  { id: 1, name: "Juan Dela Cruz", email: "juan@example.com", role: "Customer", status: "Active", joined: "Nov 20, 2026" },
  { id: 2, name: "Maria Santos", email: "maria@example.com", role: "Customer", status: "Active", joined: "Nov 21, 2026" },
  { id: 3, name: "Pedro Reyes", email: "pedro@example.com", role: "Runner", status: "Active", joined: "Nov 22, 2026" },
  { id: 4, name: "Ana Garcia", email: "ana@example.com", role: "Vendor", status: "Active", joined: "Nov 22, 2026" },
  { id: 5, name: "Carlo Mendoza", email: "carlo@example.com", role: "Runner", status: "Inactive", joined: "Nov 23, 2026" },
  { id: 6, name: "Sofia Lim", email: "sofia@example.com", role: "Customer", status: "Active", joined: "Nov 24, 2026" },
  { id: 7, name: "Admin User", email: "admin@canteenhub.com", role: "Admin", status: "Active", joined: "Nov 18, 2026" },
  { id: 8, name: "Miguel Torres", email: "miguel@example.com", role: "Vendor", status: "Active", joined: "Nov 25, 2026" },
];

const roles = ["All", "Customer", "Vendor", "Runner", "Admin"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const toggleStatus = (userId: number) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === userId
          ? {
              ...user,
              status: user.status === "Active" ? "Inactive" : "Active",
            }
          : user
      )
    );
  };

  const roleCounts = {
    Customer: users.filter((user) => user.role === "Customer").length,
    Vendor: users.filter((user) => user.role === "Vendor").length,
    Runner: users.filter((user) => user.role === "Runner").length,
    Admin: users.filter((user) => user.role === "Admin").length,
  };

  const activeCount = users.filter((user) => user.status === "Active").length;
  const inactiveCount = users.filter((user) => user.status === "Inactive").length;

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="mb-5 inline-flex text-sm font-semibold text-[#718653] hover:text-[#52643D]"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
            Admin Portal
          </p>
          <h1 className="font-serif text-4xl font-bold sm:text-5xl">
            User Management
          </h1>
          <p className="mt-3 text-sm text-[#777B68]">
            View registered platform users and manage their account status.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Users", value: users.length },
            { label: "Customers", value: roleCounts.Customer },
            { label: "Vendors", value: roleCounts.Vendor },
            { label: "Runners", value: roleCounts.Runner },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8E6D9] bg-white p-5"
            >
              <p className="text-sm text-[#777B68]">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Status Overview */}
        <div className="mb-8 flex flex-wrap gap-3">
          <div className="rounded-xl border border-[#DCE5D1] bg-[#EEF3E8] px-4 py-3">
            <p className="text-xs text-[#52643D]">Active Accounts</p>
            <p className="text-xl font-bold text-[#52643D]">{activeCount}</p>
          </div>
          <div className="rounded-xl border border-[#E8E6D9] bg-white px-4 py-3">
            <p className="text-xs text-[#777B68]">Inactive Accounts</p>
            <p className="text-xl font-bold">{inactiveCount}</p>
          </div>
        </div>

        {/* Search and Filters */}
        <section className="mb-6 rounded-3xl border border-[#E8E6D9] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Search Users
              </label>
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-[#DCDDCB] bg-[#FDFCFA] px-4 py-3 text-sm outline-none focus:border-[#718653]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Filter by Role
              </label>
              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="w-full rounded-xl border border-[#DCDDCB] bg-[#FDFCFA] px-4 py-3 text-sm outline-none focus:border-[#718653]"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-xl border border-[#DCDDCB] bg-[#FDFCFA] px-4 py-3 text-sm outline-none focus:border-[#718653]"
              >
                {["All", "Active", "Inactive"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* User Table */}
        <section className="overflow-hidden rounded-3xl border border-[#E8E6D9] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EEEDE5] p-6">
            <div>
              <h2 className="font-serif text-2xl font-bold">
                Registered Users
              </h2>
              <p className="mt-1 text-sm text-[#777B68]">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-xs uppercase tracking-wider text-[#777B68]">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEEDE5]">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-[#FCFBF7]">
                    <td className="px-6 py-4">
                      <p className="font-semibold">{user.name}</p>
                      <p className="mt-1 text-xs text-[#929582]">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-[#EEF3E8] px-3 py-1.5 text-xs font-semibold text-[#52643D]">
                        {user.role}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-[#777B68]">
                      {user.joined}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          user.status === "Active"
                            ? "bg-[#EAF0E2] text-[#52643D]"
                            : "bg-[#F3E8E2] text-[#9B5544]"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleStatus(user.id)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                          user.status === "Active"
                            ? "border border-[#E5C9C0] text-[#9B5544] hover:bg-[#F8EDE9]"
                            : "bg-[#52643D] text-white hover:bg-[#718653]"
                        }`}
                      >
                        {user.status === "Active" ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm text-[#777B68]"
                    >
                      No users found. Try changing your search or filters.
                    </td>
                  </tr>
                )}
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
