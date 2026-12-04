
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";

type Canteen = {
  id: number;
  name: string;
};

type MenuItem = {
  id: number;
  name: string;
  description?: string | null;
  price_centavos: number;
  image_url?: string | null;
  image?: string | null;
  is_available?: boolean;
  available?: boolean;
};

type CanteensResponse = {
  data?: Canteen[];
};

type MenuItemsResponse = {
  data?: MenuItem[];
};

type DisplayMeal = MenuItem & {
  canteenName: string;
  canteenId: number;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=700&q=85";

export default function PopularMealsSection() {
  const [meals, setMeals] = useState<DisplayMeal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchMeals = async () => {
      try {
        setIsLoading(true);
        setError("");

        const canteenResponse =
          await apiRequest<CanteensResponse>("/canteens", {
            cache: "no-store",
          });

        const canteens = Array.isArray(canteenResponse.data)
          ? canteenResponse.data
          : [];

        const menuResponses = await Promise.all(
          canteens.map(async (canteen) => {
            try {
              const response = await apiRequest<MenuItemsResponse>(
                `/canteens/${canteen.id}/menu-items`,
                { cache: "no-store" }
              );

              return (response.data || [])
                .filter(
                  (item) =>
                    item.is_available !== false &&
                    item.available !== false
                )
                .map((item) => ({
                  ...item,
                  canteenName: canteen.name,
                  canteenId: canteen.id,
                }));
            } catch {
              return [];
            }
          })
        );

        if (isMounted) {
          setMeals(menuResponses.flat().slice(0, 3));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load menu items right now."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchMeals();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="meals" className="bg-[#EEF0E6] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Heading */}
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
            A little something delicious
          </p>

          <h2 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            Explore menu items
          </h2>

          <p className="mt-3 text-sm text-[#858876]">
            Discover meals available from campus canteens.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid gap-7 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-3xl border border-[#E5E5D9] bg-white"
              >
                <div className="h-56 animate-pulse bg-[#E5E8DC]" />

                <div className="space-y-3 p-6">
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[#E5E8DC]" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-[#E5E8DC]" />
                  <div className="h-5 w-1/3 animate-pulse rounded bg-[#E5E8DC]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="rounded-3xl border border-red-200 bg-white px-6 py-12 text-center">
            <h3 className="font-heading text-2xl font-semibold text-[#303522]">
              Unable to load menu items
            </h3>

            <p className="mt-2 text-sm text-[#858876]">{error}</p>

            <Link
              href="/canteens"
              className="mt-5 inline-block text-sm font-bold text-[#52643D]"
            >
              Browse canteens →
            </Link>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && meals.length === 0 && (
          <div className="rounded-3xl border border-[#E5E5D9] bg-white px-6 py-12 text-center">
            <span className="text-4xl">🍽️</span>

            <h3 className="mt-4 font-heading text-2xl font-semibold text-[#303522]">
              No menu items available yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#858876]">
              Menu items will appear here once campus canteens have added
              their available meals.
            </p>

            <Link
              href="/canteens"
              className="mt-5 inline-block text-sm font-bold text-[#52643D]"
            >
              Explore canteens →
            </Link>
          </div>
        )}

        {/* Actual Menu Items */}
        {!isLoading && !error && meals.length > 0 && (
          <div className="grid gap-7 md:grid-cols-3">
            {meals.map((meal) => (
              <Link
                key={`${meal.canteenId}-${meal.id}`}
                href={`/canteens/${meal.canteenId}`}
                className="group overflow-hidden rounded-3xl border border-[#E5E5D9] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-56 overflow-hidden bg-[#E5E8DC]">
                  <div
                    className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{
                      backgroundImage: `url('${meal.image_url || meal.image || FALLBACK_IMAGE}')`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <p className="truncate text-xs text-[#858876]">
                      {meal.canteenName}
                    </p>

                    <h3 className="mt-1 font-heading text-2xl font-semibold">
                      {meal.name}
                    </h3>

                    <p className="mt-3 text-lg font-extrabold text-[#52643D]">
                      ₱{(meal.price_centavos / 100).toFixed(2)}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#52643D] text-xl text-white transition group-hover:bg-[#718653]"
                  >
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
