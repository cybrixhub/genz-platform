import { Hero } from "@/components/home/hero";
import { TopicMarquee } from "@/components/home/topic-marquee";
import { HowItWorks } from "@/components/home/how-it-works";
import { FeaturedMentors } from "@/components/home/featured-mentors";
import { Trending } from "@/components/home/trending";
import { Categories } from "@/components/home/categories";
import { VideoAnswers } from "@/components/home/video-answers";
import { Discussions } from "@/components/home/discussions";
import { LiveSessions } from "@/components/home/live-sessions";
import { Testimonials } from "@/components/home/testimonials";
import { ClosingCta } from "@/components/home/closing-cta";
import {
  getCategories,
  getCategoryMap,
  getDiscussions,
  getLatestVideoAnswers,
  getMentors,
  getRecentlyAnswered,
  getTestimonials,
  getTrendingQuestions,
  getUpcomingSessions,
  referenceNow,
} from "@/lib/data";

/** Homepage, in the order of the requirements document (section 4). */
export default async function HomePage() {
  const [categories, categoryMap, mentors, trending, answered, videos, discussions, sessions, testimonials] =
    await Promise.all([
      getCategories(),
      getCategoryMap(),
      getMentors(3),
      getTrendingQuestions(4),
      getRecentlyAnswered(3),
      getLatestVideoAnswers(4),
      getDiscussions(3),
      getUpcomingSessions(4),
      getTestimonials(),
    ]);

  return (
    <>
      <Hero />
      <TopicMarquee categories={categories} />
      <HowItWorks />
      <Categories categories={categories} />
      <FeaturedMentors mentors={mentors} />
      <Trending mostDiscussed={trending} recentlyAnswered={answered} categoryMap={categoryMap} now={referenceNow} />
      <VideoAnswers videos={videos} categoryMap={categoryMap} />
      <Discussions discussions={discussions} categoryMap={categoryMap} now={referenceNow} />
      <LiveSessions sessions={sessions} />
      <Testimonials testimonials={testimonials} />
      <ClosingCta />
    </>
  );
}
