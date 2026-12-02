
import AddToCartButton from "@/components/cart/AddToCartButton";

// Allow this dynamic route to use blocking rendering
export const instant = false;

const canteenData: Record<
  string,
  {
    name: string;
    description: string;
    image: string;
  }
> = {
  "1": {
    name: "Canteen in EDUC",
    description:
      "Enjoy affordable-style meals, snacks, and refreshments for your campus day.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&q=85",
  },
  "2": {
    name: "Canteen in CAA",
    description:
      "Find satisfying Filipino meals and quick snacks between classes.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200&q=85",
  },
  "3": {
    name: "Canteen in Batok Hall",
    description:
      "Your convenient campus stop for everyday meals and refreshments.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&q=85",
  },
  "4": {
    name: "Boffo",
    description:
      "Enjoy filling meals, tasty snacks, and refreshing drinks.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200&q=85",
  },
  "5": {
    name: "BBC",
    description:
      "Discover familiar food favorites for your everyday campus cravings.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&q=85",
  },
  "6": {
    name: "Canteen in KH – Left Side",
    description:
      "Grab a satisfying meal or a quick snack during your school day.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&q=85",
  },
  "7": {
    name: "Canteen in KH – Right Side",
    description:
      "Enjoy convenient meals and refreshments while on campus.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200&q=85",
  },
  "8": {
    name: "Canteen in KH – Back Side",
    description:
      "A convenient place for rice meals, snacks, and drinks.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&q=85",
  },
  "9": {
    name: "Canteen in Hiraya",
    description:
      "Find your favorite everyday meals and quick campus snacks.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&q=85",
  },
};

const menuItems = [
  {
    id: 1,
    name: "Chicken Ala King with Rice",
    description: "Creamy chicken ala king served with steamed rice.",
    price: 85,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=85",
  },
  {
    id: 2,
    name: "Pork Adobo with Rice",
    description: "Filipino-style pork adobo served with rice.",
    price: 85,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=85",
  },
  {
    id: 3,
    name: "Fried Chicken with Rice",
    description: "Crispy fried chicken with a serving of steamed rice.",
    price: 90,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=800&q=85",
  },
  {
    id: 4,
    name: "Pork Chop with Rice",
    description: "Savory fried pork chop served with rice.",
    price: 90,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=85",
  },
  {
    id: 5,
    name: "Hotdog with Rice",
    description: "Pan-fried hotdog served with rice and sauce.",
    price: 65,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=85",
  },
  {
    id: 6,
    name: "Siomai Rice",
    description: "Steamed siomai served with rice and chili garlic sauce.",
    price: 55,
    category: "Rice Meals",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=85",
  },
  {
    id: 7,
    name: "Steamed Siomai",
    description: "Juicy steamed siomai served with dipping sauce.",
    price: 35,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=85",
  },
  {
    id: 8,
    name: "Fried Siomai",
    description: "Crispy fried siomai with a flavorful dipping sauce.",
    price: 40,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=85",
  },
  {
    id: 9,
    name: "Regular Burger",
    description: "A classic burger with a savory patty and fresh bun.",
    price: 40,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=85",
  },
  {
    id: 10,
    name: "Cheeseburger",
    description: "A classic burger topped with melted cheese.",
    price: 50,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=85",
  },
  {
    id: 11,
    name: "Puto",
    description: "Soft and fluffy Filipino steamed rice cake.",
    price: 15,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=85",
  },
  {
    id: 12,
    name: "Assorted Biscuits",
    description: "A selection of biscuits and packaged snacks.",
    price: 10,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=85",
  },
  {
    id: 13,
    name: "Juice",
    description: "A refreshing fruit-flavored juice drink.",
    price: 20,
    category: "Drinks",
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=800&q=85",
  },
  {
    id: 14,
    name: "Bottled Water",
    description: "Chilled bottled drinking water.",
    price: 15,
    category: "Drinks",
    image:
      "https://images.unsplash.com/photo-1564419320461-6870880221ad?w=800&q=85",
  },
  {
    id: 15,
    name: "Soft Drinks",
    description: "Cold and refreshing carbonated soft drinks.",
    price: 25,
    category: "Drinks",
    image:
      "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800&q=85",
  },
];

type CanteenMenuPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CanteenMenuPage({
  params,
}: CanteenMenuPageProps) {
  const { id } = await params;
  const canteen = canteenData[id];

  if (!canteen) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F8F7F0] px-6 text-center text-[#303522]">
        <h1 className="font-heading text-4xl font-semibold">
          Canteen Not Found
        </h1>

        <p className="mt-3 text-sm text-[#858876]">
          Sorry, we couldn&apos;t find the canteen you&apos;re looking for.
        </p>

        <a
          href="/canteens"
          className="mt-6 rounded-full bg-[#52643D] px-6 py-3 text-sm font-bold text-white"
        >
          Back to Canteens
        </a>
      </main>
    );
  }

  const categories = ["All", "Rice Meals", "Snacks", "Drinks"];

  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#303522]">
      {/* Canteen Profile */}
      <section className="px-6 pb-12 pt-14 lg:px-10 lg:pt-20">
        <div className="mx-auto max-w-7xl">
          <a
            href="/canteens"
            className="text-sm font-bold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Canteens
          </a>

          <div className="mt-7 grid overflow-hidden rounded-[2rem] bg-[#E9EDDF] md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <span className="w-fit rounded-full bg-white px-4 py-2 text-xs font-bold text-[#52643D]">
                Campus Canteen
              </span>

              <h1 className="mt-5 font-heading text-4xl font-semibold sm:text-5xl">
                {canteen.name}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-7 text-[#777A6A]">
                {canteen.description}
              </p>

              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#718653]">
                Your campus food destination
              </p>
            </div>

            <div className="h-64 md:h-full md:min-h-80">
              <img
                src={canteen.image}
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
              Discover rice meals, snacks, and drinks available at this canteen.
            </p>
          </div>

          {categories.map((category) => {
            const filteredItems =
              category === "All"
                ? menuItems
                : menuItems.filter((item) => item.category === category);

            if (category === "All") return null;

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
            );
          })}
        </div>
      </section>
    </main>
  );
}
