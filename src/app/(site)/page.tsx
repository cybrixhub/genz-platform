import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { FeaturedMentors } from "@/components/home/featured-mentors";
import { TrendingQuestions } from "@/components/home/trending-questions";
import { ExploreTopics } from "@/components/home/explore-topics";
import { VideoAnswers } from "@/components/home/video-answers";
import { Community } from "@/components/home/community";
import { ClosingCta } from "@/components/home/closing-cta";
import {
  getDiscussions,
  getLatestVideoAnswers,
  getMentors,
  getTopics,
  getTrendingQuestions,
  getUpcomingSessions,
  referenceNow,
} from "@/lib/data";

/** Public homepage. A Server Component: data loads on the server, in parallel. */
export default async function HomePage() {
  const [mentors, questions, topics, videos, discussions, sessions] = await Promise.all([
    getMentors(3),
    getTrendingQuestions(5),
    getTopics(10),
    getLatestVideoAnswers(3),
    getDiscussions(3),
    getUpcomingSessions(3),
  ]);

  return (
    <>
      <Hero popularTopics={topics.slice(0, 4)} />
      <HowItWorks />
      <FeaturedMentors mentors={mentors} />
      <TrendingQuestions questions={questions} now={referenceNow} />
      <ExploreTopics topics={topics} />
      <VideoAnswers videos={videos} />
      <Community discussions={discussions} sessions={sessions} now={referenceNow} />
      <ClosingCta />
    </>
  );
}
