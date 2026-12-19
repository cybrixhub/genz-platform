import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Trending } from "@/components/home/trending";
import { Categories } from "@/components/home/categories";
import { VideoAnswers } from "@/components/home/video-answers";
import { FeaturedMentors } from "@/components/home/featured-mentors";
import { Community } from "@/components/home/community";
import { Closing } from "@/components/home/closing";
import {
  getCategories,
  getCategoryMap,
  getDiscussions,
  getLatestVideoAnswers,
  getMentors,
  getRecentlyAnswered,
  getTestimonials,
  getTrendingQuestions,
  getNow,
  getUpcomingSessions,
} from "@/lib/data";

/**
 * Homepage, all from Supabase. A section with nothing published yet is left out
 * rather than filled with examples. Holds everything the requirements list for it (section 4),
 * grouped so each part answers one question: what is this, how does it
 * work, what are people asking, about what, who answers, how do I join.
 */
export default async function HomePage() {
  const [categories, categoryMap, mentors, trending, answered, videos, discussions, sessions, testimonials, now] =
    await Promise.all([
      getCategories(),
      getCategoryMap(),
      getMentors(3),
      getTrendingQuestions(),
      getRecentlyAnswered(3),
      getLatestVideoAnswers(4),
      getDiscussions(3),
      getUpcomingSessions(4),
      getTestimonials(),
      getNow(),
    ]);

  // Each question appears once: open ones here, answered ones in the other list.
  const discussed = trending.filter((q) => !answered.some((a) => a.id === q.id)).slice(0, 3);

  return (
    <>
      <Hero />
      <HowItWorks />
      {discussed.length || answered.length ? (
        <Trending mostDiscussed={discussed} recentlyAnswered={answered} categoryMap={categoryMap} now={now} />
      ) : null}
      <Categories categories={categories} />
      {videos.length ? <VideoAnswers videos={videos} categoryMap={categoryMap} /> : null}
      {mentors.length ? <FeaturedMentors mentors={mentors} /> : null}
      {discussions.length || sessions.length ? (
        <Community discussions={discussions} sessions={sessions} categoryMap={categoryMap} now={now} />
      ) : null}
      <Closing testimonials={testimonials} />
    </>
  );
}
