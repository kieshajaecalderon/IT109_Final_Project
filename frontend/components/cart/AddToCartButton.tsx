
"use client";

import { useState } from "react";
import { useCart, type CartItem } from "./CartProvider";

type AddToCartButtonProps = {
  item: Omit<CartItem, "quantity">;
  canteenId: string;
  canteenName: string;
};

export default function AddToCartButton({
  item,
  canteenId,
  canteenName,
}: AddToCartButtonProps) {
  const { addItem, replaceCart } = useCart();
  const [message, setMessage] = useState("");
  const [showReplace, setShowReplace] = useState(false);

  function handleAddToCart() {
    const result = addItem(item, canteenId, canteenName);

    if (result === "different-canteen") {
      setMessage("Your cart contains items from another canteen.");
      setShowReplace(true);
      return;
    }

    setMessage(`${item.name} added to cart!`);
    setShowReplace(false);
  }

  function handleReplaceCart() {
    replaceCart(item, canteenId, canteenName);
    setMessage(`Your cart now contains items from ${canteenName}.`);
    setShowReplace(false);
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleAddToCart}
        className="rounded-full bg-[#52643D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#718653]"
      >
        Add to Cart +
      </button>

      {message && (
        <p className="max-w-48 text-right text-xs text-[#718653]">
          {message}
        </p>
      )}

      {showReplace && (
        <button
          type="button"
          onClick={handleReplaceCart}
          className="text-right text-xs font-bold text-red-700 underline"
        >
          Replace existing cart
        </button>
      )}
    </div>
  );
}
