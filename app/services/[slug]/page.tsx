import {
  ArrowLeft,
  ArrowRight,
  Baby,
  BriefcaseBusiness,
  Heart,
  House,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getServiceDocument,
  getServiceSlugs,
  type ServiceBlock,
} from "@/lib/service-markdown";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

const serviceIcons = {
  baby: Baby,
  home: House,
  heart: Heart,
  business: BriefcaseBusiness,
} as const;

export function generateStaticParams() {
  return getServiceSlugs().map((slug) => ({ slug }));
}

function renderBlock(block: ServiceBlock, index: number) {
  if (block.type === "heading") {
    const className =
      block.level === 2
        ? "mb-3 mt-9 text-xl font-semibold tracking-tight text-slate-900 first:mt-0"
        : "mb-2 mt-6 text-base font-semibold text-slate-800";
    return block.level === 2 ? (
      <h2 className={className} key={index}>{block.text}</h2>
    ) : (
      <h3 className={className} key={index}>{block.text}</h3>
    );
  }

  if (block.type === "list") {
    return (
      <ul
        className="my-4 space-y-3 pl-5 text-sm leading-7 text-slate-600 marker:text-emerald-600"
        key={index}
      >
        {block.items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    );
  }

  return (
    <p className="my-4 text-sm leading-7 text-slate-600" key={index}>
      {block.text}
    </p>
  );
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceDocument(slug);
  if (!service) {
    notFound();
  }

  const Icon = serviceIcons[service.icon];

  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <header className="mb-9 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-800 text-white shadow-sm">
              <ShieldCheck size={19} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              Amanet <span className="font-medium text-slate-500">Insurance Service</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-emerald-200 hover:text-emerald-800"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to conversations</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </header>

        <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_40px_-24px_rgba(15,23,42,0.2)]">
          <div className="bg-gradient-to-br from-emerald-50 via-white to-[#f2f5ef] px-6 py-9 sm:px-10 sm:py-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-800">
              <Icon size={14} />
              {service.category}
            </div>
            <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-slate-900 sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              {service.summary}
            </p>
          </div>

          <div className="px-6 py-7 sm:px-10 sm:py-9">
            <div className="max-w-2xl">
              {service.blocks.map(renderBlock)}
            </div>

            <div className="mt-9 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  A thoughtful next step, at your pace
                </h2>
                <p className="mt-1.5 max-w-lg text-xs leading-5 text-slate-600">
                  Explore shared conversations and prepare a warm, human response. There is no pressure to start a sales conversation.
                </p>
              </div>
              <Link
                href="/"
                className="mt-4 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900 sm:mt-0"
              >
                Explore conversations
                <ArrowRight size={14} />
              </Link>
            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] leading-5 text-slate-400">
              Information on this page is general and does not constitute personal financial advice. Availability, eligibility, costs, exclusions, and benefits depend on individual circumstances and the terms of any policy. Please review policy documents carefully.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
