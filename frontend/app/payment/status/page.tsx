import Link from "next/link";

export default function PaymentStatusPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F7F0] px-4 py-12 text-[#303522]">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">
          Payment Return Received
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#77796D]">
          Thank you for using CanteenHub. Your payment status is being
          verified. Please check your order history for the latest update.
        </p>

        <Link
          href="/orders"
          className="mt-7 inline-block rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#718653]"
        >
          View My Orders
        </Link>

        <div className="mt-4">
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[#718653] hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
