/**
 * Data access layer. Pages and components read data only through these modules:
 *   public.ts         published content for everyone (anon role, cached)
 *   member.ts         the signed-in member's own records
 *   conversations.ts  question threads
 *   staff.ts          admin and mentor dashboards
 * Every query runs under Row Level Security; nothing here falls back to sample data.
 */
export * from "./public";
