import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { categories } from "../data";
import { SlideOver } from "../slide-over";
import { savePost } from "./firestore-feed";

import { PostContentFields } from "./post-content-fields";
import { createPostSchema, type CreatePostValues } from "./post-form";

type CreatePostPanelProps = {
  open: boolean;
  postAuthor: string;
  onClose: () => void;
  onCreated: () => void;
};

export function CreatePostPanel({ open, postAuthor, onClose, onCreated }: CreatePostPanelProps) {
  const hasPostAuthor = postAuthor.length >= 2 && postAuthor.length <= 60;
  const createPostForm = useForm<CreatePostValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      category: "baby",
      text: "",
    },
  });
  const [editorVersion, setEditorVersion] = useState(0);

  async function addPost(values: CreatePostValues) {
    if (!hasPostAuthor) return;
    try {
      await savePost(values);
    } catch {
      createPostForm.setError("root", { message: "Could not save the post. Check your connection and try again." });
      return;
    }
    createPostForm.reset();
    setEditorVersion((version) => version + 1);
    onCreated();
  }

  return (
    <SlideOver
      open={open}
      onClose={onClose}
      side="left"
      label="Create a post"
      zIndexClassName="z-[80]"
      panelClassName="inset-y-0 left-0 flex w-full max-w-[440px] flex-col overflow-y-auto border-r border-white/70 bg-white shadow-2xl"
    >
      <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800">
            <Plus size={12} />
            Add to your feed
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Create a post
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Add a conversation to the shared feed.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close create post form"
          className="cursor-pointer grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </header>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createPostForm.handleSubmit(addPost)(event);
        }}
        className="flex flex-1 flex-col"
      >
        <div className="flex-1 space-y-5 px-5 py-6 sm:px-7">
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-900">
            Posts are visible to everyone using the shared feed.
          </p>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full name
            </span>
            <input
              value={postAuthor}
              readOnly
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            />
            {!hasPostAuthor && (
              <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                Set a display name between 2 and 60 characters in User settings before posting.
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Life event
            </span>
            <select
              {...createPostForm.register("category")}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>

          <PostContentFields key={editorVersion} form={createPostForm} />
        </div>

        {createPostForm.formState.errors.root && (
          <p role="alert" className="px-5 pb-3 text-xs text-rose-700">
            {createPostForm.formState.errors.root.message}
          </p>
        )}
        <footer className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!hasPostAuthor || createPostForm.formState.isSubmitting}
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900"
          >
            <Plus size={14} />
            Add to feed
          </button>
        </footer>
      </form>
    </SlideOver>
  );
}
