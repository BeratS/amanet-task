export function FutureIdeas() {
  return (
    <section
      aria-labelledby="future-ideas-title"
      className="mx-auto w-full max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-6 shadow-sm sm:px-7">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
            Looking ahead
          </p>
          <h2
            id="future-ideas-title"
            className="mt-1.5 text-base font-semibold tracking-tight text-slate-900"
          >
            Ideas for what we could add next
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            A few ways Amanet could grow to better support thoughtful
            conversations.
          </p>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3 sm:gap-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-800">
              Multilingual support
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              Offer language choices and localized guidance for teams and
              communities who prefer to communicate in other languages.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-800">
              More approved conversation sources
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              Explore additional public sources when suitable integrations and
              permissions are available.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-800">
              Add more pages
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              Contact page, About Us, Legal Pages, and other pages to provide more context and information for users.
            </p>
          </div>
        </div>

        <p className="mt-5 border-t border-slate-100 pt-3 text-[10px] leading-5 text-slate-400">
          These are future ideas, not available features. This demo is currently
          English-only and uses fictional sample conversations.
        </p>
      </div>
    </section>
  );
}
