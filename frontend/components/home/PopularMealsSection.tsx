
const meals = [
  {
    name: "Chicken Rice Bowl",
    canteen: "The Campus Kitchen",
    price: "₱89.00",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&q=85",
  },
  {
    name: "Fresh Garden Salad",
    canteen: "Green Bowl Café",
    price: "₱75.00",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&q=85",
  },
  {
    name: "Classic Pizza",
    canteen: "Daily Cravings",
    price: "₱99.00",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=85",
  },
];

export default function PopularMealsSection() {
  return (
    <section id="meals" className="bg-[#EEF0E6] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Heading */}
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
            A little something delicious
          </p>

          <h2 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
            Popular picks
          </h2>

          <p className="mt-3 text-sm text-[#858876]">
            Some delicious ideas for your next campus meal.
          </p>
        </div>

        {/* Meal Cards */}
        <div className="grid gap-7 md:grid-cols-3">
          {meals.map((meal) => (
            <article
              key={meal.name}
              className="overflow-hidden rounded-3xl border border-[#E5E5D9] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              {/* Meal Image */}
              <div
                className="h-56 bg-cover bg-center"
                style={{
                  backgroundImage: `url('${meal.image}')`,
                }}
              />

              {/* Meal Details */}
              <div className="flex items-center justify-between gap-4 p-6">
                <div>
                  <p className="text-xs text-[#858876]">
                    {meal.canteen}
                  </p>

                  <h3 className="mt-1 font-heading text-2xl font-semibold">
                    {meal.name}
                  </h3>

                  <p className="mt-3 text-lg font-extrabold text-[#52643D]">
                    {meal.price}
                  </p>
                </div>

                <a
                  href="/login"
                  aria-label={`Order ${meal.name}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#52643D] text-xl text-white transition hover:bg-[#718653]"
                >
                  +
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
