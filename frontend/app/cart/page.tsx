
"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

export default function CartPage() {
  const {
    cart,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    updateMessages,
  } = useCart();

  if (!cart || cart.items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7F0] px-6 text-[#303522]">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E9EDDF]">
            <span className="text-4xl">🛒</span>
          </div>

          <h1 className="mt-7 font-heading text-4xl font-semibold">
            Your Cart is Empty
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#858876]">
            Looks like you haven't added any food yet.
            Explore our campus canteens and find something delicious!
          </p>

          <Link
            href="/canteens"
            className="mt-7 inline-block rounded-full bg-[#52643D] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#718653]"
          >
            Explore Canteens
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 pb-24 pt-14 text-[#303522] lg:px-10 lg:pt-20">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-10">
          <Link
            href="/canteens"
            className="text-sm font-bold text-[#718653] hover:text-[#52643D]"
          >
            ← Continue Shopping
          </Link>

          <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.2em] text-[#718653]">
            Your food selection
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            My Cart
          </h1>

          <p className="mt-3 text-sm text-[#858876]">
            Review your items before proceeding to checkout.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_360px]">
          {/* Cart Items and Messages */}
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl font-semibold">
                  {cart.canteenName}
                </h2>

                <p className="mt-1 text-sm text-[#858876]">
                  {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
                </p>
              </div>

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-bold text-red-600 transition hover:text-red-800"
              >
                Clear Cart
              </button>
            </div>

            {/* Food Items */}
            <div className="space-y-5">
              {cart.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-[1.5rem] border border-[#E9E7DC] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-28 w-full rounded-xl object-cover sm:w-32"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#718653]">
                      {item.category}
                    </p>

                    <h3 className="mt-1 font-heading text-xl font-semibold">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#858876]">
                      ₱{item.price.toFixed(2)} each
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="mt-3 text-xs font-bold text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-3 rounded-full border border-[#E9E7DC] px-3 py-2">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="font-bold text-[#52643D] disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <span className="min-w-5 text-center text-sm font-bold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="font-bold text-[#52643D]"
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <p className="text-lg font-extrabold text-[#52643D]">
                      ₱{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Customer Messages */}
            <div className="mt-10 space-y-6">
              {/* Message to Canteen */}
              <div className="rounded-[1.5rem] border border-[#E9E7DC] bg-white p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E9EDDF]">
                    <span className="text-xl">🍽️</span>
                  </div>

                  <div>
                    <h3 className="font-heading text-xl font-semibold">
                      Message to Canteen Vendor
                    </h3>

                    <p className="text-xs text-[#858876]">
                      Special food preparation instructions
                    </p>
                  </div>
                </div>

                <textarea
                  value={cart.canteenMessage ?? ""}
                  onChange={(event) =>
                    updateMessages(
                      event.target.value,
                      cart.runnerMessage ?? ""
                    )
                  }
                  maxLength={500}
                  rows={4}
                  placeholder="Example: No onions, extra sauce, less spicy, or please include utensils..."
                  className="mt-5 w-full resize-none rounded-xl border border-[#E9E7DC] bg-[#F8F7F0] p-4 text-sm text-[#303522] outline-none transition placeholder:text-[#A1A291] focus:border-[#9AB17A] focus:ring-2 focus:ring-[#9AB17A]/20"
                />

                <p className="mt-2 text-right text-xs text-[#858876]">
                  {(cart.canteenMessage ?? "").length}/500 characters
                </p>
              </div>

              {/* Message to Runner */}
              <div className="rounded-[1.5rem] border border-[#E9E7DC] bg-white p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E9EDDF]">
                    <span className="text-xl">🛵</span>
                  </div>

                  <div>
                    <h3 className="font-heading text-xl font-semibold">
                      Message to Delivery Runner
                    </h3>

                    <p className="text-xs text-[#858876]">
                      Pickup and delivery instructions
                    </p>
                  </div>
                </div>

                <textarea
                  value={cart.runnerMessage ?? ""}
                  onChange={(event) =>
                    updateMessages(
                      cart.canteenMessage ?? "",
                      event.target.value
                    )
                  }
                  maxLength={500}
                  rows={4}
                  placeholder="Example: Please call when you arrive, meet me near the library, or I'll be waiting at the entrance..."
                  className="mt-5 w-full resize-none rounded-xl border border-[#E9E7DC] bg-[#F8F7F0] p-4 text-sm text-[#303522] outline-none transition placeholder:text-[#A1A291] focus:border-[#9AB17A] focus:ring-2 focus:ring-[#9AB17A]/20"
                />

                <p className="mt-2 text-right text-xs text-[#858876]">
                  {(cart.runnerMessage ?? "").length}/500 characters
                </p>
              </div>
            </div>
          </section>

          {/* Order Summary */}
          <aside className="rounded-[1.5rem] border border-[#E9E7DC] bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-heading text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-6 flex justify-between text-sm">
              <span className="text-[#858876]">Items ({itemCount})</span>
              <span className="font-semibold">
                ₱{subtotal.toFixed(2)}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-[#858876]">Delivery Fee</span>
              <span className="text-[#858876]">
                Calculated at checkout
              </span>
            </div>

            <div className="my-6 border-t border-[#E9E7DC]" />

            <div className="flex items-center justify-between">
              <span className="font-bold">Subtotal</span>
              <span className="text-2xl font-extrabold text-[#52643D]">
                ₱{subtotal.toFixed(2)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="mt-7 block rounded-full bg-[#52643D] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-[#718653]"
            >
              Proceed to Checkout →
            </Link>

            <p className="mt-4 text-center text-xs leading-5 text-[#858876]">
              Delivery charges and final order details will be confirmed during checkout.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
