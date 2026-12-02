
"use client";

import { useState } from "react";
import Link from "next/link";

type DeliveryJob = {
  id: string;
  orderId: string;
  canteen: string;
  customer: string;
  destination: string;
  items: string[];
  deliveryFee: number;
  instructions: string;
};

const initialJobs: DeliveryJob[] = [
  {
    id: "JOB-001",
    orderId: "CH-2026-021",
    canteen: "Canteen in EDUC",
    customer: "Juan Dela Cruz",
    destination: "Caraga State University - Main Campus",
    items: ["Chicken Ala King with Rice", "Juice"],
    deliveryFee: 25,
    instructions: "Please handle the drinks carefully.",
  },
  {
    id: "JOB-002",
    orderId: "CH-2026-022",
    canteen: "Boffo",
    customer: "Maria Santos",
    destination: "Student Dormitory",
    items: ["Cheeseburger", "Soft Drinks"],
    deliveryFee: 30,
    instructions: "Please call upon arrival.",
  },
  {
    id: "JOB-003",
    orderId: "CH-2026-023",
    canteen: "Canteen in KH - Left Side",
    customer: "Pedro Reyes",
    destination: "College Building",
    items: ["Pork Adobo with Rice"],
    deliveryFee: 20,
    instructions: "No special instructions.",
  },
  {
    id: "JOB-004",
    orderId: "CH-2026-024",
    canteen: "Canteen in BBC",
    customer: "Ana Garcia",
    destination: "University Library",
    items: ["Steamed Siomai", "Bottled Water"],
    deliveryFee: 25,
    instructions: "Please deliver as soon as possible.",
  },
];

export default function RunnerJobsPage() {
  const [jobs, setJobs] = useState(initialJobs);
  const [acceptedJobs, setAcceptedJobs] = useState<string[]>([]);

  const handleAcceptJob = (jobId: string) => {
    setAcceptedJobs((current) => [...current, jobId]);
    setJobs((current) => current.filter((job) => job.id !== jobId));
  };

  const totalEarnings = jobs.reduce(
    (total, job) => total + job.deliveryFee,
    0
  );

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-10 text-[#303522] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/runner"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#718653] hover:text-[#52643D]"
          >
            ← Back to Runner Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#718653]">
                Runner Portal
              </p>
              <h1 className="font-serif text-4xl font-bold sm:text-5xl">
                Available Delivery Jobs
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777B68]">
                Browse available orders and accept a delivery job that you can
                complete.
              </p>
            </div>

            <Link
              href="/runner/deliveries"
              className="w-fit rounded-full border border-[#9AB17A] px-5 py-3 text-sm font-semibold text-[#52643D] transition hover:bg-[#E4DFB5]"
            >
              My Deliveries →
            </Link>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5">
            <p className="text-sm text-[#777B68]">Available Jobs</p>
            <p className="mt-2 text-3xl font-bold">{jobs.length}</p>
          </div>

          <div className="rounded-2xl border border-[#E8E6D9] bg-white p-5">
            <p className="text-sm text-[#777B68]">
              Potential Delivery Fees
            </p>
            <p className="mt-2 text-3xl font-bold text-[#52643D]">
              ₱{totalEarnings.toLocaleString("en-PH")}
            </p>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E6D9] bg-white px-6 py-16 text-center">
            <div className="mb-4 text-5xl">📦</div>
            <h2 className="font-serif text-2xl font-bold">
              No Available Jobs
            </h2>
            <p className="mt-2 text-sm text-[#777B68]">
              You have accepted all the available sample delivery jobs.
            </p>
            <Link
              href="/runner/deliveries"
              className="mt-6 inline-block rounded-full bg-[#52643D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#718653]"
            >
              View My Deliveries
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#718653]">
                      {job.id}
                    </p>
                    <h2 className="mt-1 text-lg font-bold">{job.orderId}</h2>
                    <p className="mt-1 text-sm text-[#777B68]">
                      {job.canteen}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#EAF0E2] px-3 py-1.5 text-xs font-semibold text-[#52643D]">
                    Available
                  </span>
                </div>

                <div className="space-y-4 border-y border-[#EEEDE5] py-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Customer
                    </p>
                    <p className="mt-1 font-semibold">{job.customer}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Destination
                    </p>
                    <p className="mt-1 text-sm">{job.destination}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Order Items
                    </p>
                    <ul className="mt-2 space-y-1">
                      {job.items.map((item) => (
                        <li key={item} className="text-sm text-[#626653]">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#929582]">
                      Delivery Instructions
                    </p>
                    <p className="mt-1 text-sm text-[#626653]">
                      {job.instructions}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#777B68]">Delivery Fee</p>
                    <p className="text-2xl font-bold text-[#52643D]">
                      ₱{job.deliveryFee}
                    </p>
                  </div>

                  <button
                    onClick={() => handleAcceptJob(job.id)}
                    className="rounded-full bg-[#52643D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718653]"
                  >
                    Accept Job
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {acceptedJobs.length > 0 && (
          <div className="mt-8 rounded-2xl border border-[#DCE5D1] bg-[#EEF3E8] p-5">
            <p className="font-semibold text-[#52643D]">
              {acceptedJobs.length} job(s) accepted successfully.
            </p>
            <p className="mt-1 text-sm text-[#626653]">
              These accepted jobs are recorded in this page's temporary state.
              They are not saved to the backend.
            </p>
            <Link
              href="/runner/deliveries"
              className="mt-3 inline-block text-sm font-bold text-[#52643D] underline"
            >
              Go to My Deliveries →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
