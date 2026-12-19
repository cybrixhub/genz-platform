import type { Category, Discussion, LiveSession } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { DiscussionRow } from "@/components/cards/discussion-row";
import { SessionRow } from "@/components/cards/session-row";

/** Group discussions and live sessions, side by side. */
export function Community({
  discussions,
  sessions,
  categoryMap,
  now,
}: {
  discussions: Discussion[];
  sessions: LiveSession[];
  categoryMap: Record<string, Category>;
  now: Date;
}) {
  return (
    <Section labelledBy="community-title" className="border-t border-line bg-paper">
      <SectionHeading
        id="community-title"
        title="Join the conversation"
        description="Disagree as much as you like. No attacks, no hate."
      />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="card min-w-0 overflow-hidden rounded-2xl">
          <h3 className="px-4 pb-1 pt-4 text-lg font-bold sm:px-5">Discussions</h3>
          {discussions.length === 0 ? <p className="px-4 pb-5 pt-1 text-sm text-ink-muted sm:px-5">No open discussions right now.</p> : null}
          <ul className="divide-y divide-line">
            {discussions.map((d) => (
              <li key={d.id}>
                <DiscussionRow discussion={d} category={categoryMap[d.categorySlug]} now={now} />
              </li>
            ))}
          </ul>
        </div>
        <div id="live-sessions" className="card min-w-0 overflow-hidden rounded-2xl">
          <h3 className="px-4 pb-1 pt-4 text-lg font-bold sm:px-5">Upcoming live sessions</h3>
          {sessions.length === 0 ? <p className="px-4 pb-5 pt-1 text-sm text-ink-muted sm:px-5">No live sessions scheduled yet.</p> : null}
          <ul className="divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.id}>
                <SessionRow session={s} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
