
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E3D8] bg-[#F8F7F0]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 sm:flex-row lg:px-10">
        <Link
          href="/"
          className="font-heading text-2xl font-semibold tracking-tight text-[#303522]"
        >
          Canteen<span className="text-[#718653]">Hub</span>
        </Link>

        <p className="text-xs text-[#858876]">
          © 2026 CanteenHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
