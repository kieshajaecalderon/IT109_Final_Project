
const categories = [
  {
    name: "Rice Meals",
    icon: "🍚",
    description: "Filling everyday favorites",
  },
  {
    name: "Snacks",
    icon: "🥪",
    description: "Quick bites between classes",
  },
  {
    name: "Drinks",
    icon: "🧋",
    description: "Refresh and recharge",
  },
  {
    name: "Desserts",
    icon: "🍰",
    description: "Something sweet to enjoy",
  },
];

export default function CategorySection() {
  return (
    <section className="border-y border-[#EAE8DC] bg-[#F1F0E7] py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
              Find your cravings
            </p>

            <h2 className="mt-2 font-heading text-4xl font-semibold">
              What are you in the mood for?
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-[#858876]">
            From satisfying meals to little treats, there's something for
            every craving.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((category) => (
            <a
              key={category.name}
              href="#meals"
              className="group rounded-2xl border border-[#E5E3D7] bg-[#FBFAF5] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C3CC9B] hover:shadow-lg hover:shadow-[#52643D]/5"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF0E4] text-3xl transition group-hover:bg-[#E4DFB5]">
                {category.icon}
              </span>

              <h3 className="mt-5 font-heading text-2xl font-semibold">
                {category.name}
              </h3>

              <p className="mt-1 text-xs text-[#858876]">
                {category.description}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
