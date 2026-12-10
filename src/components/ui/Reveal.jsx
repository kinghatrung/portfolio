import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Trigger positions are measured once; when the page height changes (skill filter, lazy images) everything
// below shifts, so re-measure. Without this an element could stay half-faded at its old position.
let refreshTimer;
new ResizeObserver(() => {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
}).observe(document.body);

/**
 * Animates its element (or, when `from.stagger` is set, its children not marked `data-static`) in from the
 * `from` vars, scrubbed by scroll position: scrolling down plays it as the element rises from the bottom of
 * the viewport, scrolling up rewinds it. Example: <Reveal as="h2" from={{ y: 80 }}>.
 * `split` slides each word up out of its own mask instead (the heading reveal from gsap.com).
 * `play` instead runs it once on mount, on a clock (`from.duration`/`from.delay`): for load-time entrances.
 * `scroll` overrides the ScrollTrigger options (start/end).
 */
const Reveal = ({ as: Tag = "div", from, play = false, split = false, scroll, children, ...props }) => {
  const ref = useRef(null);

  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;

    if (play) {
      const targets = from?.stagger ? [...el.children].filter((c) => !c.hasAttribute("data-static")) : el;
      gsap.from(targets, { opacity: 0, duration: 0.6, ease: "expo.out", ...from });
      return;
    }

    // Reverted with the gsap context on unmount, which restores the original text nodes.
    const targets = split
      ? SplitText.create(el, { type: "words", mask: "words", wordsClass: "split-word" }).words
      : from?.stagger
        ? [...el.children].filter((c) => !c.hasAttribute("data-static"))
        : el;

    // Time-based options mean nothing when scroll drives the progress.
    const vars = { ...from };
    delete vars.delay;
    delete vars.duration;
    gsap.from(targets, {
      ...(split ? { yPercent: 130, rotation: 10, transformOrigin: "0% 100%", stagger: 0.12 } : { opacity: 0 }),
      ease: "power2.out",
      ...vars,
      scrollTrigger: {
        // A transformed element is measured where the from-state puts it (e.g. 260px lower), which would push
        // its end point down; when the element itself moves, measure its untransformed parent instead.
        trigger: targets === el ? el.parentElement : el,
        start: "top bottom",
        // clamp: elements near the page end still finish when the scroll can't go further
        end: "clamp(top 55%)",
        scrub: 0.8,
        ...scroll,
      },
    });
  });

  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
};

export default Reveal;
