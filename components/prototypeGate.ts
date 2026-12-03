import { notFound } from "next/navigation";

/**
 * The four theme prototypes (and the /themes chooser) are kept in the repo as templates,
 * but only the final site at / is public. Set SHOW_THEMES=1 in Vercel to publish them too.
 */
export function prototypeGate() {
  if (process.env.NODE_ENV === "production" && process.env.SHOW_THEMES !== "1") notFound();
}
