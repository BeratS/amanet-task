import { useRef, useState } from "react";
import { useController, useWatch, type UseFormReturn } from "react-hook-form";
import { getCategory } from "../data";
import { categoryHashtags } from "./category-hashtags";
import { maxPostLength, minPostLength, type CreatePostValues } from "./post-form";

function activeHashtag(text: string, cursor: number) {
  const prefix = text.slice(0, cursor).match(/(?:^|\s)(#[\p{L}\p{N}_]*)$/u)?.[1];
  if (!prefix) return null;
  const suffix = text.slice(cursor).match(/^[\p{L}\p{N}_]*/u)?.[0] ?? "";
  return { prefix, start: cursor - prefix.length, end: cursor + suffix.length };
}

export function PostContentFields({ form }: { form: UseFormReturn<CreatePostValues> }) {
  const category = useWatch({ control: form.control, name: "category" });
  const { field: postField } = useController({ control: form.control, name: "text" });
  const postTextarea = useRef<HTMLTextAreaElement>(null);
  const [postCursor, setPostCursor] = useState(0);
  const [customHashtag, setCustomHashtag] = useState("");
  const [hashtagError, setHashtagError] = useState("");
  const draftText = postField.value;
  const hashtag = activeHashtag(draftText, postCursor);
  const existingTags = new Set(draftText.toLowerCase().match(/#[\p{L}\p{N}_]+/gu));
  const hashtags = categoryHashtags[category].filter((tag) => {
    const normalized = tag.toLowerCase();
    return !existingTags.has(normalized) && (!hashtag || normalized.startsWith(hashtag.prefix.toLowerCase()));
  });

  function insertHashtag(tag: string, replacePartial = true) {
    const range = replacePartial ? hashtag : null;
    const before = range ? draftText.slice(0, range.start) : draftText.trimEnd();
    const after = range ? draftText.slice(range.end) : "";
    const separator = before && !/\s$/u.test(before) ? " " : "";
    const content = `${before}${separator}${tag}`;
    const insertion = !after && content.length < maxPostLength ? `${content} ` : content;
    const nextText = insertion + after;
    if (nextText.length > maxPostLength) {
      form.setError("text", { message: "There is no room for this hashtag. Shorten the post first." });
      return false;
    }
    form.setValue("text", nextText, { shouldDirty: true, shouldValidate: true });
    setPostCursor(insertion.length);
    requestAnimationFrame(() => {
      postTextarea.current?.focus();
      postTextarea.current?.setSelectionRange(insertion.length, insertion.length);
    });
    return true;
  }

  function addCustomHashtag() {
    const value = customHashtag.trim().replace(/^#/, "").trim().replace(/\s+/gu, "_");
    if (!/^[\p{L}\p{N}][\p{L}\p{N}_]{0,49}$/u.test(value)) {
      setHashtagError("Use up to 50 letters, numbers, or underscores. Spaces become underscores.");
      return;
    }
    const tag = `#${value}`;
    if (existingTags.has(tag.toLowerCase())) {
      setHashtagError("This hashtag is already in your post.");
      return;
    }
    setHashtagError("");
    if (insertHashtag(tag, false)) setCustomHashtag("");
  }

  return (
    <>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
          Post
        </span>
        <textarea
          {...postField}
          ref={(element) => {
            postField.ref(element);
            postTextarea.current = element;
          }}
          onChange={(event) => {
            postField.onChange(event);
            setPostCursor(event.currentTarget.selectionStart);
          }}
          onSelect={(event) => setPostCursor(event.currentTarget.selectionStart)}
          rows={6}
          maxLength={maxPostLength}
          placeholder="Write the conversation you'd like to add..."
          aria-invalid={Boolean(form.formState.errors.text)}
          className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
        />
        <div className="mt-1 flex items-start justify-between gap-2">
          {form.formState.errors.text ? (
            <span role="alert" className="text-[11px] text-rose-700">
              {form.formState.errors.text.message}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400">
              Keep it between {minPostLength} and 1,200 characters.
            </span>
          )}
        </div>
      </label>
      <div role="group" aria-label="Service hashtags">
        <p className="mb-2 text-xs font-semibold text-slate-700">
          Hashtags for {getCategory(category).label}
        </p>
        {hashtags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {hashtags.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => insertHashtag(tag)}
                className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-700"
              >
                {tag}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">No matching preset hashtags.</p>
        )}
      </div>
      <div>
        <label htmlFor="custom-post-hashtag" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Custom hashtag
        </label>
        <div className="flex items-center gap-2">
          <input
            id="custom-post-hashtag"
            value={customHashtag}
            onChange={(event) => {
              setCustomHashtag(event.target.value);
              setHashtagError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                if (customHashtag.trim()) addCustomHashtag();
              }
            }}
            placeholder="#YourTopic"
            maxLength={51}
            aria-invalid={Boolean(hashtagError)}
            aria-describedby={hashtagError ? "custom-post-hashtag-error" : undefined}
            className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
          />
          <button
            type="button"
            disabled={!customHashtag.trim()}
            onClick={addCustomHashtag}
            className="h-10 shrink-0 cursor-pointer rounded-lg border border-emerald-200 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add hashtag
          </button>
        </div>
        {hashtagError && (
          <p id="custom-post-hashtag-error" role="alert" className="mt-1 text-xs text-rose-700">
            {hashtagError}
          </p>
        )}
      </div>
    </>
  );
}
