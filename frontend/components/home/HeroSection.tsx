
export default function HeroSection() {
  return (
    <section
      id="home"
      className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24 lg:px-10"
    >
      {/* Left Content */}
      <div className="max-w-xl">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#DCE3CF] bg-[#EEF1E6] px-4 py-2 text-xs font-bold tracking-wide text-[#52643D]">
          <span>✦</span>
          YOUR CAMPUS FOOD COMPANION
        </div>

        <h1 className="font-heading text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
          Good food,
          <br />
          <span className="italic text-[#718653]">great days.</span>
        </h1>

        <p className="mt-6 max-w-md text-base leading-8 text-[#777B69]">
          Your favorite campus meals, just a few clicks away. Discover
          canteens, explore delicious food, and enjoy convenient ordering
          without missing a moment of your day.
        </p>

        <div className="mt-9 flex flex-wrap gap-4">
          <a
            href="#canteens"
            className="rounded-full bg-[#52643D] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:-translate-y-1 hover:bg-[#3F5030]"
          >
            Explore Canteens <span className="ml-2">→</span>
          </a>

          <a
            href="#how-it-works"
            className="rounded-full border border-[#D9DCCF] bg-white px-7 py-4 text-sm font-bold text-[#52643D] transition hover:bg-[#F0F1E9]"
          >
            How It Works
          </a>
        </div>

        {/* Highlights */}
        <div className="mt-12 flex items-center gap-8 border-t border-[#E4E3D8] pt-7">
          <div>
            <p className="font-heading text-3xl font-bold">Easy</p>
            <p className="mt-1 text-xs text-[#858876]">Food discovery</p>
          </div>

          <div className="h-10 w-px bg-[#DFE0D5]" />

          <div>
            <p className="font-heading text-3xl font-bold">Quick</p>
            <p className="mt-1 text-xs text-[#858876]">Online ordering</p>
          </div>

          <div className="h-10 w-px bg-[#DFE0D5]" />

          <div>
            <p className="font-heading text-3xl font-bold">Local</p>
            <p className="mt-1 text-xs text-[#858876]">Campus canteens</p>
          </div>
        </div>
      </div>

      {/* Right Image */}
      <div className="relative mx-auto w-full max-w-xl">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#E4DFB5]/60 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#C3CC9B]/50 blur-2xl" />

        <div
          className="relative h-[390px] overflow-hidden rounded-[2rem] bg-cover bg-center shadow-2xl shadow-[#52643D]/15 sm:h-[480px]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&q=90')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#202817]/70 via-transparent to-transparent" />

          {/* Image Headline */}
          <div className="absolute bottom-7 left-7 right-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E4DFB5]">
              Made for campus life
            </p>

            <p className="mt-2 font-heading text-4xl font-semibold">
              Your next favorite meal awaits.
            </p>
          </div>
        </div>

        {/* Floating Fresh Choices Card - Moved to Top Left */}
        <div className="absolute -top-6 -left-4 rounded-2xl border border-[#E9E8DB] bg-white p-4 shadow-xl sm:-left-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF1E6] text-xl">
              🥗
            </span>

            <div>
              <p className="text-sm font-bold">Fresh choices</p>
              <p className="mt-1 text-xs text-[#858876]">
                Right around campus
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
