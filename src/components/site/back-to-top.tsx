"use client";

import { ArrowUp } from "lucide-react";
import { RollText } from "./roll-text";
import { scrollToTop } from "@/components/app/smooth-scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <RollText>Back to top</RollText>
      <ArrowUp className="nudge nudge-up size-3.5" />
    </button>
  );
}
