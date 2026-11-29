import { ArrowRight, Heart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { categories } from "./data";

export function ServiceSidebar() {
  return (
    <aside
      id="services"
      className="scroll-mt-24 space-y-4 lg:sticky lg:top-24"
    >
      <section className="overflow-hidden rounded-2xl border border-[#e4e9e2] bg-white shadow-sm">
        <div className="bg-gradient-to-br from-[#eef5ed] to-white p-5">
          <span className="mb-3 grid size-10 place-items-center rounded-xl bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-900/5">
            <ShieldCheck size={19} />
          </span>
          <h2 className="text-lg font-semibold leading-snug tracking-tight text-slate-900">
            Cover for the moments that matter.
          </h2>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Amanet helps people explore life insurance with clear guidance,
            built around their family and future.
          </p>
        </div>

        <div className="p-5 pt-4">
          <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            How we can help
          </h3>
          <div className="space-y-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  href={`/services/${category.serviceSlug}`}
                  className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  key={category.id}
                >
                  <span
                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${category.chip}`}
                  >
                    <Icon size={15} className={category.iconColor} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-semibold text-slate-800 transition group-hover:text-emerald-800">
                        {category.service}
                      </h4>
                      <ArrowRight
                        size={12}
                        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-700"
                      />
                    </div>
                    <p className="mt-1 text-[11px] leading-[1.55] text-slate-500">
                      {category.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-700">
            <Heart size={15} />
          </span>
          <h3 className="text-sm font-semibold text-slate-900">Our promise</h3>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-600">
          Clear information, thoughtful conversations, and no pressure. The
          right choice is always yours.
        </p>
        <p className="mt-3 border-t border-slate-100 pt-3 text-[10px] leading-[1.55] text-slate-400">
          Coverage, eligibility, and benefits depend on individual
          circumstances and policy terms.
        </p>
      </section>
    </aside>
  );
}
