import { useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import { MailIcon } from "./ui/SocialIcons";
import RichText from "./ui/RichText";
import Reveal from "./ui/Reveal";
import content from "../data";
import { socialIcons } from "../data/socialIcons";

const { contact } = content;
const EMAIL = contact.email;

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section id="contact" className="relative section-padding overflow-hidden" aria-label="Contact">
      <span className="hash-span" />

      {/* Background glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(79,142,247,0.06) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(79,142,247,0.3), transparent)",
        }}
      />

      <div className="max-container relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <Reveal
            as="p"
            split
            style={{
              fontSize: 12,
              letterSpacing: "0.35em",
              color: "#4f8ef7",
              fontWeight: 600,
              textTransform: "uppercase",
              marginBottom: 24,
            }}
          >
            {contact.label}
          </Reveal>

          <Reveal
            as="h2"
            split
            className="display-lg mb-6"
            style={{ lineHeight: 1.05 }}
          >
            <RichText text={contact.heading} />
          </Reveal>

          <Reveal
            as="p"
            from={{ y: 140, skewY: 5 }}
            style={{
              fontSize: "1.05rem",
              lineHeight: 1.75,
              color: "rgb(var(--fg) / 0.5)",
              marginBottom: 48,
              maxWidth: 480,
            }}
          >
            {contact.description}
          </Reveal>

          {/* Primary CTA */}
          <Reveal
            from={{ y: 200, scale: 0.6, rotationX: 40, transformPerspective: 800 }}
            className="flex flex-col sm:flex-row gap-4 mb-16"
          >
            <a
              href={`mailto:${EMAIL}`}
              className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base transition-all duration-300"
              style={{
                background: "linear-gradient(135deg, #4f8ef7, #7c3aed)",
                color: "#fff",
                boxShadow: "0 4px 32px rgba(79,142,247,0.35)",
                letterSpacing: "-0.01em",
              }}
              data-cursor="open"
            >
              {contact.ctaLabel}
              <ArrowUpRight
                size={20}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </a>
            <button
              onClick={copyEmail}
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-base transition-all duration-200"
              style={{
                background: "rgb(var(--ink) / 0.04)",
                border: "1px solid rgb(var(--ink) / 0.1)",
                color: "rgb(var(--fg) / 0.7)",
              }}
              data-cursor="hover"
              aria-label="Copy email address"
            >
              {copied ? <Check size={18} style={{ color: "#22d3ee" }} /> : <Copy size={18} />}
              {copied ? "Copied!" : EMAIL}
            </button>
          </Reveal>

          {/* Social links */}
          <Reveal
            from={{ y: 140, rotation: 12, scale: 0.6, stagger: 0.1 }}
            className="flex flex-wrap justify-center items-center gap-4"
          >
            {contact.socials.map((link) => {
              const Icon = socialIcons[link.icon] || MailIcon;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors duration-200"
                  style={{
                    background: "rgb(var(--ink) / 0.04)",
                    border: "1px solid rgb(var(--ink) / 0.08)",
                    color: "rgb(var(--fg) / 0.6)",
                  }}
                  data-cursor="open"
                  aria-label={link.label}
                >
                  <Icon size={16} />
                  {link.label}
                </a>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
