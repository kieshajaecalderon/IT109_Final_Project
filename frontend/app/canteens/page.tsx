
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";

type Canteen = {
  id: number | string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  cover_image_url?: string | null;
  category?: {
    id: number;
    name: string;
  } | null;
};

type CanteensResponse = {
  message: string;
  data: {
    data: Canteen[];
    total: number;
    current_page: number;
    last_page: number;
  };
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85";

export default function CanteensPage() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCanteens = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const response = await apiRequest<CanteensResponse>("/canteens", {
          cache: "no-store",
        });

        if (isMounted) {
          setCanteens(response.data?.data ?? []);
        }
      } catch (error) {
        console.error("Failed to load canteens:", error);

        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCanteens();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#303522]">
      <section className="px-6 pb-12 pt-16 lg:px-10 lg:pt-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#718653]">
            Discover campus food
          </p>

          <div className="mt-4 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="font-heading text-5xl font-semibold tracking-tight sm:text-6xl">
                Explore Canteens
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#777A6A] sm:text-base">
                Find your favorite campus food spots and discover delicious
                meals for your busy student days.
              </p>
            </div>

            <Link
              href="/"
              className="w-fit rounded-full border border-[#D9DDCE] px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#E9EDDF]"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-semibold">
                Available Canteens
              </h2>

              <p className="mt-1 text-sm text-[#858876]">
                Explore the food spots around campus.
              </p>
            </div>

            <span className="rounded-full bg-[#E9EDDF] px-4 py-2 text-xs font-bold text-[#52643D]">
              {isLoading
                ? "Loading..."
                : hasError
                  ? "— Canteens"
                  : `${canteens.length} Canteens`}
            </span>
          </div>

          {isLoading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-[1.5rem] border border-[#E9E7DC] bg-white"
                >
                  <div className="h-56 animate-pulse bg-[#E9EDDF]" />

                  <div className="space-y-4 p-6">
                    <div className="h-6 w-2/3 animate-pulse rounded bg-[#E9EDDF]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#E9EDDF]" />
                    <div className="h-10 w-full animate-pulse rounded-full bg-[#E9EDDF]" />
                  </div>
                </div>
              ))}
            </div>
          ) : hasError ? (
            <div className="rounded-2xl border border-[#E5E5D9] bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-bold">
                Unable to Load Canteens
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
                We couldn't retrieve the canteen information right now.
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
              >
                Try Again
              </button>
            </div>
          ) : canteens.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8DCCB] bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-bold">
                No Canteens Available
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#77796D]">
                There are currently no registered canteens available.
                Please check back later for campus food options.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {canteens.map((canteen) => (
                <article
                  key={canteen.id}
                  className="group overflow-hidden rounded-[1.5rem] border border-[#E9E7DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#303522]/5"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={
                        canteen.cover_image_url ||
                        canteen.logo_url ||
                        FALLBACK_IMAGE
                      }
                      alt={`${canteen.name} food`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-4 top-4 rounded-full bg-[#F8F7F0] px-4 py-2 text-xs font-bold text-[#52643D]">
                      {canteen.category?.name || "Canteen"}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="font-heading text-2xl font-semibold">
                      {canteen.name}
                    </h3>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-[#858876]">
                      {canteen.description ||
                        "Discover meals and refreshments available at this campus food spot."}
                    </p>

                    <Link
                      href={`/canteens/${canteen.id}`}
                      className="mt-6 flex w-full items-center justify-center rounded-full bg-[#52643D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
                    >
                      Explore Menu →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
