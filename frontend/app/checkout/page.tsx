
"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

type PaymentMethod = "COD" | "GCash" | "Maya";

type SavedAddress = {
  id: number;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  isDefault: boolean;
};

const initialAddresses: SavedAddress[] = [
  {
    id: 1,
    label: "Home",
    recipient: "Sample Customer",
    phone: "09123456789",
    address: "Sample Street, El Salvador City, Misamis Oriental",
    isDefault: true,
  },
  {
    id: 2,
    label: "Dorm",
    recipient: "Sample Customer",
    phone: "09123456789",
    address: "Campus Dormitory, Caraga State University",
    isDefault: false,
  },
];

export default function CheckoutPage() {
  const { cart, itemCount, subtotal, clearCart } = useCart();

  const [addresses, setAddresses] = useState(initialAddresses);
  const [selectedAddress, setSelectedAddress] = useState(1);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [recipient, setRecipient] = useState("");
  const [phone, setPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [addressLabel, setAddressLabel] = useState("Home");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("COD");

  const [isDefault, setIsDefault] = useState(false);
  const [formError, setFormError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const deliveryFee = 20;
  const total = subtotal + deliveryFee;

  const currentAddress = addresses.find(
    (address) => address.id === selectedAddress
  );

  function handleAddAddress() {
    setFormError("");

    if (!recipient.trim() || !phone.trim() || !newAddress.trim()) {
      setFormError("Please complete all address fields.");
      return;
    }

    if (!/^09\d{9}$/.test(phone)) {
      setFormError(
        "Please enter a valid 11-digit Philippine mobile number."
      );
      return;
    }

    const newEntry: SavedAddress = {
      id: Date.now(),
      label: addressLabel,
      recipient: recipient.trim(),
      phone: phone.trim(),
      address: newAddress.trim(),
      isDefault,
    };

    setAddresses((previous) => {
      const updated = isDefault
        ? previous.map((address) => ({
            ...address,
            isDefault: false,
          }))
        : previous;

      return [...updated, newEntry];
    });

    setSelectedAddress(newEntry.id);
    setShowAddressForm(false);
    setRecipient("");
    setPhone("");
    setNewAddress("");
    setAddressLabel("Home");
    setIsDefault(false);
    setFormError("");
  }

  function handlePlaceOrder() {
    setOrderError("");

    if (!cart || cart.items.length === 0) {
      setOrderError("Your cart is empty.");
      return;
    }

    if (!currentAddress) {
      setOrderError("Please select a delivery address.");
      return;
    }

    setOrderPlaced(true);
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#F8F7F0] px-6 py-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E4DFB5] text-4xl">
            ✓
          </div>

          <h1 className="mt-6 font-heading text-4xl font-semibold text-[#303522]">
            Order Ready!
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#626653]">
            Your checkout demonstration was successful. No actual order or
            payment has been submitted.
          </p>

          <div className="mt-8 rounded-2xl bg-[#F8F7F0] p-5 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-[#718653]">
              Order Summary
            </p>

            <div className="mt-4 flex justify-between text-sm text-[#626653]">
              <span>Canteen</span>
              <span className="font-semibold text-[#303522]">
                {cart?.canteenName}
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm text-[#626653]">
              <span>Payment</span>
              <span className="font-semibold text-[#303522]">
                {paymentMethod}
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm text-[#626653]">
              <span>Total</span>
              <span className="font-bold text-[#52643D]">
                ₱{total.toFixed(2)}
              </span>
            </div>
          </div>

          <Link
            href="/"
            onClick={() => clearCart()}
            className="mt-8 inline-flex rounded-full bg-[#52643D] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#3f4e30]"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7F0] px-6 py-20">
        <div className="max-w-md text-center">
          <div className="text-6xl">🛒</div>

          <h1 className="mt-6 font-heading text-4xl font-semibold text-[#303522]">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm text-[#626653]">
            Add some delicious meals before proceeding to checkout.
          </p>

          <Link
            href="/canteens"
            className="mt-7 inline-flex rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3f4e30]"
          >
            Explore Canteens
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-10">
          <Link
            href="/cart"
            className="text-sm font-semibold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Cart
          </Link>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#718653]">
            Almost there
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold text-[#303522] md:text-5xl">
            Checkout
          </h1>

          <p className="mt-3 text-sm text-[#626653]">
            Review your order and provide your delivery details.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          {/* Left Column */}
          <div className="space-y-8">
            {/* Delivery Address */}
            <section className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
                    Step 01
                  </p>

                  <h2 className="mt-2 font-heading text-2xl font-semibold text-[#303522]">
                    Delivery Address
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddressForm(!showAddressForm);
                    setFormError("");
                  }}
                  className="rounded-full border border-[#52643D] px-5 py-2.5 text-xs font-bold text-[#52643D] transition hover:bg-[#52643D] hover:text-white"
                >
                  {showAddressForm ? "Cancel" : "+ Add Address"}
                </button>
              </div>

              <p className="mt-2 text-sm text-[#858875]">
                Choose where you want your order delivered.
              </p>

              {/* Saved Addresses */}
              <div className="mt-6 space-y-3">
                {addresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    onClick={() => setSelectedAddress(address.id)}
                    className={`w-full rounded-2xl border p-5 text-left transition ${
                      selectedAddress === address.id
                        ? "border-[#718653] bg-[#F8F7F0]"
                        : "border-[#E8E6D9] hover:border-[#C3CC9B]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selectedAddress === address.id
                            ? "border-[#52643D] bg-[#52643D]"
                            : "border-[#C8CBBE]"
                        }`}
                      >
                        {selectedAddress === address.id && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-[#303522]">
                            {address.label}
                          </p>

                          {address.isDefault && (
                            <span className="rounded-full bg-[#E4DFB5] px-3 py-1 text-[10px] font-bold text-[#52643D]">
                              DEFAULT
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm font-semibold text-[#626653]">
                          {address.recipient}
                        </p>

                        <p className="mt-1 text-sm text-[#858875]">
                          {address.phone}
                        </p>

                        <p className="mt-1 text-sm leading-6 text-[#858875]">
                          {address.address}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Add Address Form */}
              {showAddressForm && (
                <div className="mt-6 rounded-2xl border border-[#E8E6D9] bg-[#FAFAF5] p-5">
                  <h3 className="font-heading text-xl font-semibold text-[#303522]">
                    Add a New Address
                  </h3>

                  {/* Address Validation Message */}
                  {formError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Address Label
                      </label>

                      <select
                        value={addressLabel}
                        onChange={(event) =>
                          setAddressLabel(event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      >
                        <option>Home</option>
                        <option>Dorm</option>
                        <option>Office</option>
                        <option>Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Recipient Name
                      </label>

                      <input
                        value={recipient}
                        onChange={(event) => setRecipient(event.target.value)}
                        placeholder="Full name"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#626653]">
                        Mobile Number
                      </label>

                      <input
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="09XXXXXXXXX"
                        maxLength={11}
                        inputMode="numeric"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#626653]">
                        Complete Delivery Address
                      </label>

                      <textarea
                        value={newAddress}
                        onChange={(event) => setNewAddress(event.target.value)}
                        placeholder="House number, street, barangay, city, province..."
                        rows={3}
                        className="mt-2 w-full resize-none rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>
                  </div>

                  <label className="mt-4 flex items-center gap-2 text-sm text-[#626653]">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(event) => setIsDefault(event.target.checked)}
                      className="h-4 w-4 accent-[#52643D]"
                    />
                    Set as my default address
                  </label>

                  <button
                    type="button"
                    onClick={handleAddAddress}
                    className="mt-5 rounded-full bg-[#52643D] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#3f4e30]"
                  >
                    Save Address
                  </button>
                </div>
              )}
            </section>

            {/* Payment Method */}
            <section className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
                Step 02
              </p>

              <h2 className="mt-2 font-heading text-2xl font-semibold text-[#303522]">
                Payment Method
              </h2>

              <p className="mt-2 text-sm text-[#858875]">
                Choose how you would like to pay for your order.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      value: "COD",
                      title: "Cash on Delivery",
                      detail: "Pay when your order arrives",
                      symbol: "₱",
                    },
                    {
                      value: "GCash",
                      title: "GCash",
                      detail: "Pay using GCash",
                      symbol: "G",
                    },
                    {
                      value: "Maya",
                      title: "Maya",
                      detail: "Pay using Maya",
                      symbol: "M",
                    },
                  ] as const
                ).map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => setPaymentMethod(method.value)}
                    className={`rounded-2xl border p-5 text-left transition ${
                      paymentMethod === method.value
                        ? "border-[#718653] bg-[#F8F7F0]"
                        : "border-[#E8E6D9] hover:border-[#C3CC9B]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4DFB5] font-bold text-[#52643D]">
                        {method.symbol}
                      </span>

                      {paymentMethod === method.value && (
                        <span className="text-sm font-bold text-[#52643D]">
                          ✓
                        </span>
                      )}
                    </div>

                    <p className="mt-4 text-sm font-bold text-[#303522]">
                      {method.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#858875]">
                      {method.detail}
                    </p>
                  </button>
                ))}
              </div>

              {paymentMethod !== "COD" && (
                <p className="mt-4 rounded-xl bg-[#F8F7F0] p-4 text-xs leading-6 text-[#626653]">
                  Online payment is not connected yet. This is a frontend
                  selection only. Payment processing will be added during
                  backend integration.
                </p>
              )}
            </section>

            {/* Messages */}
            <section className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
                Order Instructions
              </p>

              <h2 className="mt-2 font-heading text-2xl font-semibold text-[#303522]">
                Your Messages
              </h2>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-bold text-[#626653]">
                    Message to Canteen Vendor
                  </p>

                  <p className="mt-2 rounded-xl bg-[#F8F7F0] p-4 text-sm leading-6 text-[#626653]">
                    {cart.canteenMessage || "No special instructions."}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#626653]">
                    Message to Delivery Runner
                  </p>

                  <p className="mt-2 rounded-xl bg-[#F8F7F0] p-4 text-sm leading-6 text-[#626653]">
                    {cart.runnerMessage || "No delivery instructions."}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm lg:sticky lg:top-28 md:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
              Your Order
            </p>

            <h2 className="mt-2 font-heading text-2xl font-semibold text-[#303522]">
              Order Summary
            </h2>

            <div className="mt-5 rounded-2xl bg-[#F8F7F0] p-4">
              <p className="text-xs font-bold text-[#718653]">
                ORDERING FROM
              </p>

              <p className="mt-1 font-semibold text-[#303522]">
                {cart.canteenName}
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#303522]">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-[#858875]">
                      ₱{item.price.toFixed(2)} × {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-[#303522]">
                    ₱{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-dashed border-[#DCDDCF]" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#626653]">
                <span>Items ({itemCount})</span>
                <span>₱{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-[#626653]">
                <span>Delivery Fee</span>
                <span>₱{deliveryFee.toFixed(2)}</span>
              </div>
            </div>

            <div className="my-6 border-t border-[#E8E6D9]" />

            <div className="flex items-center justify-between">
              <span className="font-bold text-[#303522]">Total</span>

              <span className="font-heading text-3xl font-bold text-[#52643D]">
                ₱{total.toFixed(2)}
              </span>
            </div>

            {orderError && (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                {orderError}
              </p>
            )}

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="mt-7 w-full rounded-full bg-[#52643D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:bg-[#3f4e30]"
            >
              Place Order · ₱{total.toFixed(2)}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#858875]">
              By placing your order, you confirm that your order details are
              correct.
            </p>

            <Link
              href="/cart"
              className="mt-5 block text-center text-xs font-bold text-[#718653] hover:text-[#52643D]"
            >
              Return to Cart
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
