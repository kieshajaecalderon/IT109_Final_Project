
"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
};

type CanteenMenuItemsProps = {
  canteenId: string;
  canteenName: string;
  items: MenuItem[];
};

export default function CanteenMenuItems({
  canteenId,
  canteenName,
  items,
}: CanteenMenuItemsProps) {
  const { addItem } = useCart();
  const [message, setMessage] = useState("");

  const categories = ["Rice Meals", "Snacks", "Drinks"];

  function handleAddToCart(item: MenuItem) {
    const result = addItem(item, canteenId, canteenName);

    if (result === "different-canteen") {
      setMessage(
        "Your cart already contains items from another canteen. Please clear your current cart before ordering from this canteen."
      );
      return;
    }

    setMessage(`${item.name} added to your cart!`);
  }

  return (
    <div>
      {message && (
        <div className="mb-8 flex items-start justify-between gap-4 rounded-xl border border-[#C3CC9B] bg-[#E9EDDF] p-4 text-sm text-[#52643D]">
          <p>{message}</p>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="font-bold"
            aria-label="Close message"
          >
            ✕
          </button>
        </div>
      )}

      {categories.map((category) => {
        const filteredItems = items.filter(
          (item) => item.category === category
        );

        if (filteredItems.length === 0) return null;

        return (
          <div key={category} className="mb-12">
            <h3 className="mb-6 font-heading text-3xl font-semibold">
              {category}
            </h3>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-[1.5rem] border border-[#E9E7DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#303522]/5"
                >
                  <div className="h-52 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#718653]">
                      {item.category}
                    </span>

                    <h4 className="mt-2 font-heading text-2xl font-semibold">
                      {item.name}
                    </h4>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-[#858876]">
                      {item.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span className="text-xl font-extrabold text-[#52643D]">
                        ₱{item.price.toFixed(2)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(item)}
                        className="rounded-full bg-[#52643D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#718653]"
                      >
                        Add to Cart +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
