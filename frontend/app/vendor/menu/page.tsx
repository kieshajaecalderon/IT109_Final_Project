
"use client";

import { useState } from "react";
import Link from "next/link";

type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  available: boolean;
};

const initialItems: MenuItem[] = [
  { id: 1, name: "Chicken Ala King with Rice", description: "Creamy chicken served with steamed rice.", price: 85, category: "Rice Meals", available: true },
  { id: 2, name: "Pork Adobo with Rice", description: "Filipino-style pork adobo with rice.", price: 85, category: "Rice Meals", available: true },
  { id: 3, name: "Fried Chicken with Rice", description: "Crispy fried chicken with rice.", price: 90, category: "Rice Meals", available: true },
  { id: 4, name: "Pork Chop with Rice", description: "Golden fried pork chop with rice.", price: 90, category: "Rice Meals", available: false },
  { id: 5, name: "Steamed Siomai", description: "Four pieces of delicious steamed siomai.", price: 35, category: "Snacks", available: true },
  { id: 6, name: "Cheeseburger", description: "Beef patty with cheese and fresh vegetables.", price: 50, category: "Snacks", available: true },
  { id: 7, name: "Bottled Water", description: "Refreshing bottled drinking water.", price: 15, category: "Drinks", available: true },
  { id: 8, name: "Soft Drinks", description: "Chilled carbonated soft drink.", price: 25, category: "Drinks", available: false },
];

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "Rice Meals",
};

export default function VendorMenuPage() {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(item: MenuItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: item.category,
    });
    setError("");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const price = Number(form.price);

    if (!form.name.trim() || !form.description.trim() || !form.price.trim()) {
      setError("Please complete all fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    if (editingId !== null) {
      setItems((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: form.name.trim(),
                description: form.description.trim(),
                price,
                category: form.category,
              }
            : item
        )
      );
    } else {
      setItems((current) => [
        ...current,
        {
          id: Date.now(),
          name: form.name.trim(),
          description: form.description.trim(),
          price,
          category: form.category,
          available: true,
        },
      ]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function toggleAvailability(id: number) {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  }

  function deleteItem(id: number) {
    const confirmed = window.confirm("Are you sure you want to delete this menu item?");
    if (!confirmed) return;

    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522]">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/vendor"
          className="mb-6 inline-block text-sm font-semibold text-[#718653] hover:underline"
        >
          ← Back to Vendor Dashboard
        </Link>

        <section className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
              Vendor Portal
            </p>
            <h1 className="font-[var(--font-cormorant)] text-4xl font-bold md:text-5xl">
              Menu Management
            </h1>
            <p className="mt-3 text-sm text-[#77796D]">
              Add, update, and manage the food items offered by your canteen.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            + Add Menu Item
          </button>
        </section>

        {/* Menu Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E5D9] bg-white p-5">
            <p className="text-sm text-[#77796D]">Total Items</p>
            <p className="mt-2 text-3xl font-bold text-[#52643D]">{items.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E5D9] bg-white p-5">
            <p className="text-sm text-[#77796D]">Available Items</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {items.filter((item) => item.available).length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E5D9] bg-white p-5">
            <p className="text-sm text-[#77796D]">Unavailable Items</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {items.filter((item) => !item.available).length}
            </p>
          </div>
        </section>

        {/* Add / Edit Form */}
        {showForm && (
          <section className="mb-8 rounded-2xl border border-[#D8DCCB] bg-white p-6 md:p-8">
            <h2 className="mb-6 font-[var(--font-cormorant)] text-3xl font-bold">
              {editingId !== null ? "Edit Menu Item" : "Add New Menu Item"}
            </h2>

            {error && (
              <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">Food Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter food name"
                  className="w-full rounded-xl border border-[#D8DCCB] px-4 py-3 text-sm outline-none focus:border-[#718653]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-[#D8DCCB] bg-white px-4 py-3 text-sm outline-none focus:border-[#718653]"
                >
                  <option>Rice Meals</option>
                  <option>Snacks</option>
                  <option>Drinks</option>
                  <option>Desserts</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Price (₱)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Enter price"
                  className="w-full rounded-xl border border-[#D8DCCB] px-4 py-3 text-sm outline-none focus:border-[#718653]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Description</label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the food item"
                  className="w-full rounded-xl border border-[#D8DCCB] px-4 py-3 text-sm outline-none focus:border-[#718653]"
                />
              </div>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white hover:bg-[#718653]"
                >
                  {editingId !== null ? "Save Changes" : "Add Item"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                    setEditingId(null);
                    setError("");
                  }}
                  className="rounded-full border border-[#D8DCCB] px-6 py-3 text-sm font-bold hover:bg-[#F8F7F0]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Menu Items */}
        <section className="rounded-2xl border border-[#E5E5D9] bg-white p-6 md:p-8">
          <div className="mb-6">
            <h2 className="font-[var(--font-cormorant)] text-3xl font-bold">
              Your Menu Items
            </h2>
            <p className="mt-1 text-sm text-[#77796D]">
              Manage your current food and beverage listings.
            </p>
          </div>

          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-semibold">No menu items yet.</p>
              <p className="mt-2 text-sm text-[#77796D]">
                Add your first food item to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-5 rounded-xl border border-[#EAEADE] p-5 md:flex-row md:items-center"
                >
                  <div className="flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{item.name}</h3>
                      <span className="rounded-full bg-[#F0F1E9] px-3 py-1 text-xs font-semibold text-[#52643D]">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.available
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </div>
                    <p className="text-sm text-[#77796D]">{item.description}</p>
                    <p className="mt-2 font-bold text-[#52643D]">
                      ₱{item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleAvailability(item.id)}
                      className="rounded-full border border-[#D8DCCB] px-4 py-2 text-xs font-bold hover:bg-[#F8F7F0]"
                    >
                      {item.available ? "Mark Unavailable" : "Mark Available"}
                    </button>
                    <button
                      onClick={() => openEditForm(item)}
                      className="rounded-full bg-[#E4DFB5] px-4 py-2 text-xs font-bold text-[#303522] hover:bg-[#D8D2A4]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
