import RichText from "./ui/RichText";
import Reveal from "./ui/Reveal";
import content from "../data";

const { experience } = content;

const TimelineCard = ({ exp, index }) => {
  const isLeft = index % 2 === 0;

  return (
    <Reveal
      from={{ x: isLeft ? -320 : 320, y: 80, rotation: isLeft ? -14 : 14, scale: 0.75 }}
      className="w-full"
    >
      <div
        className="w-full p-5 md:p-6 rounded-2xl glass glass-hover"
        style={{
          maxWidth: 480,
          marginLeft: isLeft ? "auto" : 0,
          marginRight: isLeft ? 0 : "auto",
        }}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="min-w-0">
            <h3
              style={{
                fontSize: "1.05rem",
                fontWeight: 700,
                color: "rgb(var(--fg))",
                marginBottom: 2,
              }}
            >
              {exp.title}
            </h3>

            <p
              style={{
                fontSize: "0.875rem",
                color: "#4f8ef7",
                fontWeight: 600,
              }}
            >
              {exp.company}
            </p>
          </div>

          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.05em",
              color: "rgb(var(--fg) / 0.4)",
              whiteSpace: "nowrap",
              marginTop: 2,
            }}
          >
            {exp.duration}
          </span>
        </div>

        <p
          style={{
            fontSize: "0.9rem",
            lineHeight: 1.7,
            color: "rgb(var(--fg) / 0.55)",
            marginBottom: 16,
          }}
        >
          {exp.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {exp.technologies.map((tech) => (
            <span
              key={tech}
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.05em",
                padding: "3px 10px",
                borderRadius: 999,
                background: "rgba(79,142,247,0.1)",
                border: "1px solid rgba(79,142,247,0.2)",
                color: "#4f8ef7",
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
};

const Experience = () => (
  <section id="experience" className="relative section-padding overflow-hidden" aria-label="Experience">
    <span className="hash-span" />

    <div className="max-container">
      {/* Header */}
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
        {experience.label}
      </Reveal>

      <Reveal
        as="h2"
        split
        className="display-md mb-16"
      >
        <RichText text={experience.heading} />
      </Reveal>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <Reveal
          from={{ scaleY: 0, ease: "none" }}
          // the line grows with the scroll through the whole timeline
          scroll={{ start: "top 70%", end: "clamp(bottom 70%)" }}
          className="
            absolute
            left-[7px]
            md:left-1/2
            top-0
            bottom-0
            w-px
            origin-top
          "
          style={{
            background: "linear-gradient(to bottom, #4f8ef7, rgba(124,58,237,0.5), transparent)",
          }}
        />

        <div className="flex flex-col gap-12">
          {experience.items.map((exp, i) => (
            <div
              key={exp.title + i}
              className="
                relative
                pl-8
                md:pl-0
              "
            >
              {/* Timeline dot */}
              <Reveal
                from={{ scale: 0, ease: "back.out(3)" }}
                className="
                  absolute
                  left-[1px]
                  md:left-1/2
                  top-6
                  -translate-x-1/2
                "
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: "#4f8ef7",
                  border: "3px solid rgb(var(--bg))",
                  boxShadow: "0 0 12px rgba(79,142,247,0.6)",
                  zIndex: 2,
                }}
              />

              {/* Mobile */}
              <div className="md:hidden w-full min-w-0">
                <TimelineCard exp={exp} index={i} />
              </div>

              {/* Desktop */}
              <div className="hidden md:grid md:grid-cols-2 md:gap-8">
                {i % 2 === 0 ? (
                  <>
                    <div />
                    <TimelineCard exp={exp} index={i} />
                  </>
                ) : (
                  <>
                    <TimelineCard exp={exp} index={i} />
                    <div />
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Experience;
