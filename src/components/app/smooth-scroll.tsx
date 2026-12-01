"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

let instance: Lenis | null = null;

/** The site's smooth-scroll controller, if it is running. */
export function getLenis() {
  return instance;
}

/** Scroll the page to the top with the same glide as wheel scrolling. */
export function scrollToTop() {
  if (instance && !instance.isStopped) instance.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

// Wheel events inside these scroll natively and are never smoothed: dialogs, dropdowns, menus and
// anything marked data-lenis-prevent. (Lenis also leaves any other scrollable box to the browser.)
const NATIVE = '[role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"], [data-radix-popper-content-wrapper]';

/** A page is "locked" while the phone menu or a dialog holds the scroll (overflow hidden on body). */
function isLocked() {
  const body = document.body;
  return body.hasAttribute("data-scroll-locked") || getComputedStyle(body).overflowY === "hidden";
}

/**
 * Momentum scrolling for mouse wheels and trackpads: the page keeps gliding for a moment after the
 * wheel stops and eases to rest. Touch scrolling stays native (phones already glide), and visitors
 * who ask their device to reduce motion keep normal scrolling.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  React.useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.08,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.matches(NATIVE),
    });
    instance = lenis;

    // Pause while something locks the page, so the page behind the menu or a dialog never moves.
    const sync = () => (isLocked() ? lenis.stop() : lenis.start());
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { attributes: true, attributeFilter: ["style", "class", "data-scroll-locked"] });
    sync();

    return () => {
      observer.disconnect();
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, []);

  // A page change made in code (not by a link click) must not carry the last glide onto the new page.
  React.useEffect(() => {
    const lenis = instance;
    if (!lenis || lenis.isStopped) return;
    lenis.stop();
    lenis.start();
  }, [pathname]);

  return null;
}
