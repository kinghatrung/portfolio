import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Reveal from "./ui/Reveal";
import content from "../data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const { showcase } = content;

// Lines cycle through two glass pills (small, then indented) and one big gradient line set further right.
const INDENTS = ["0%", "7%", "30%"];
const isBig = (i) => i % 3 === 2;
// Bigger lines travel further, so the bands drift at different depths.
const SPEEDS = [0.6, 1, 1.7];

// Same look as the hero's status badge: tinted glass, thin accent border, glowing dot.
const pillStyle = (color) => ({
  fontSize: "clamp(1.3rem, 3vw, 2.4rem)",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  lineHeight: 1.2,
  gap: "0.45em",
  padding: "0.3em 0.75em",
  background: color + "14",
  border: `1px solid ${color}40`,
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  color: "rgb(var(--fg))",
});

// Same treatment as the gradient words in section headings, running from the accent into the text colour.
const bigStyle = (color) => ({
  fontSize: "clamp(2.6rem, 8vw, 7rem)",
  fontWeight: 700,
  letterSpacing: "-0.03em",
  lineHeight: 1.05,
  background: `linear-gradient(90deg, ${color} 0%, rgb(var(--fg)) 110%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
});

const Showcase = () => {
  const ref = useRef(null);

  // Each band slides right as the section scrolls past; scrubbed, so scrolling up slides it back left.
  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray("[data-band]").forEach((band, i) => {
        const distance = () => window.innerWidth * 0.18 * SPEEDS[i % SPEEDS.length];
        gsap.fromTo(
          band,
          { x: () => -distance() },
          {
            x: distance,
            ease: "none",
            scrollTrigger: {
              trigger: ref.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true, // distances follow the window width
            },
          },
        );
      });
    },
    { scope: ref },
  );

  if (!showcase.lines.length) return null;

  return (
    <section ref={ref} id="showcase" className="relative overflow-hidden py-24 sm:py-32" aria-label="Highlights">
      <div className="max-container px-6 sm:px-8 flex flex-col gap-5 sm:gap-7">
        {showcase.lines.map((line, i) => (
          <div key={i} style={{ paddingLeft: INDENTS[i % INDENTS.length] }}>
            {isBig(i) ? (
              <p data-band className="inline-block whitespace-nowrap" style={bigStyle(line.color)}>
                {line.text}
              </p>
            ) : (
              <p
                data-band
                className="inline-flex items-center whitespace-nowrap rounded-full"
                style={pillStyle(line.color)}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "0.32em",
                    height: "0.32em",
                    borderRadius: "50%",
                    background: line.color,
                    boxShadow: `0 0 12px ${line.color}`,
                    flexShrink: 0,
                  }}
                />
                {line.text}
              </p>
            )}
          </div>
        ))}

        {showcase.description && (
          <Reveal
            as="p"
            from={{ y: 80 }}
            className="max-w-xl mt-10"
            style={{ fontSize: "clamp(1.1rem, 2vw, 1.5rem)", lineHeight: 1.5, color: "rgb(var(--fg) / 0.85)" }}
          >
            {showcase.description}
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default Showcase;
