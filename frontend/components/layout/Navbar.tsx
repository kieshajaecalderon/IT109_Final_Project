
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { useAuth } from "@/components/auth/AuthProvider";

const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "Canteens", href: "/#canteens" },
  { label: "Popular Meals", href: "/#meals" },
  { label: "How It Works", href: "/#how-it-works" },
];

const dashboardRoutes: Record<string, { label: string; href: string }> = {
  customer: { label: "Customer Dashboard", href: "/dashboard" },
  vendor: { label: "Vendor Dashboard", href: "/vendor" },
  runner: { label: "Runner Dashboard", href: "/runner" },
  admin: { label: "Admin Dashboard", href: "/admin" },
};

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { itemCount } = useCart();
  const { user, isLoading, logout } = useAuth();

  const userRole = user?.roles?.[0]?.toLowerCase();
  const dashboard = userRole ? dashboardRoutes[userRole] : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const textColor = isScrolled ? "text-white" : "text-[#303522]";

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          isScrolled
            ? "border-[#52643D] bg-[#52643D] shadow-lg shadow-black/10"
            : "border-[#E8E6D9] bg-[#F8F7F0]/95"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-300 ${
                isScrolled
                  ? "bg-[#FBE8CE] text-[#52643D]"
                  : "bg-[#9AB17A] text-[#303522]"
              }`}
            >
              <svg
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8"
                aria-hidden="true"
              >
                <path
                  d="M7 20L24 8L41 20"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 20H37V39H11V20Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 20H39L36 27H12L9 20Z"
                  fill="#FBE8CE"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M18 39V29H30V39"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="15" r="3" fill="#FBE8CE" />
                <path
                  d="M19 19C19 16.5 21 15 24 15C27 15 29 16.5 29 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <span
              className={`font-heading text-3xl font-semibold tracking-tight transition-colors duration-300 ${textColor}`}
            >
              Canteen
              <span className={isScrolled ? "text-[#E4DFB5]" : "text-[#718653]"}>
                Hub
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-semibold transition-colors duration-300 ${
                  isScrolled
                    ? "text-white/85 hover:text-[#E4DFB5]"
                    : "text-[#626653] hover:text-[#52643D]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${itemCount} items`}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                isScrolled
                  ? "text-white hover:bg-white/10"
                  : "text-[#52643D] hover:bg-[#E4DFB5]/40"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
              </svg>

              Cart

              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FBE8CE] px-1 text-[10px] font-extrabold text-[#52643D]">
                  {itemCount}
                </span>
              )}
            </Link>

            {!isLoading &&
              (user ? (
                <>
                  {dashboard && (
                    <Link
                      href={dashboard.href}
                      className={`rounded-full px-4 py-2.5 text-sm font-bold transition ${
                        isScrolled
                          ? "bg-white/10 text-white hover:bg-white/20"
                          : "bg-[#E4DFB5]/40 text-[#52643D] hover:bg-[#E4DFB5]"
                      }`}
                    >
                      Dashboard
                    </Link>
                  )}

                  <span
                    className={`max-w-40 truncate text-sm font-semibold ${textColor}`}
                  >
                    Hi, {user.name}
                  </span>

                  <button
                    type="button"
                    onClick={logout}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                      isScrolled
                        ? "text-white hover:bg-white/10"
                        : "text-[#52643D] hover:bg-[#E4DFB5]/40"
                    }`}
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                      isScrolled
                        ? "text-white hover:bg-white/10"
                        : "text-[#52643D] hover:bg-[#E4DFB5]/40"
                    }`}
                  >
                    Log In
                  </Link>

                  <Link
                    href="/register"
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                      isScrolled
                        ? "bg-[#FBE8CE] text-[#52643D] hover:bg-white"
                        : "bg-[#52643D] text-white hover:bg-[#3f4e30]"
                    }`}
                  >
                    Get Started
                  </Link>
                </>
              ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition md:hidden ${
              isScrolled
                ? "text-white hover:bg-white/10"
                : "text-[#303522] hover:bg-[#E4DFB5]/40"
            }`}
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close navigation sidebar"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

<aside className="absolute bottom-0 right-0 top-18 flex w-[80%] max-w-sm flex-col bg-[#52643D] p-7 shadow-2xl">
            <div className="mb-8 border-b border-white/20 pb-6">
              <p className="font-heading text-3xl font-semibold text-white">
                Explore CanteenHub
              </p>
              <p className="mt-2 text-sm text-white/65">
                Your campus food companion.
              </p>
            </div>

            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-4 text-base font-semibold text-white transition hover:bg-white/10 hover:text-[#E4DFB5]"
                >
                  {link.label}
                </Link>
              ))}

              {user && dashboard && (
                <Link
                  href={dashboard.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-white/10 px-4 py-4 text-base font-bold text-[#FBE8CE] transition hover:bg-white/20"
                >
                  {dashboard.label}
                </Link>
              )}

              <Link
                href="/cart"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-4 text-base font-semibold text-white transition hover:bg-white/10 hover:text-[#E4DFB5]"
              >
                <span>My Cart</span>

                <span className="rounded-full bg-[#FBE8CE] px-3 py-1 text-xs font-extrabold text-[#52643D]">
                  {itemCount}
                </span>
              </Link>
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-white/20 pt-6">
              {!isLoading &&
                (user ? (
                  <>
                    <p className="text-center text-sm font-semibold text-white">
                      Signed in as {user.name}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="rounded-full border border-white/40 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-full border border-white/40 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      Log In
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-full bg-[#FBE8CE] px-6 py-3 text-center text-sm font-bold text-[#52643D] transition hover:bg-white"
                    >
                      Get Started
                    </Link>
                  </>
                ))}
            </div>

            <p className="mt-7 text-center text-xs text-white/50">
              © 2026 CanteenHub
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
