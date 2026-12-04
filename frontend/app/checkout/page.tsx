
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api/client";

type PaymentMethod = "COD" | "GCash" | "Maya";

type PsgcOption = {
  code: string;
  name: string;
};

type ApiResponse<T> = {
  message?: string;
  data: T;
};

type ApiAddress = {
  id: number;
  label?: string | null;
  recipient_name: string;
  phone_number: string;
  region_code: string;
  region_name?: string | null;
  province_code?: string | null;
  province_name?: string | null;
  city_code: string;
  city_name?: string | null;
  barangay_code: string;
  barangay_name?: string | null;
  street_address?: string | null;
  postal_code?: string | null;
  is_default?: boolean;
};

const LOCAL_ADDRESSES_KEY = "canteenhub-preview-addresses";

const emptyAddressForm = {
  label: "Home",
  recipient: "",
  phone: "",
  regionCode: "",
  provinceCode: "",
  cityCode: "",
  barangayCode: "",
  streetAddress: "",
  postalCode: "",
  isDefault: false,
};

function getLocalAddresses(): ApiAddress[] {
  if (typeof window === "undefined") return [];

  try {
    const saved = localStorage.getItem(LOCAL_ADDRESSES_KEY);
    return saved ? (JSON.parse(saved) as ApiAddress[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAddresses(addresses: ApiAddress[]) {
  localStorage.setItem(
    LOCAL_ADDRESSES_KEY,
    JSON.stringify(addresses)
  );
}

async function fetchPsgcOptions(path: string): Promise<PsgcOption[]> {
  const response = await fetch(
    `https://psgc.gitlab.io/api/${path}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to load Philippine address options.");
  }

  return (await response.json()) as PsgcOption[];
}

function formatAddress(address: ApiAddress) {
  return [
    address.street_address,
    address.barangay_name || address.barangay_code,
    address.city_name || address.city_code,
    address.province_name || address.province_code,
    address.region_name || address.region_code,
    address.postal_code,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function CheckoutPage() {
  const { cart, itemCount, subtotal, clearCart } = useCart();
  const { token } = useAuth();

  const [addresses, setAddresses] = useState<ApiAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressError, setAddressError] = useState("");

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddressForm);
  const [formError, setFormError] = useState("");
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const [regions, setRegions] = useState<PsgcOption[]>([]);
  const [provinces, setProvinces] = useState<PsgcOption[]>([]);
  const [cities, setCities] = useState<PsgcOption[]>([]);
  const [barangays, setBarangays] = useState<PsgcOption[]>([]);
  const [psgcLoading, setPsgcLoading] = useState(false);
  const [psgcError, setPsgcError] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("COD");

  const [orderError, setOrderError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const deliveryFee = 20;
  const total = subtotal + deliveryFee;

  const currentAddress = addresses.find(
    (address) => address.id === selectedAddress
  );

  // Load real addresses when possible.
  // If the backend is unavailable, use browser preview addresses.
  const loadAddresses = useCallback(async () => {
    setAddressesLoading(true);
    setAddressError("");

    if (token) {
      try {
        const response = await apiRequest<ApiResponse<ApiAddress[]>>(
          "/addresses",
          { token }
        );

        const savedAddresses = Array.isArray(response.data)
          ? response.data
          : [];

        if (savedAddresses.length > 0) {
          setAddresses(savedAddresses);

          const defaultAddress = savedAddresses.find(
            (address) => address.is_default
          );

          setSelectedAddress(
            defaultAddress?.id ?? savedAddresses[0]?.id ?? null
          );

          setAddressesLoading(false);
          return;
        }
      } catch {
        // Continue with browser preview data if Laravel is unavailable.
      }
    }

    const previewAddresses = getLocalAddresses();

    setAddresses(previewAddresses);

    const defaultAddress = previewAddresses.find(
      (address) => address.is_default
    );

    setSelectedAddress(
      defaultAddress?.id ?? previewAddresses[0]?.id ?? null
    );

    setAddressesLoading(false);
  }, [token]);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  // Load regions directly from the public PSGC dataset.
  useEffect(() => {
    let active = true;

    async function loadRegions() {
      setPsgcLoading(true);
      setPsgcError("");

      try {
        const options = await fetchPsgcOptions("regions/");

        if (active) {
          setRegions(options);
        }
      } catch (error) {
        if (active) {
          setPsgcError(
            error instanceof Error
              ? error.message
              : "Unable to load regions."
          );
        }
      } finally {
        if (active) {
          setPsgcLoading(false);
        }
      }
    }

    void loadRegions();

    return () => {
      active = false;
    };
  }, []);

  async function loadPsgcOptions(
    endpoint: string,
    setter: (options: PsgcOption[]) => void
  ) {
    setPsgcLoading(true);
    setPsgcError("");

    try {
      const options = await fetchPsgcOptions(endpoint);
      setter(options);
    } catch (error) {
      setPsgcError(
        error instanceof Error
          ? error.message
          : "Unable to load address options."
      );
      setter([]);
    } finally {
      setPsgcLoading(false);
    }
  }

  async function handleRegionChange(regionCode: string) {
    setAddressForm((previous) => ({
      ...previous,
      regionCode,
      provinceCode: "",
      cityCode: "",
      barangayCode: "",
    }));

    setProvinces([]);
    setCities([]);
    setBarangays([]);

    if (!regionCode) return;

    setPsgcLoading(true);
    setPsgcError("");

    try {
      const options = await fetchPsgcOptions(
        `regions/${encodeURIComponent(regionCode)}/provinces/`
      );

      setProvinces(options);

      // NCR and some other regions may have no provinces.
      if (options.length === 0) {
        const regionCities = await fetchPsgcOptions(
          `regions/${encodeURIComponent(regionCode)}/cities-municipalities/`
        );

        setCities(regionCities);
      }
    } catch {
      setPsgcError(
        "Unable to load provinces or cities. Please try again."
      );
    } finally {
      setPsgcLoading(false);
    }
  }

  async function handleProvinceChange(provinceCode: string) {
    setAddressForm((previous) => ({
      ...previous,
      provinceCode,
      cityCode: "",
      barangayCode: "",
    }));

    setCities([]);
    setBarangays([]);

    if (provinceCode) {
      await loadPsgcOptions(
        `provinces/${encodeURIComponent(provinceCode)}/cities-municipalities/`,
        setCities
      );
    }
  }

  async function handleCityChange(cityCode: string) {
    setAddressForm((previous) => ({
      ...previous,
      cityCode,
      barangayCode: "",
    }));

    setBarangays([]);

    if (cityCode) {
      await loadPsgcOptions(
        `cities-municipalities/${encodeURIComponent(cityCode)}/barangays/`,
        setBarangays
      );
    }
  }

  function updateAddressField(
    field: keyof typeof emptyAddressForm,
    value: string | boolean
  ) {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Save through Laravel when available.
  // Otherwise, save a clearly identified preview address locally.
  async function handleAddAddress() {
    setFormError("");

    if (
      !addressForm.recipient.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.regionCode ||
      !addressForm.cityCode ||
      !addressForm.barangayCode
    ) {
      setFormError("Please complete all required address fields.");
      return;
    }

    if (!/^09\d{9}$/.test(addressForm.phone.trim())) {
      setFormError("Enter a valid 11-digit Philippine mobile number.");
      return;
    }

    setIsSavingAddress(true);

    const selectedRegion = regions.find(
      (option) => option.code === addressForm.regionCode
    );

    const selectedProvince = provinces.find(
      (option) => option.code === addressForm.provinceCode
    );

    const selectedCity = cities.find(
      (option) => option.code === addressForm.cityCode
    );

    const selectedBarangay = barangays.find(
      (option) => option.code === addressForm.barangayCode
    );

    const newAddress: ApiAddress = {
      id: Date.now(),
      label: addressForm.label,
      recipient_name: addressForm.recipient.trim(),
      phone_number: addressForm.phone.trim(),
      region_code: addressForm.regionCode,
      region_name: selectedRegion?.name ?? "",
      province_code: addressForm.provinceCode || null,
      province_name: selectedProvince?.name ?? "",
      city_code: addressForm.cityCode,
      city_name: selectedCity?.name ?? "",
      barangay_code: addressForm.barangayCode,
      barangay_name: selectedBarangay?.name ?? "",
      street_address: addressForm.streetAddress.trim() || null,
      postal_code: addressForm.postalCode.trim() || null,
      is_default: addressForm.isDefault || addresses.length === 0,
    };

    try {
      // Try the real API first.
      if (token) {
        try {
          const payload = {
            label: addressForm.label,
            recipient_name: newAddress.recipient_name,
            phone_number: newAddress.phone_number,
            region_code: newAddress.region_code,
            province_code: newAddress.province_code,
            city_code: newAddress.city_code,
            barangay_code: newAddress.barangay_code,
            street_address: newAddress.street_address,
            postal_code: newAddress.postal_code,
            is_default: newAddress.is_default,
          };

          await apiRequest<ApiResponse<ApiAddress>>("/addresses", {
            method: "POST",
            token,
            body: JSON.stringify(payload),
          });

          await loadAddresses();

          setAddressForm(emptyAddressForm);
          setShowAddressForm(false);
          setFormError("");
          return;
        } catch {
          // Backend unavailable: continue with local preview storage.
        }
      }

      const existingAddresses = getLocalAddresses();

      const updatedAddresses = newAddress.is_default
        ? existingAddresses.map((address) => ({
            ...address,
            is_default: false,
          }))
        : existingAddresses;

      const nextAddresses = [...updatedAddresses, newAddress];

      saveLocalAddresses(nextAddresses);
      setAddresses(nextAddresses);
      setSelectedAddress(newAddress.id);

      setAddressForm(emptyAddressForm);
      setShowAddressForm(false);
      setFormError("");
    } catch {
      setFormError(
        "Unable to save your address in this browser. Please try again."
      );
    } finally {
      setIsSavingAddress(false);
    }
  }

  async function handleSetDefault(addressId: number) {
    if (token) {
      try {
        await apiRequest<ApiResponse<ApiAddress>>(
          `/addresses/${addressId}/default`,
          {
            method: "POST",
            token,
          }
        );

        await loadAddresses();
        return;
      } catch {
        // Use local preview addresses if the backend is unavailable.
      }
    }

    const updatedAddresses = addresses.map((address) => ({
      ...address,
      is_default: address.id === addressId,
    }));

    saveLocalAddresses(updatedAddresses);
    setAddresses(updatedAddresses);
    setSelectedAddress(addressId);
    setAddressError("");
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

    if (paymentMethod !== "COD") {
      setOrderError(
        "Online payment is not connected yet. Xendit integration is pending."
      );
      return;
    }

    setOrderPlaced(true);
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#F8F7F0] px-6 py-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E4DFB5] text-4xl text-[#52643D]">
            ✓
          </div>

          <h1 className="mt-6 font-heading text-4xl font-semibold text-[#303522]">
            Checkout Ready!
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#626653]">
            Your checkout demonstration is complete. No actual order
            has been created or payment processed.
          </p>

          <div className="mt-8 rounded-2xl bg-[#F8F7F0] p-5 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-[#718653]">
              Order Summary
            </p>

            <div className="mt-4 flex justify-between gap-3 text-sm text-[#626653]">
              <span>Canteen</span>
              <span className="font-semibold text-[#303522]">
                {cart?.canteenName}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-3 text-sm text-[#626653]">
              <span>Delivery To</span>
              <span className="text-right font-semibold text-[#303522]">
                {currentAddress?.label}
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
        <div className="mb-10">
          <Link
            href="/cart"
            className="text-sm font-semibold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Cart
          </Link>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#718653]">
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
          <div className="space-y-8">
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
                    setShowAddressForm((value) => !value);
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

              {addressesLoading ? (
                <div className="mt-6 rounded-2xl bg-[#F8F7F0] p-6 text-center text-sm text-[#626653]">
                  Loading your saved addresses...
                </div>
              ) : addresses.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-[#F8F7F0] p-5 text-sm text-[#626653]">
                  You don't have a saved delivery address yet. Add one to
                  continue.
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className={`rounded-2xl border p-5 transition ${
                        selectedAddress === address.id
                          ? "border-[#718653] bg-[#F8F7F0]"
                          : "border-[#E8E6D9] hover:border-[#C3CC9B]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedAddress(address.id)}
                        className="w-full text-left"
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
                                {address.label || "Delivery Address"}
                              </p>

                              {address.is_default && (
                                <span className="rounded-full bg-[#E4DFB5] px-3 py-1 text-[10px] font-bold text-[#52643D]">
                                  DEFAULT
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-sm font-semibold text-[#626653]">
                              {address.recipient_name}
                            </p>

                            <p className="mt-1 text-sm text-[#858875]">
                              {address.phone_number}
                            </p>

                            <p className="mt-1 text-sm leading-6 text-[#858875]">
                              {formatAddress(address)}
                            </p>
                          </div>
                        </div>
                      </button>

                      {!address.is_default && (
                        <button
                          type="button"
                          onClick={() => void handleSetDefault(address.id)}
                          className="ml-8 mt-3 text-xs font-bold text-[#718653] hover:text-[#52643D]"
                        >
                          Set as default address
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {addressError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {addressError}
                </p>
              )}

              {showAddressForm && (
                <div className="mt-6 rounded-2xl border border-[#E8E6D9] bg-[#FAFAF5] p-5">
                  <h3 className="font-heading text-xl font-semibold text-[#303522]">
                    Add a New Address
                  </h3>

                  <p className="mt-2 text-xs text-[#858875]">
                    Preview addresses are saved in this browser until
                    the backend is connected.
                  </p>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  {psgcError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {psgcError}
                    </p>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Address Label
                      </label>

                      <select
                        value={addressForm.label}
                        onChange={(event) =>
                          updateAddressField("label", event.target.value)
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
                        Recipient Name *
                      </label>

                      <input
                        value={addressForm.recipient}
                        onChange={(event) =>
                          updateAddressField("recipient", event.target.value)
                        }
                        placeholder="Full name"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#626653]">
                        Mobile Number *
                      </label>

                      <input
                        value={addressForm.phone}
                        onChange={(event) =>
                          updateAddressField(
                            "phone",
                            event.target.value.replace(/\D/g, "").slice(0, 11)
                          )
                        }
                        placeholder="09XXXXXXXXX"
                        maxLength={11}
                        inputMode="numeric"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#626653]">
                        Region *
                      </label>

                      <select
                        value={addressForm.regionCode}
                        disabled={psgcLoading}
                        onChange={(event) =>
                          void handleRegionChange(event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653] disabled:opacity-60"
                      >
                        <option value="">
                          {psgcLoading ? "Loading regions..." : "Select region"}
                        </option>

                        {regions.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Province (if applicable)
                      </label>

                      <select
                        value={addressForm.provinceCode}
                        disabled={
                          !addressForm.regionCode ||
                          provinces.length === 0 ||
                          psgcLoading
                        }
                        onChange={(event) =>
                          void handleProvinceChange(event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653] disabled:opacity-60"
                      >
                        <option value="">Select province</option>

                        {provinces.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        City / Municipality *
                      </label>

                      <select
                        value={addressForm.cityCode}
                        disabled={
                          !addressForm.regionCode ||
                          psgcLoading ||
                          (provinces.length > 0 && !addressForm.provinceCode)
                        }
                        onChange={(event) =>
                          void handleCityChange(event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653] disabled:opacity-60"
                      >
                        <option value="">Select city / municipality</option>

                        {cities.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#626653]">
                        Barangay *
                      </label>

                      <select
                        value={addressForm.barangayCode}
                        disabled={!addressForm.cityCode || psgcLoading}
                        onChange={(event) =>
                          updateAddressField(
                            "barangayCode",
                            event.target.value
                          )
                        }
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653] disabled:opacity-60"
                      >
                        <option value="">Select barangay</option>

                        {barangays.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Street / House Number
                      </label>

                      <input
                        value={addressForm.streetAddress}
                        onChange={(event) =>
                          updateAddressField(
                            "streetAddress",
                            event.target.value
                          )
                        }
                        placeholder="House number, street"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#626653]">
                        Postal Code
                      </label>

                      <input
                        value={addressForm.postalCode}
                        onChange={(event) =>
                          updateAddressField(
                            "postalCode",
                            event.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="Postal code"
                        className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm text-[#303522] outline-none focus:border-[#718653]"
                      />
                    </div>
                  </div>

                  <label className="mt-4 flex items-center gap-2 text-sm text-[#626653]">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(event) =>
                        updateAddressField("isDefault", event.target.checked)
                      }
                      className="h-4 w-4 accent-[#52643D]"
                    />
                    Set as my default address
                  </label>

                  <button
                    type="button"
                    onClick={() => void handleAddAddress()}
                    disabled={isSavingAddress || psgcLoading}
                    className="mt-5 rounded-full bg-[#52643D] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#3f4e30] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSavingAddress ? "Saving Address..." : "Save Address"}
                  </button>
                </div>
              )}
            </section>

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
                      detail: "Online payment via Xendit",
                      symbol: "G",
                    },
                    {
                      value: "Maya",
                      title: "Maya",
                      detail: "Online payment via Xendit",
                      symbol: "M",
                    },
                  ] as const
                ).map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method.value);
                      setOrderError("");
                    }}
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
                  Xendit payment processing is not connected yet. This
                  option is currently a frontend selection only.
                </p>
              )}
            </section>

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
              disabled={addressesLoading || !currentAddress}
              className="mt-7 w-full rounded-full bg-[#52643D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:bg-[#3f4e30] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Place Order · ₱{total.toFixed(2)}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#858875]">
              By placing your order, you confirm that your order details
              are correct. Order submission is currently in demonstration
              mode.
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
