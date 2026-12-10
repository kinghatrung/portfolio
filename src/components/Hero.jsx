import { useRef, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ExternalLink } from "lucide-react";
import { GithubIcon } from "./ui/SocialIcons";
import { Suspense, lazy } from "react";
import RichText from "./ui/RichText";
import Reveal from "./ui/Reveal";
import content from "../data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HeroScene = lazy(() => import("./three/HeroScene"));
const { hero } = content;

const Hero = () => {
  const mouse = useRef({ x: 0, y: 0 });

  const onMouseMove = useCallback((e) => {
    const { innerWidth, innerHeight } = window;
    mouse.current = {
      x: (e.clientX / innerWidth - 0.5) * 2,
      y: -(e.clientY / innerHeight - 0.5) * 2,
    };
  }, []);

  // Parallax as the hero scrolls away: the text drifts up and fades, the 3D scene lags behind. Scrubbed, so
  // scrolling back up rewinds it.
  const sectionRef = useRef(null);
  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const scrollTrigger = { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: 0.8 };
      gsap.to("[data-parallax=text]", { y: -180, opacity: 0, ease: "none", scrollTrigger });
      gsap.to("[data-parallax=scene]", { y: 160, ease: "none", scrollTrigger: { ...scrollTrigger } });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full min-h-screen flex items-center overflow-hidden"
      onMouseMove={onMouseMove}
      aria-label="Hero"
    >
      <div className="max-container section-padding w-full">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[80vh]">
          {/* Left — Text */}
          <Reveal
            play
            data-parallax="text"
            className="flex-1 flex flex-col justify-center z-10"
            from={{ y: 40, duration: 0.7, stagger: 0.12, delay: 0.2 }}
          >
            {/* Status badge */}
            {hero.badge && (
              <div className="mb-6">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    background: "rgba(79,142,247,0.1)",
                    border: "1px solid rgba(79,142,247,0.25)",
                    color: "#4f8ef7",
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: "#22d3ee",
                      display: "inline-block",
                      boxShadow: "0 0 8px #22d3ee",
                    }}
                  />
                  {hero.badge}
                </span>
              </div>
            )}

            {/* Main heading */}
            {/* Not animated: it is the largest element, and fading it in delayed LCP (it plays behind the loading screen anyway). */}
            <h1 data-static className="display-xl mb-4" style={{ color: "rgb(var(--fg))" }}>
              <RichText text={hero.heading} />
              <span style={{ color: "rgba(79,142,247,0.6)" }}>{hero.headingSuffix}</span>
            </h1>

            {/* Role */}
            <h2
              className="display-md mb-6"
              style={{ color: "rgb(var(--fg) / 0.5)", fontWeight: 600 }}
            >
              {hero.role}
            </h2>

            {/* Description */}
            <p
              className="mb-10 max-w-lg"
              style={{ fontSize: "clamp(1rem, 2vw, 1.15rem)", lineHeight: 1.7, color: "rgb(var(--fg) / 0.55)" }}
            >
              {hero.description}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-12">
              <a
                href={hero.primaryCtaHref}
                onClick={(e) => {
                  if (!hero.primaryCtaHref.startsWith("#")) return;
                  e.preventDefault();
                  document.getElementById(hero.primaryCtaHref.slice(1))?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, #4f8ef7, #7c3aed)",
                  color: "#fff",
                  boxShadow: "0 4px 24px rgba(79,142,247,0.3)",
                }}
                data-cursor="view"
                aria-label="View my projects"
              >
                {hero.primaryCtaLabel}
                <ExternalLink
                  size={16}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
              <a
                href={hero.secondaryCtaHref}
                rel="noopener noreferrer"
                target="_blank"
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
                style={{
                  background: "rgb(var(--ink) / 0.04)",
                  border: "1px solid rgb(var(--ink) / 0.1)",
                  color: "rgb(var(--fg) / 0.8)",
                }}
                data-cursor="open"
              >
                <GithubIcon size={16} />
                {hero.secondaryCtaLabel}
              </a>
            </div>

            {/* Social links */}
            <div className="flex items-center gap-6">
              {hero.status && (
                <span style={{ fontSize: 12, color: "rgb(var(--fg) / 0.3)", letterSpacing: "0.1em" }}>{hero.status}</span>
              )}
              {hero.status && hero.location && <div style={{ width: 40, height: 1, background: "rgb(var(--ink) / 0.1)" }} />}
              {hero.location && (
                <span style={{ fontSize: 12, color: "rgb(var(--fg) / 0.3)", letterSpacing: "0.1em" }}>{hero.location}</span>
              )}
            </div>
          </Reveal>

          {/* Right — 3D Scene */}
          <Reveal
            play
            data-parallax="scene"
            from={{ scale: 0.8, duration: 1, delay: 0.4 }}
            className="flex-1 relative"
            style={{ minHeight: 400, maxWidth: 500, width: "100%" }}
            aria-hidden="true"
          >
            {/* Glow behind 3D */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "radial-gradient(ellipse 70% 70% at 50% 50%, rgba(79,142,247,0.12) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
            />
            <Suspense fallback={<div style={{ width: "100%", height: 400 }} />}>
              <div style={{ width: "100%", height: 500 }}>
                <HeroScene mouse={mouse} />
              </div>
            </Suspense>
          </Reveal>
        </div>
      </div>

      {/* Scroll indicator */}
      <Reveal
        play
        from={{ y: -10, delay: 1.5, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        aria-label="Scroll down"
      >
        <span style={{ fontSize: 10, letterSpacing: "0.3em", color: "rgb(var(--fg) / 0.3)", fontWeight: 500 }}>
          {hero.scrollLabel}
        </span>
        {/* CSS, not a JS tween: a JS loop restyled this every frame forever, even after scrolling away. */}
        <div className="scroll-hint">
          <ArrowDown size={16} style={{ color: "rgba(79,142,247,0.5)" }} />
        </div>
      </Reveal>

      {/* Bottom fade */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 120,
          background: "linear-gradient(to bottom, transparent, rgb(var(--bg)))",
          pointerEvents: "none",
        }}
      />
    </section>
  );
};

export default Hero;
