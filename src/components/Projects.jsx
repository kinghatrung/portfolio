import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ExternalLink, X, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { GithubIcon } from "./ui/SocialIcons";
import RichText from "./ui/RichText";
import Reveal from "./ui/Reveal";
import content from "../data";

const { projects } = content;
// Numbers follow the display order, so reordering projects renumbers them.
const projectItems = projects.items.map((project, i) => ({ ...project, number: String(i + 1).padStart(2, "0") }));

const fg = (a) => (a === undefined ? "rgb(var(--fg))" : `rgb(var(--fg) / ${a})`);
const ink = (a) => `rgb(var(--ink) / ${a})`;
// Controls that sit on top of a screenshot stay dark in both themes.
const onImageButton = { background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", color: "#f1f5f9" };

// Fallback abstract project preview (CSS-only)
const AbstractPreview = ({ color, number }) => (
  <div style={{ width: "100%", height: "100%", background: "rgb(var(--card))", position: "relative", overflow: "hidden" }}>
    {/* Grid lines */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `linear-gradient(${ink(0.03)} 1px, transparent 1px), linear-gradient(90deg, ${ink(0.03)} 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }}
    />
    {/* Radial glow */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 60% 60% at 50% 50%, ${color}20 0%, transparent 70%)`,
      }}
    />
    {/* Number watermark */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 120,
        fontWeight: 900,
        color: color + "10",
        letterSpacing: "-0.05em",
      }}
    >
      {number}
    </div>
    {/* Decorative shapes */}
    <div
      style={{
        position: "absolute",
        top: 30,
        right: 40,
        width: 60,
        height: 60,
        border: `1px solid ${color}30`,
        transform: "rotate(45deg)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 40,
        left: 30,
        width: 40,
        height: 40,
        border: `1px solid ${color}20`,
        borderRadius: "50%",
      }}
    />
    {/* Horizontal lines */}
    {[0.3, 0.5, 0.7].map((y, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: "10%",
          right: "10%",
          top: `${y * 100}%`,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${color}20, transparent)`,
        }}
      />
    ))}
  </div>
);

// Full-screen viewer for a project's screenshots: arrows/keys step through them, Esc or the backdrop closes.
const Lightbox = ({ images, index, onIndex, onClose }) => {
  const ref = useRef(null);
  const count = images.length;
  const shot = images[index];
  const step = (d) => onIndex((index + d + count) % count);

  useGSAP(() => gsap.from(ref.current, { opacity: 0, duration: 0.25 }), { scope: ref });
  useGSAP(
    () =>
      gsap.fromTo("[data-shot]", { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" }),
    { scope: ref, dependencies: [index] },
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndex((index + 1) % count);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onIndex, onClose]);

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-4 sm:p-10"
      style={{ background: "rgba(0,0,0,0.92)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot viewer"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-lg"
        style={onImageButton}
        aria-label="Close viewer"
      >
        <X size={20} />
      </button>

      <figure className="flex flex-col items-center gap-3 max-w-full" onClick={(e) => e.stopPropagation()}>
        <img
          data-shot
          src={shot.image}
          alt={shot.caption || `Screenshot ${index + 1}`}
          className="rounded-xl"
          style={{ maxWidth: "min(1400px, 100%)", maxHeight: "78vh", objectFit: "contain" }}
        />
        <figcaption className="text-center text-sm" style={{ color: "rgba(241,245,249,0.75)" }}>
          <span style={{ color: "rgba(241,245,249,0.45)", marginRight: 8, fontVariantNumeric: "tabular-nums" }}>
            {index + 1} / {count}
          </span>
          {shot.caption}
        </figcaption>
      </figure>

      {count > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-3 rounded-full"
            style={onImageButton}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-3 rounded-full"
            style={onImageButton}
            aria-label="Next screenshot"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </div>
  );
};

const ProjectModal = ({ project, onClose }) => {
  const overlayRef = useRef(null);
  const [shotIndex, setShotIndex] = useState(null);
  const gallery = project.gallery.filter((shot) => shot.image);

  useGSAP(
    () => {
      gsap.from(overlayRef.current, { opacity: 0, duration: 0.3 });
      gsap.from("[data-panel]", { opacity: 0, scale: 0.94, y: 24, duration: 0.45, ease: "expo.out" });
    },
    { scope: overlayRef },
  );
  // Fade out, then unmount via onClose; the tween ends with the component, so it needs no context cleanup.
  const close = useCallback(
    () => gsap.to(overlayRef.current, { opacity: 0, duration: 0.25, onComplete: onClose }),
    [onClose],
  );

  useEffect(() => {
    if (shotIndex !== null) return; // the lightbox owns the keyboard while open
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shotIndex, close]);

  const linkStyle = { background: ink(0.05), border: `1px solid ${ink(0.08)}`, color: fg(0.7) };

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
        onClick={close}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} details`}
      >
        <div
          data-panel
          className="relative w-full max-w-5xl rounded-2xl overflow-hidden"
          style={{
            background: "rgb(var(--panel))",
            border: `1px solid ${ink(0.08)}`,
            maxHeight: "92vh",
            overflowY: "auto",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Preview image */}
          <div className="relative h-56 sm:h-80 lg:h-96 overflow-hidden">
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
              />
            ) : (
              <AbstractPreview color={project.color} number={project.number} />
            )}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: "linear-gradient(to bottom, transparent 55%, rgb(var(--panel)) 100%)" }}
            />
          </div>

          {/* Close button */}
          <button
            onClick={close}
            className="absolute top-4 right-4 p-2 rounded-lg"
            style={onImageButton}
            aria-label="Close"
          >
            <X size={18} />
          </button>

          {/* Content */}
          <div className="p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <span style={{ fontSize: 11, color: project.color, fontWeight: 700, letterSpacing: "0.2em" }}>
                  {project.number}
                </span>
                <h3
                  style={{
                    fontSize: "clamp(1.4rem, 3vw, 1.9rem)",
                    fontWeight: 700,
                    color: fg(),
                    letterSpacing: "-0.02em",
                    marginTop: 4,
                  }}
                >
                  {project.title}
                </h3>
              </div>
              <div className="flex gap-2">
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={linkStyle}
                    aria-label="View source code"
                  >
                    <GithubIcon size={18} />
                  </a>
                )}
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={linkStyle}
                    aria-label="View live demo"
                  >
                    <ExternalLink size={18} />
                  </a>
                )}
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
              <div>
                <p
                  style={{
                    fontSize: "1rem",
                    lineHeight: 1.8,
                    color: fg(0.65),
                    marginBottom: 20,
                    whiteSpace: "pre-line",
                  }}
                >
                  {project.details || project.description}
                </p>

                {project.features.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {project.features.map((feature, i) => (
                      <li key={i} className="flex gap-2" style={{ fontSize: "0.95rem", color: fg(0.65) }}>
                        <span style={{ color: project.color }} aria-hidden="true">
                          •
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-5">
                {project.facts.length > 0 && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    {project.facts.map((fact, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl"
                        style={{ background: ink(0.03), border: `1px solid ${ink(0.07)}` }}
                      >
                        <dt style={{ fontSize: 11, color: fg(0.45), marginBottom: 2 }}>{fact.label}</dt>
                        <dd style={{ fontSize: "0.9rem", fontWeight: 600, color: fg() }}>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        padding: "4px 12px",
                        borderRadius: 999,
                        background: project.color + "15",
                        border: `1px solid ${project.color}30`,
                        color: project.color,
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-10">
                {gallery.map((shot, i) => (
                  <figure key={i} className="min-w-0">
                    <button
                      onClick={() => setShotIndex(i)}
                      className="group block w-full overflow-hidden rounded-xl"
                      style={{ border: `1px solid ${ink(0.08)}`, aspectRatio: "16 / 10" }}
                      aria-label={`Open screenshot ${i + 1}${shot.caption ? `: ${shot.caption}` : ""}`}
                      data-cursor="view"
                    >
                      <img
                        src={shot.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                    {shot.caption && (
                      <figcaption className="truncate" style={{ fontSize: 12, color: fg(0.45), marginTop: 6 }}>
                        {shot.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {shotIndex !== null && (
        <Lightbox images={gallery} index={shotIndex} onIndex={setShotIndex} onClose={() => setShotIndex(null)} />
      )}
    </>
  );
};

const ProjectCard = ({ project, onClick }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <Reveal
      from={{ y: 260, scale: 0.8, rotationX: 45, transformPerspective: 1000, transformOrigin: "50% 100%" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden cursor-none"
      style={{
        background: "rgb(var(--card))",
        border: `1px solid ${hovered ? project.color + "40" : ink(0.06)}`,
        boxShadow: hovered ? `0 24px 60px rgba(0,0,0,0.25), 0 0 40px ${project.color}15` : "0 8px 32px rgba(0,0,0,0.12)",
        transition: "border-color 0.3s, box-shadow 0.3s",
      }}
      data-cursor="view"
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault(); // Space would otherwise scroll the page
        onClick();
      }}
      aria-label={`View ${project.title} project details`}
    >
      {/* Image area */}
      <div style={{ height: 220, overflow: "hidden", position: "relative" }}>
        <div className="w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
          {/* screenshot zooms out as the card comes in; separate element so the hover scale keeps working */}
          <Reveal className="w-full h-full" from={{ scale: 1.6, opacity: 1 }} scroll={{ end: "clamp(top 35%)" }}>
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <AbstractPreview color={project.color} number={project.number} />
            )}
          </Reveal>
        </div>

        {/* Gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, transparent 30%, rgb(var(--card) / 0.95) 100%)",
            transition: "opacity 0.3s",
          }}
        />

        {/* Number badge */}
        <div
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: "0.2em",
            color: project.color,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {project.number}
        </div>

        {/* Top-right actions */}
        <div
          className="absolute top-3 right-3 flex gap-2"
          style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.25s" }}
        >
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-lg"
              style={onImageButton}
              aria-label="Source code"
            >
              <GithubIcon size={14} />
            </a>
          )}
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-lg"
              style={onImageButton}
              aria-label="Live demo"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3
            style={{
              fontSize: "1.05rem",
              fontWeight: 700,
              color: fg(),
              letterSpacing: "-0.01em",
              lineHeight: 1.3,
            }}
          >
            {project.title}
          </h3>
          <div
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{ color: project.color, flexShrink: 0, marginTop: 2 }}
          >
            <ArrowUpRight size={18} />
          </div>
        </div>

        <p style={{ fontSize: "0.875rem", lineHeight: 1.65, color: fg(0.55), marginBottom: 16 }}>
          {project.description.length > 120 ? `${project.description.substring(0, 120)}...` : project.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech}
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 999,
                background: ink(0.05),
                border: `1px solid ${ink(0.08)}`,
                color: fg(0.55),
              }}
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span style={{ fontSize: 11, color: fg(0.35), padding: "2px 8px" }}>
              +{project.technologies.length - 3}
            </span>
          )}
        </div>
      </div>
    </Reveal>
  );
};

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="relative section-padding" aria-label="Projects">
      <span className="hash-span" />
      <div className="max-container">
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
          {projects.label}
        </Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <Reveal as="h2" split className="display-md">
            <RichText text={projects.heading} />
          </Reveal>
          <Reveal
            as="a"
            from={{ x: 200 }}
            href={projects.viewAllHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-medium flex-shrink-0"
            style={{ color: "#4f8ef7" }}
            data-cursor="open"
          >
            {projects.viewAllLabel} <ArrowUpRight size={16} />
          </Reveal>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {projectItems.map((project) => (
            <ProjectCard key={project.number} project={project} onClick={() => setSelectedProject(project)} />
          ))}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          key={selectedProject.number}
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
};

export default Projects;
