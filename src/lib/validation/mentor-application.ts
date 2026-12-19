import { z } from "zod";

/** Which sites each social field accepts. Mirrors the checks in the database. */
const SOCIAL_HOSTS = {
  youtubeUrl: ["youtube.com", "youtu.be"],
  instagramUrl: ["instagram.com"],
  facebookUrl: ["facebook.com", "fb.com"],
  tiktokUrl: ["tiktok.com"],
  otherUrl: null,
} as const;

export const SOCIAL_FIELDS = [
  { name: "youtubeUrl", label: "YouTube", placeholder: "https://www.youtube.com/@yourchannel" },
  { name: "instagramUrl", label: "Instagram", placeholder: "https://www.instagram.com/yourname" },
  { name: "facebookUrl", label: "Facebook", placeholder: "https://www.facebook.com/yourpage" },
  { name: "tiktokUrl", label: "TikTok", placeholder: "https://www.tiktok.com/@yourname" },
  { name: "otherUrl", label: "Website or other profile", placeholder: "https://yourwebsite.com" },
] as const;

type SocialField = keyof typeof SOCIAL_HOSTS;

/** An empty box is fine; anything typed must be an https link to the right site. Returns the cleaned link. */
function social(field: SocialField, label: string) {
  return z
    .string()
    .trim()
    .max(300, "Keep the link under 300 characters.")
    .transform((value, ctx) => {
      if (!value) return null;
      let url: URL;
      try {
        url = new URL(value);
      } catch {
        ctx.addIssue({ code: "custom", message: `Paste the full ${label} link, starting with https://` });
        return z.NEVER;
      }
      const hosts = SOCIAL_HOSTS[field];
      const host = url.hostname.toLowerCase();
      const hostOk = hosts ? hosts.some((h) => host === h || host.endsWith(`.${h}`)) : /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host);
      if (url.protocol !== "https:" || url.port || url.username || !hostOk) {
        ctx.addIssue({
          code: "custom",
          message: hosts ? `Use an https link on ${hosts[0]}.` : "Use a full https:// link.",
        });
        return z.NEVER;
      }
      return url.href;
    });
}

export const mentorApplicationSchema = z
  .object({
    title: z.string().trim().min(2, "Add your title or expertise, like \"Clinical psychologist\".").max(80, "Keep it under 80 characters."),
    qualifications: z
      .string()
      .trim()
      .min(10, "List your degrees, training or experience (at least 10 characters).")
      .max(300, "Keep it under 300 characters."),
    statement: z
      .string()
      .trim()
      .min(100, "Write at least 100 characters about who you are and how you'd help.")
      .max(2000, "Keep it under 2,000 characters."),
    categoryIds: z.array(z.uuid()).min(1, "Pick at least one topic.").max(3, "Pick up to three topics."),
    youtubeUrl: social("youtubeUrl", "YouTube"),
    instagramUrl: social("instagramUrl", "Instagram"),
    facebookUrl: social("facebookUrl", "Facebook"),
    tiktokUrl: social("tiktokUrl", "TikTok"),
    otherUrl: social("otherUrl", "profile"),
  })
  .refine((a) => a.youtubeUrl || a.instagramUrl || a.facebookUrl || a.tiktokUrl || a.otherUrl, {
    message: "Add at least one social or profile link, so we can see your work.",
    path: ["links"],
  });

export type MentorApplicationInput = z.output<typeof mentorApplicationSchema>;

/** Reads the application fields out of a submitted form. */
export function applicationFromForm(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "");
  return {
    title: text("title"),
    qualifications: text("qualifications"),
    statement: text("statement"),
    categoryIds: formData.getAll("categoryIds").map(String),
    youtubeUrl: text("youtubeUrl"),
    instagramUrl: text("instagramUrl"),
    facebookUrl: text("facebookUrl"),
    tiktokUrl: text("tiktokUrl"),
    otherUrl: text("otherUrl"),
  };
}

/** Column names for an insert into mentor_applications. */
export function applicationRow(a: MentorApplicationInput) {
  return {
    title: a.title,
    qualifications: a.qualifications,
    statement: a.statement,
    category_ids: a.categoryIds,
    youtube_url: a.youtubeUrl,
    instagram_url: a.instagramUrl,
    facebook_url: a.facebookUrl,
    tiktok_url: a.tiktokUrl,
    other_url: a.otherUrl,
  };
}
