
const canteens = [
  {
    name: "The Campus Kitchen",
    type: "Filipino Meals",
    time: "10–15 min",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
  },
  {
    name: "Green Bowl Café",
    type: "Healthy Food",
    time: "10–20 min",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&q=85",
  },
  {
    name: "Daily Cravings",
    type: "Snacks & Drinks",
    time: "5–15 min",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=85",
  },
];

export default function CanteenSection() {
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

        <a
          href="/canteens"
          className="text-sm font-bold text-[#52643D] transition hover:text-[#718653]"
        >
          View all canteens →
        </a>
      </div>

      {/* Canteen Cards */}
      <div className="grid gap-7 md:grid-cols-3">
        {canteens.map((canteen) => (
          <article
            key={canteen.name}
            className="group overflow-hidden rounded-3xl border border-[#E9E7DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#52643D]/10"
          >
            {/* Canteen Image */}
            <div
              className="h-56 bg-cover bg-center transition duration-500 group-hover:scale-105"
              style={{
                backgroundImage: `url('${canteen.image}')`,
              }}
            />

            {/* Canteen Details */}
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#EEF1E6] px-3 py-1.5 text-xs font-bold text-[#52643D]">
                  {canteen.type}
                </span>

                <span className="text-xs text-[#858876]">
                  ◷ {canteen.time}
                </span>
              </div>

              <h3 className="mt-4 font-heading text-2xl font-semibold">
                {canteen.name}
              </h3>

              <a
                href="/canteens"
                className="mt-5 inline-block text-sm font-bold text-[#718653] hover:text-[#52643D]"
              >
                Explore menu →
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
