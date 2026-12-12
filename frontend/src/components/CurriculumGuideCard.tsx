import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { CURRICULUM_RESOURCES } from '../data/curriculum';

export function CurriculumGuideCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label="課程教材導讀與來源"
      className="rounded-2xl border border-[#D8E2DC] bg-[#F2F6F3] p-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#4A6B53]" />
          <h2 className="text-sm font-bold text-stone-900 sm:text-base">
            教材導讀與來源出處（唯讀參考資源）
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#4A6B53] hover:bg-white/70"
        >
          {expanded ? (
            <>
              收合教材清單 <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              展開教材導讀（3 份） <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {CURRICULUM_RESOURCES.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-3"
            >
              <div>
                <span className="inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  {item.gradeLevel}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  {item.summary}
                </p>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-stone-100 pt-2 text-[11px] text-stone-500">
                <span className="truncate pr-2">{item.organization}</span>
                <a
                  href={item.referenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-medium text-[#4A6B53] hover:underline"
                >
                  原文 <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
