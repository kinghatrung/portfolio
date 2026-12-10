import { Suspense, lazy } from "react";
import {
  MapPin,
  Code2,
  Layers,
  Zap,
  Sparkles,
  Rocket,
  Heart,
  Star,
  Globe,
  Cpu,
  Palette,
  Shield,
  Terminal,
  Smartphone,
} from "lucide-react";
import RichText from "./ui/RichText";
import Reveal from "./ui/Reveal";
import content from "../data";

const FloatingGeometry = lazy(() => import("./three/FloatingGeometry"));
const { about } = content;

// Keep in sync with HIGHLIGHT_ICONS in admin/schema.js
const icons = { Code2, Layers, Zap, Sparkles, Rocket, Heart, Star, Globe, Cpu, Palette, Shield, Terminal, Smartphone };

const About = () => (
  <section id="about" className="relative section-padding" aria-label="About">
    <span className="hash-span" />
    <div className="max-container">
      {/* Label */}
      <Reveal
        as="p"
        split
        style={{
          fontSize: 12,
          letterSpacing: "0.35em",
          color: "#4f8ef7",
          fontWeight: 600,
          textTransform: "uppercase",
          marginBottom: 16,
        }}
      >
        {about.label}
      </Reveal>

      <div className="flex flex-col lg:flex-row items-start gap-16">
        {/* Left — bio */}
        <Reveal className="flex-1 space-y-6" from={{ y: 160, skewY: 6, stagger: 0.2 }}>
          <Reveal as="h2" split data-static className="display-md">
            <RichText text={about.heading} />
          </Reveal>

          {about.paragraphs.map((paragraph, i) => (
            <p
              key={i}
              style={{ fontSize: "1.05rem", lineHeight: 1.8, color: "rgb(var(--fg) / 0.6)" }}
            >
              {paragraph}
            </p>
          ))}

          {/* Highlights */}
          <div className="flex flex-col gap-3 pt-2">
            {about.highlights.map((h, i) => {
              const Icon = icons[h.icon] || Sparkles;
              return (
                <div key={i} className="flex items-center gap-3" style={{ color: "rgb(var(--fg) / 0.7)" }}>
                  <span style={{ color: "#4f8ef7" }}>
                    <Icon size={18} />
                  </span>
                  <span style={{ fontSize: "0.95rem" }}>{h.text}</span>
                </div>
              );
            })}
          </div>

          {/* Location */}
          {about.location && (
            <div className="flex items-center gap-2 pt-2">
              <MapPin size={14} style={{ color: "#4f8ef7" }} />
              <span style={{ fontSize: "0.9rem", color: "rgb(var(--fg) / 0.4)" }}>{about.location}</span>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
            {about.stats.map((s, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center p-4 rounded-xl"
                style={{ background: "rgb(var(--ink) / 0.03)", border: "1px solid rgb(var(--ink) / 0.07)" }}
              >
                <span
                  style={{
                    fontSize: "clamp(1.4rem, 3vw, 2rem)",
                    fontWeight: 700,
                    letterSpacing: "-0.03em",
                    color: "#4f8ef7",
                  }}
                >
                  {s.value}
                </span>
                <span style={{ fontSize: 11, color: "rgb(var(--fg) / 0.4)", marginTop: 4, textAlign: "center" }}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Right — 3D object */}
        <Reveal
          from={{ scale: 0.2, rotation: -60, y: 200 }}
          className="flex-shrink-0 lg:w-80 w-full"
          style={{ height: 320 }}
          aria-hidden="true"
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(124,58,237,0.12) 0%, transparent 70%)",
                borderRadius: 24,
              }}
            />
            <Suspense fallback={null}>
              <FloatingGeometry />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default About;
