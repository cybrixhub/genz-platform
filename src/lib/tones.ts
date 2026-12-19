import type { Tone } from "@/types";

/**
 * Data stores a tone key; the look is decided here. Keys are stable names,
 * not literal colours.
 */

/** Pale fill with deep text of the same hue: avatars, icons, status pills. */
export const toneSoft: Record<Tone, string> = {
  violet: "bg-indigo-tint text-indigo-deep",
  cyan: "bg-teal-tint text-teal-deep",
  amber: "bg-ochre-tint text-ochre-deep",
  bubblegum: "bg-rose-tint text-rose-deep",
  ink: "bg-ink text-paper",
  paper: "bg-wall text-ink-soft",
};

/** Deep fill with white text: video covers. */
export const toneDeep: Record<Tone, string> = {
  violet: "bg-indigo-deep text-paper",
  cyan: "bg-teal-deep text-paper",
  amber: "bg-ochre-deep text-paper",
  bubblegum: "bg-rose-deep text-paper",
  ink: "bg-ink text-paper",
  paper: "bg-brand-deep text-paper",
};
