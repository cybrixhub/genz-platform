import type { LiveSession } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { SessionCard } from "@/components/cards/session-card";
import { Reveal } from "@/components/motion/reveal";
import { Rail } from "@/components/ui/rail";

export function LiveSessions({ sessions }: { sessions: LiveSession[] }) {
  return (
    <Section labelledBy="sessions-title" className="border-y-[3px] border-ink bg-amber">
      <SectionHeading
        id="sessions-title"
        title="Upcoming live sessions"
        description="Join live, ask in the room, and hear mentors think out loud."
      />
      <Reveal>
        <Rail
          items={sessions}
          getKey={(s) => s.id}
          grid="sm:grid-cols-2 lg:grid-cols-4"
          render={(session) => <SessionCard session={session} />}
        />
      </Reveal>
    </Section>
  );
}
