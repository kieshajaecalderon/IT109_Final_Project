
import Link from "next/link";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { apiRequest } from "@/lib/api/client";

export const instant = false;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85";

type Canteen = {
  id: number | string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  cover_image_url?: string | null;
};

type MenuItemFromApi = {
  id: number | string;
  name: string;
  description?: string | null;
  image_url?: string | null;
  price_centavos: number;
  is_available: boolean;
  preparation_time_minutes?: number | null;
};

type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
};

type CanteenResponse = {
  message: string;
  data: Canteen;
};

type MenuItemsResponse = {
  message: string;
  canteen: {
    id: number | string;
    name: string;
  };
  data: {
    data: MenuItemFromApi[];
    total: number;
    current_page: number;
    last_page: number;
  };
};

type CanteenMenuPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CanteenMenuPage({
  params,
}: CanteenMenuPageProps) {
  const { id } = await params;

  let canteen: Canteen | null = null;
  let menuItems: MenuItem[] = [];
  let canteenError = false;
  let menuError = false;

  // Load the actual canteen from the backend.
  try {
    const response = await apiRequest<CanteenResponse>(
      `/canteens/${id}`,
      {
        cache: "no-store",
      }
    );

    canteen = response.data ?? null;
  } catch (error) {
    console.error("Failed to load canteen:", error);
    canteenError = true;
  }

  // Handle unavailable canteen information.
  if (canteenError || !canteen) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F8F7F0] px-6 text-center text-[#303522]">
        <h1 className="font-heading text-4xl font-semibold">
          {canteenError
            ? "Unable to Load Canteen"
            : "Canteen Not Found"}
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-[#858876]">
          {canteenError
            ? "We couldn't retrieve this canteen's information. Please check your connection and try again."
            : "We couldn't find this canteen. Please return to the canteen list and choose an available canteen."}
        </p>

        <Link
          href="/canteens"
          className="mt-6 rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
        >
          Back to Canteens
        </Link>
      </main>
    );
  }

  // Load actual menu items from the backend.
  try {
    const response = await apiRequest<MenuItemsResponse>(
      `/canteens/${id}/menu-items`,
      {
        cache: "no-store",
      }
    );

    menuItems = (response.data?.data ?? [])
      .filter((item) => item.is_available)
      .map((item) => ({
        id: Number(item.id),
        name: item.name,
        description:
          item.description ||
          "Enjoy this item from our campus canteen.",
        price: item.price_centavos / 100,
        category: "Menu Item",
        image: item.image_url || FALLBACK_IMAGE,
      }));
  } catch (error) {
    console.error("Failed to load canteen menu:", error);
    menuError = true;
  }

  const canteenImage =
    canteen.cover_image_url || canteen.logo_url || FALLBACK_IMAGE;

  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#303522]">
      {/* Canteen Profile */}
      <section className="px-6 pb-12 pt-14 lg:px-10 lg:pt-20">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/canteens"
            className="text-sm font-bold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Canteens
          </Link>

          <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-[#E9E7DC] bg-white md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 md:p-12">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#718653]">
                Campus food destination
              </p>

              <h1 className="mt-4 font-heading text-4xl font-semibold sm:text-5xl">
                {canteen.name}
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#858876]">
                {canteen.description ||
                  "Discover meals and refreshments available at this campus food spot."}
              </p>

              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#718653]">
                Your campus food destination
              </p>
            </div>

            <div className="h-64 md:h-full md:min-h-80">
              <img
                src={canteenImage}
                alt={canteen.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#718653]">
              Made for your cravings
            </p>

            <h2 className="mt-2 font-heading text-4xl font-semibold">
              Our Menu
            </h2>

            <p className="mt-2 text-sm text-[#858876]">
              Discover the available food and refreshments at this canteen.
            </p>
          </div>

          {menuError ? (
            <div className="rounded-2xl border border-[#E9E7DC] bg-white px-6 py-16 text-center">
              <h3 className="font-heading text-2xl font-semibold">
                Unable to Load Menu
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#858876]">
                We couldn't retrieve the menu items right now. Please try
                again later.
              </p>
            </div>
          ) : menuItems.length === 0 ? (
            <div className="rounded-2xl border border-[#E9E7DC] bg-white px-6 py-16 text-center">
              <h3 className="font-heading text-2xl font-semibold">
                No Menu Items Available Yet
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#858876]">
                This canteen has no available menu items at the moment.
                Please check again later.
              </p>
            </div>
          ) : (
            <div>
              <h3 className="mb-6 font-heading text-3xl font-semibold">
                Available Menu Items
              </h3>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {menuItems.map((item) => (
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

                        <AddToCartButton
                          item={item}
                          canteenId={id}
                          canteenName={canteen.name}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
