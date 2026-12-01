
const steps = [
  {
    number: "01",
    icon: "🔎",
    title: "Discover",
    description:
      "Browse campus canteens and explore the meals they have to offer.",
  },
  {
    number: "02",
    icon: "🛒",
    title: "Order",
    description:
      "Choose your favorites and place your order conveniently online.",
  },
  {
    number: "03",
    icon: "🍱",
    title: "Enjoy",
    description:
      "Follow your order and enjoy your food when it's ready.",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-6 py-20 lg:px-10"
    >
      {/* Section Heading */}
      <div className="mx-auto mb-14 max-w-xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
          Simple as one, two, three
        </p>

        <h2 className="mt-2 font-heading text-4xl font-semibold sm:text-5xl">
          How CanteenHub works
        </h2>

        <p className="mt-4 text-sm leading-7 text-[#858876]">
          Good food shouldn't be complicated. Find your meal and enjoy a
          smoother campus food experience.
        </p>
      </div>

      {/* Steps */}
      <div className="grid gap-10 md:grid-cols-3">
        {steps.map((step) => (
          <div key={step.number} className="text-center">
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E8ECDD] text-4xl">
              {step.icon}

              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#52643D] text-xs font-bold text-white">
                {step.number}
              </span>
            </div>

            <h3 className="mt-6 font-heading text-3xl font-semibold">
              {step.title}
            </h3>

            <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#858876]">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
