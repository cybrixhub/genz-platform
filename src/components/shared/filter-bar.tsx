import { Search } from "lucide-react";
import type { Category } from "@/types";

/**
 * Search and topic filter as a plain GET form: works without JavaScript, and the
 * results page is a shareable link (/mentors?q=…&topic=…).
 */
export function FilterBar({
  action,
  query,
  topic,
  categories,
  placeholder,
}: {
  action: string;
  query: string;
  topic: string;
  categories: Category[];
  placeholder: string;
}) {
  return (
    <form action={action} role="search" className="mt-6 flex max-w-3xl flex-col gap-2 sm:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={placeholder}
          className="h-12 w-full rounded-full border border-line bg-paper pl-11 pr-4 text-[0.9375rem] placeholder:text-ink-muted"
        />
      </label>
      <label className="sm:w-56">
        <span className="sr-only">Topic</span>
        <select name="topic" defaultValue={topic} className="h-12 w-full rounded-full border border-line bg-paper px-4 text-[0.9375rem]">
          <option value="">All topics</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="h-12 rounded-full bg-brand px-6 font-semibold text-paper hover:bg-brand-deep">
        Search
      </button>
    </form>
  );
}
