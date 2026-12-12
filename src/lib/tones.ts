import type { Tone } from "@/types";

/** Solid colour blocks with an accessible text colour. */
export const toneSolid: Record<Tone, string> = {
  violet: "bg-violet text-paper",
  cyan: "bg-cyan text-ink",
  amber: "bg-amber text-ink",
  bubblegum: "bg-bubblegum text-ink",
  ink: "bg-ink text-paper",
  paper: "bg-paper text-ink",
};

/** Soft tints for larger surfaces. */
export const toneSoft: Record<Tone, string> = {
  violet: "bg-lilac text-ink",
  cyan: "bg-sky text-ink",
  amber: "bg-butter text-ink",
  bubblegum: "bg-blush text-ink",
  ink: "bg-ink text-paper",
  paper: "bg-paper text-ink",
};
