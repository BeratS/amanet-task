import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleHelp,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "./back-button";

export const metadata: Metadata = {
  title: "Help Center | Amanet Insurance Service",
};

const services = [
  { slug: "new-parents", title: "Growing families" },
  { slug: "mortgage-protection", title: "Home & mortgage" },
  { slug: "family-planning", title: "Family planning" },
  { slug: "business-protection", title: "Business owners" },
];

const faqs = [
  {
    question: "Are the conversations real social media posts?",
    answer:
      "No. The feed contains fictional examples for demonstration and does not show live social media results.",
  },
  {
    question: "Does creating a post publish it online?",
    answer:
      "No. A post created from the dashboard is added only to the current page session. It is not sent to Reddit, LinkedIn, Instagram, Facebook, or any other service.",
  },
  {
    question: "Can the AI assistant send a reply for me?",
    answer:
      "No. The assistant prepares draft text only. It never publishes comments or sends private messages, and every response should be reviewed by a person before use.",
  },
  {
    question: "When does the assistant use Claude?",
    answer:
      "Claude responses are available when the server is configured with a Claude API key. Without that configuration, the page uses clearly labeled demo responses.",
  },
  {
    question: "Does this page tell me which policy to buy?",
    answer:
      "No. Service pages provide general information, not personal financial advice. Availability, eligibility, costs, exclusions, and benefits depend on individual circumstances and policy terms.",
  },
];

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="mb-9 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-800 text-white shadow-sm">
              <ShieldCheck size={19} />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Amanet <span className="font-medium text-slate-500">Insurance Service</span>
            </span>
          </Link>
          <BackButton />
        </header>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.2)] sm:p-10">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <CircleHelp size={21} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                Amanet support
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Help Center
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
            Find quick guidance for the dashboard, demo posts, AI drafts, and our service information.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-emerald-800" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Service guides
                </h2>
              </div>
              <ul className="mt-3 space-y-1">
                {services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-emerald-800"
                    >
                      {service.title}
                      <ArrowRight
                        size={13}
                        className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-700"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <MessageCircle size={16} className="text-emerald-800" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Frequently asked questions
                </h2>
              </div>
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group px-4 py-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-slate-800 marker:hidden">
                      {faq.question}
                      <ChevronDown
                        size={14}
                        className="shrink-0 text-slate-400 transition group-open:rotate-180"
                      />
                    </summary>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-xs leading-5 text-emerald-950">
            <p className="font-semibold">Need help using the assistant?</p>
            <p className="mt-1 text-emerald-900/80">
              Return to the dashboard and select a conversation to open the AI assistant. Its suggestions are drafts only and should always be reviewed by a person.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline"
            >
              Return to dashboard
              <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
