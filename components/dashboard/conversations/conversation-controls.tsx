import { Plus, Search } from "lucide-react";
import { categories, type CategoryId } from "../data";

type ConversationControlsProps = {
  search: string;
  activeCategory: CategoryId | "all";
  resultCount: number;
  onSearchChange: (search: string) => void;
  onCategoryChange: (category: CategoryId | "all") => void;
  onCreatePost: () => void;
};

export function ConversationControls({
  search,
  activeCategory,
  resultCount,
  onSearchChange,
  onCategoryChange,
  onCreatePost,
}: ConversationControlsProps) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Find conversations
            </h2>
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {resultCount}
            </span>
          </div>
          <p id="topic-search-help" className="mt-1 text-xs text-slate-500">
            Search shared posts by keyword, #hashtag, or a phrase in quotes.
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 text-slate-400 shadow-sm transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100 sm:w-[270px] sm:flex-none">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder='#Mortgage "life cover"'
              value={search}
              maxLength={200}
              onChange={(event) => onSearchChange(event.target.value)}
              aria-label="Search by keywords or hashtags"
              aria-describedby="topic-search-help"
              className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
            {search && (
              <button
                type="button"
                className="cursor-pointer text-lg leading-none text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
              >
                ×
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={onCreatePost}
            className="cursor-pointer inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-800 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <Plus size={15} />
            Create post
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          className={`cursor-pointer shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            activeCategory === "all"
              ? "bg-slate-900 text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
          }`}
          onClick={() => onCategoryChange("all")}
          aria-pressed={activeCategory === "all"}
        >
          All conversations
        </button>
        {categories.map((category) => {
          const Icon = category.icon;
          const active = activeCategory === category.id;
          return (
            <button
              type="button"
              key={category.id}
              className={`cursor-pointer inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ring-1 ring-inset transition ${
                active
                  ? category.chip
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
              }`}
              onClick={() =>
                onCategoryChange(active ? "all" : category.id)
              }
              aria-pressed={active}
            >
              <Icon size={14} />
              {category.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
