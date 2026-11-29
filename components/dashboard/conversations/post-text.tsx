import { extractPostTags } from "./topic-search";

type PostTextProps = {
  text: string;
  activeTopic: string;
  onSelectHashtag: (tag: string) => void;
};

export function PostText({ text, activeTopic, onSelectHashtag }: PostTextProps) {
  const { body, tags } = extractPostTags(text);
  const bodyParts = body.split(/(?<![\p{L}\p{N}_#])(#[\p{L}\p{N}_]+)/gu);

  return (
    <div className="my-4 space-y-3">
      {body && (
        <p className="whitespace-pre-wrap text-[13px] leading-[1.75] text-slate-700 [overflow-wrap:anywhere]">
          {bodyParts.map((part, index) => index % 2 === 0 ? part : (
            <button
              key={index}
              type="button"
              aria-pressed={part.toLowerCase() === activeTopic.toLowerCase()}
              onClick={() => onSelectHashtag(part)}
              className="inline cursor-pointer rounded-sm font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:decoration-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700 aria-pressed:bg-emerald-100"
            >
              {part}
            </button>
          ))}
        </p>
      )}
      {tags.length > 0 && (
        <ul aria-label="Post hashtags" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag.toLowerCase()} className="max-w-full">
              <button
                type="button"
                aria-pressed={tag.toLowerCase() === activeTopic.toLowerCase()}
                onClick={() => onSelectHashtag(tag)}
                className="max-w-full cursor-pointer rounded-full bg-emerald-50 px-2.5 py-1 text-left text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 aria-pressed:bg-emerald-800 aria-pressed:text-white aria-pressed:ring-emerald-800 [overflow-wrap:anywhere]"
              >
                {tag}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
