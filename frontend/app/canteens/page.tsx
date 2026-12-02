
const canteens = [
  {
    id: "1",
    name: "Canteen in EDUC",
    category: "Rice Meals",
    description:
      "A convenient campus food stop for students looking for satisfying everyday meals.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
  },
  {
    id: "2",
    name: "Canteen in CAA",
    category: "Rice Meals",
    description:
      "Enjoy filling rice meals and familiar Filipino food favorites between classes.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
  },
  {
    id: "3",
    name: "Canteen in Batok Hall",
    category: "Rice Meals",
    description:
      "Your campus stop for affordable-style meals, snacks, and refreshments.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
  },
  {
    id: "4",
    name: "Boffo",
    category: "Rice Meals",
    description:
      "Discover satisfying meal options and familiar favorites for your school day.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
  },
  {
    id: "5",
    name: "BBC",
    category: "Rice Meals",
    description:
      "Grab a filling meal or a quick bite whenever you need a break.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
  },
  {
    id: "6",
    name: "Canteen in KH – Left Side",
    category: "Rice Meals",
    description:
      "A convenient food stop for everyday rice meals and student favorites.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
  },
  {
    id: "7",
    name: "Canteen in KH – Right Side",
    category: "Rice Meals",
    description:
      "Find a satisfying meal and refreshments during your campus day.",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&q=85",
  },
  {
    id: "8",
    name: "Canteen in KH – Back Side",
    category: "Rice Meals",
    description:
      "Enjoy convenient food choices for lunch, snacks, and quick breaks.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
  },
  {
    id: "9",
    name: "Canteen in Hiraya",
    category: "Rice Meals",
    description:
      "A campus food destination for everyday meals and familiar Filipino favorites.",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&q=85",
  },
];

export default function CanteensPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#303522]">
      {/* Page Heading */}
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

            <a
              href="/"
              className="w-fit rounded-full border border-[#D9DDCE] px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#E9EDDF]"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </section>

      {/* Canteen Cards */}
      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-3xl font-semibold">
                Available Canteens
              </h2>
              <p className="mt-1 text-sm text-[#858876]">
                Explore the food spots around campus.
              </p>
            </div>

            <span className="rounded-full bg-[#E9EDDF] px-4 py-2 text-xs font-bold text-[#52643D]">
              {canteens.length} Canteens
            </span>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {canteens.map((canteen) => (
              <article
                key={canteen.id}
                className="group overflow-hidden rounded-[1.5rem] border border-[#E9E7DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#303522]/5"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={canteen.image}
                    alt={`${canteen.name} food`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-[#F8F7F0] px-4 py-2 text-xs font-bold text-[#52643D]">
                    {canteen.category}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-heading text-2xl font-semibold">
                    {canteen.name}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-[#858876]">
                    {canteen.description}
                  </p>

                  <a
                    href={`/canteens/${canteen.id}`}
                    className="mt-6 flex w-full items-center justify-center rounded-full bg-[#52643D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
                  >
                    Explore Menu →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
