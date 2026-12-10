import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import content from "../../data";

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(true);
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.from("[data-mark]", { opacity: 0, scale: 0.8, duration: 0.5, ease: "power1.out" });
      gsap.from("[data-progress]", { opacity: 0, y: 10, duration: 0.4, delay: 0.3 });
    },
    { scope: ref },
  );

  const finished = progress === 100;
  useGSAP(
    () => {
      if (!finished) return;
      gsap.to(ref.current, {
        opacity: 0,
        duration: 0.4,
        delay: 0.3,
        ease: "power1.inOut",
        onComplete: () => {
          setShow(false);
          onComplete?.();
        },
      });
    },
    { dependencies: [finished] },
  );

  useEffect(() => {
    // Animate progress bar
    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 18 + 6;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
      }
      setProgress(Math.min(current, 100));
    }, 120);

    return () => clearInterval(interval);
  }, []);

  return (
    show && (
        <div
          ref={ref}
          className="fixed inset-0 z-[9990] flex flex-col items-center justify-center"
          style={{ background: "rgb(var(--bg))" }}
          role="status"
          aria-label="Loading portfolio"
        >
          {/* Logo mark */}
          <div
            data-mark
            className="mb-16 flex flex-col items-center gap-6"
          >
            {/* Geometric mark */}
            <div style={{ position: "relative", width: 64, height: 64 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  border: "2px solid rgba(79,142,247,0.5)",
                  transform: "rotate(45deg)",
                  position: "absolute",
                }}
              />
              <div
                style={{
                  width: 40,
                  height: 40,
                  border: "1px solid rgba(79,142,247,0.3)",
                  transform: "rotate(45deg)",
                  position: "absolute",
                  top: 12,
                  left: 12,
                }}
              />
              <div
                style={{
                  width: 8,
                  height: 8,
                  backgroundColor: "#4f8ef7",
                  borderRadius: "50%",
                  position: "absolute",
                  top: 28,
                  left: 28,
                }}
              />
            </div>

            {/* Text */}
            <div className="text-center">
              <p
                style={{
                  fontSize: 11,
                  letterSpacing: "0.4em",
                  color: "rgb(var(--fg) / 0.4)",
                  fontWeight: 500,
                  textTransform: "uppercase",
                }}
              >
                {content.site.loadingText}
              </p>
            </div>
          </div>

          {/* Progress */}
          <div
            data-progress
            className="flex flex-col items-center gap-3"
            style={{ width: 240 }}
          >
            {/* Progress bar */}
            <div
              style={{
                width: "100%",
                height: 1,
                background: "rgb(var(--ink) / 0.08)",
                borderRadius: 1,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  transition: "width 0.15s ease-out",
                  height: "100%",
                  background: "linear-gradient(90deg, #4f8ef7, #22d3ee)",
                  borderRadius: 1,
                  boxShadow: "0 0 8px rgba(79,142,247,0.6)",
                }}
              />
            </div>
            {/* Progress number */}
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.2em",
                color: "rgba(79,142,247,0.7)",
                fontWeight: 500,
              }}
            >
              {Math.round(progress).toString().padStart(2, "0")} %
            </span>
          </div>
        </div>
      )
  );
};

export default LoadingScreen;
