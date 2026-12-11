import type { Discussion, LiveSession } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { DiscussionRow } from "@/components/cards/discussion-row";
import { SessionCard } from "@/components/cards/session-card";
import { Reveal } from "@/components/motion/reveal";

/** Community discussions (left) beside upcoming live sessions (right). */
export function Community({
  discussions,
  sessions,
  now,
}: {
  discussions: Discussion[];
  sessions: LiveSession[];
  now: Date;
}) {
  return (
    <Section className="pt-0 sm:pt-0">
      <div className="grid gap-16 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <section aria-labelledby="discussions-title">
          <SectionHeading
            id="discussions-title"
            title="In the community"
            description="Open conversations where everyone can weigh in, and mentors often do."
            className="sm:mb-10"
          />
          <Reveal>
            <div className="divide-y divide-line rounded-[var(--radius-panel)] bg-white p-6 ring-1 ring-line sm:p-8">
              {discussions.map((discussion) => (
                <DiscussionRow key={discussion.id} discussion={discussion} now={now} />
              ))}
            </div>
          </Reveal>
        </section>

        <section aria-labelledby="sessions-title">
          <SectionHeading
            id="sessions-title"
            title="Upcoming live sessions"
            description="Join live and ask your question in the room."
            className="sm:mb-10"
          />
          <Reveal delay={0.08}>
            <ul className="flex flex-col gap-4">
              {sessions.map((session) => (
                <li key={session.id}>
                  <SessionCard session={session} />
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      </div>
    </Section>
  );
}
