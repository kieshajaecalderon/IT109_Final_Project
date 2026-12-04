
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api/client";

type Canteen = {
  id: number;
  name: string;
  description?: string | null;
  image_url?: string | null;
  image?: string | null;
  category?: string | null;
  type?: string | null;
};

type CanteensResponse = {
  data?: Canteen[];
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85";

export default function CanteenSection() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCanteens = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await apiRequest<CanteensResponse>("/canteens", {
          cache: "no-store",
        });

        if (isMounted) {
          setCanteens(Array.isArray(response.data) ? response.data.slice(0, 3) : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load canteens right now."
          );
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
    <section
      id="canteens"
      className="mx-auto max-w-7xl px-6 py-20 lg:px-10"
    >
      {/* Section Heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
            Discover local favorites
          </p>

          <h2 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            Explore canteens
          </h2>

          <p className="mt-3 text-sm text-[#858876]">
            Get to know the food spots around your campus.
          </p>
        </div>

        <Link
          href="/canteens"
          className="text-sm font-bold text-[#52643D] transition hover:text-[#718653]"
        >
          View all canteens →
        </Link>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-7 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-3xl border border-[#E9E7DC] bg-white"
            >
              <div className="h-56 animate-pulse bg-[#EAECE2]" />
              <div className="space-y-4 p-6">
                <div className="h-4 w-1/3 animate-pulse rounded bg-[#EAECE2]" />
                <div className="h-6 w-2/3 animate-pulse rounded bg-[#EAECE2]" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-[#EAECE2]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
          <h3 className="font-heading text-2xl font-semibold text-[#303522]">
            Unable to load canteens
          </h3>
          <p className="mt-2 text-sm text-[#777B6C]">{error}</p>
          <Link
            href="/canteens"
            className="mt-5 inline-block text-sm font-bold text-[#52643D] hover:text-[#718653]"
          >
            Visit canteen directory →
          </Link>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && canteens.length === 0 && (
        <div className="rounded-3xl border border-[#E9E7DC] bg-white px-6 py-12 text-center">
          <span className="text-4xl">🍽️</span>
          <h3 className="mt-4 font-heading text-2xl font-semibold text-[#303522]">
            No canteens available yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#858876]">
            Campus canteens will appear here once they have been registered
            and made available.
          </p>
          <Link
            href="/canteens"
            className="mt-5 inline-block text-sm font-bold text-[#52643D] hover:text-[#718653]"
          >
            Browse canteen directory →
          </Link>
        </div>
      )}

      {/* Actual Canteen Cards */}
      {!isLoading && !error && canteens.length > 0 && (
        <div className="grid gap-7 md:grid-cols-3">
          {canteens.map((canteen) => (
            <Link
              key={canteen.id}
              href={`/canteens/${canteen.id}`}
              className="group overflow-hidden rounded-3xl border border-[#E9E7DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#52643D]/10"
            >
              {/* Canteen Image */}
              <div className="h-56 overflow-hidden bg-[#EEF1E6]">
                <div
                  className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-105"
                  style={{
                    backgroundImage: `url('${canteen.image_url || canteen.image || FALLBACK_IMAGE}')`,
                  }}
                />
              </div>

              {/* Canteen Details */}
              <div className="p-6">
                <span className="inline-block rounded-full bg-[#EEF1E6] px-3 py-1.5 text-xs font-bold text-[#52643D]">
                  {canteen.category || canteen.type || "Campus Canteen"}
                </span>

                <h3 className="mt-4 font-heading text-2xl font-semibold text-[#303522]">
                  {canteen.name}
                </h3>

                {canteen.description && (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#858876]">
                    {canteen.description}
                  </p>
                )}

                <span className="mt-5 inline-block text-sm font-bold text-[#718653] transition group-hover:text-[#52643D]">
                  Explore menu →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
