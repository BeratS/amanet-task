import {
  ArrowRight,
  Check,
  CircleHelp,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Welcome | Amanet Insurance Service",
};

const nextSteps = [
  {
    number: "01",
    title: "Explore the conversation feed",
    description:
      "Browse fictional examples organized around four meaningful life events.",
    icon: Heart,
  },
  {
    number: "02",
    title: "Learn about our services",
    description:
      "Open a service guide for clear, general information about life insurance considerations.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Prepare a thoughtful reply",
    description:
      "Choose a conversation to open the AI assistant. Review every draft before using it.",
    icon: Sparkles,
  },
];

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 py-4 text-slate-900 sm:px-6 flex flex-col justify-center items-center">
      <div className="mx-auto w-full max-w-3xl">
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_50px_-30px_rgba(15,23,42,0.28)]">
          <div className="bg-gradient-to-br from-emerald-50 via-white to-[#f2f5ef] px-6 py-9 sm:px-10 sm:py-12">
            <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-900/5">
              <Heart size={22} />
            </span>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
              Welcome to Amanet
            </p>
            <h1 className="mt-3 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-slate-900 sm:text-4xl">
              A more thoughtful way to start a conversation.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">
              Your workspace brings life-event conversations, service guidance, and careful AI drafting together in one place.
            </p>
          </div>

          <div className="px-6 py-7 sm:px-10 sm:py-9">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              A few good places to start
            </h2>
            <div className="mt-4 space-y-3">
              {nextSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/70">
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {step.description}
                      </p>
                    </div>
                    <span className="ml-auto hidden text-[10px] font-bold tracking-widest text-slate-300 sm:block">
                      {step.number}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900"
              >
                Welcome
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/help"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-800"
              >
                <CircleHelp size={15} />
                Visit Help Center
              </Link>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
