
import Link from "next/link";

export default function CallToActionSection() {
  return (
    <section className="px-6 pb-20 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 overflow-hidden rounded-[2rem] bg-[#52643D] px-8 py-14 text-center text-white md:flex-row md:px-16 md:text-left">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DCE5CC]">
            Your next meal is waiting
          </p>

          <h2 className="mt-3 max-w-xl font-heading text-4xl font-semibold sm:text-5xl">
            Make your campus days a little more delicious.
          </h2>
        </div>

        <Link
          href="/register"
          className="shrink-0 rounded-full bg-[#FBE8CE] px-8 py-4 text-sm font-extrabold text-[#52643D] transition hover:-translate-y-1 hover:bg-white"
        >
          Join CanteenHub →
        </Link>
      </div>
    </section>
  );
}
