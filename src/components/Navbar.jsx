import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, X, Sun, Moon } from "lucide-react";
import Reveal from "./ui/Reveal";
import content, { navLinks } from "../data";

const { header } = content;

// index.html sets data-theme before first paint; this keeps it and the saved choice in sync.
const useTheme = () => {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // storage blocked (private mode): the theme still applies for this visit
    }
    setTheme(next);
  };
  return [theme, toggle];
};

const Navbar = () => {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // The menu stays mounted so it can animate out; autoAlpha also hides it from focus and screen readers.
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!mobileOpen) {
        gsap.to(menu, { autoAlpha: 0, duration: 0.25 });
        return;
      }
      gsap.to(menu, { autoAlpha: 1, duration: 0.25 });
      gsap.fromTo(
        menu.querySelectorAll("[data-menu-item]"),
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.07, ease: "expo.out" },
      );
    },
    { dependencies: [mobileOpen] },
  );

  const handleNavClick = (id, title) => {
    setActive(title);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const themeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4"
        role="navigation"
        aria-label="Main navigation"
      >
        <Reveal
          play
          from={{ y: -80, duration: 0.6 }}
          className="flex items-center justify-between w-full max-w-5xl px-6 py-3 rounded-2xl"
          style={{
            background: scrolled ? "rgb(var(--bg) / 0.85)" : "rgb(var(--bg) / 0.5)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgb(var(--ink) / 0.07)",
            boxShadow: scrolled ? "0 8px 32px rgba(0,0,0,0.4)" : "none",
            transition: "background 0.4s ease, box-shadow 0.4s ease",
          }}
        >
          {/* Logo */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActive("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 group"
            aria-label="Return to top"
          >
            <div
              style={{
                width: 32,
                height: 32,
                border: "1.5px solid rgba(79,142,247,0.6)",
                transform: "rotate(45deg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "border-color 0.3s",
              }}
              className="group-hover:border-blue-400"
            >
              <div style={{ width: 8, height: 8, backgroundColor: "#4f8ef7", borderRadius: "50%" }} />
            </div>
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "rgb(var(--fg))",
              }}
            >
              {header.logoText}
              <span style={{ color: "#4f8ef7" }}>{header.logoSuffix}</span>
            </span>
          </a>

          {/* Desktop nav links */}
          <ul className="hidden md:flex items-center gap-1" role="list">
            {navLinks.map((link) => (
              <li key={link.id}>
                <button
                  onClick={() => handleNavClick(link.id, link.title)}
                  className="relative px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                  style={{
                    color: active === link.title ? "rgb(var(--fg))" : "rgb(var(--fg) / 0.5)",
                    background: active === link.title ? "rgba(79,142,247,0.1)" : "transparent",
                    boxShadow: active === link.title ? "inset 0 0 0 1px rgba(79,142,247,0.2)" : "none",
                  }}
                  aria-current={active === link.title ? "page" : undefined}
                >
                  {link.title}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg transition-colors duration-200"
              style={{ color: "rgb(var(--fg))", background: "rgb(var(--ink) / 0.05)" }}
              aria-label={themeLabel}
              title={themeLabel}
              data-cursor="hover"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Desktop CTA */}
            <a
              href={header.ctaHref}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              style={{
                background: "rgba(79,142,247,0.1)",
                border: "1px solid rgba(79,142,247,0.3)",
                color: "#4f8ef7",
              }}
              data-cursor="open"
            >
              {header.ctaLabel}
            </a>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              style={{ color: "rgb(var(--fg))", background: "rgb(var(--ink) / 0.05)" }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </Reveal>
      </nav>

      {/* Mobile fullscreen menu */}
      <div
        ref={menuRef}
        className="fixed inset-0 z-40 flex flex-col md:hidden"
        style={{ background: "rgb(var(--bg) / 0.97)", backdropFilter: "blur(20px)", visibility: "hidden", opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="flex flex-col items-center justify-center h-full gap-2">
          {navLinks.map((link) => (
            <div key={link.id} data-menu-item>
              <button
                onClick={() => handleNavClick(link.id, link.title)}
                className="block text-center px-8 py-3 rounded-xl transition-all duration-200"
                style={{
                  fontSize: "clamp(1.8rem, 6vw, 3rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: active === link.title ? "#4f8ef7" : "rgb(var(--fg) / 0.7)",
                }}
              >
                {link.title}
              </button>
            </div>
          ))}
          <a
            data-menu-item
            href={header.ctaHref}
            className="mt-8 px-8 py-3 rounded-xl font-semibold text-lg"
            style={{
              background: "rgba(79,142,247,0.15)",
              border: "1px solid rgba(79,142,247,0.3)",
              color: "#4f8ef7",
            }}
            onClick={() => setMobileOpen(false)}
          >
            {header.ctaLabel}
          </a>
        </div>
      </div>
    </>
  );
};

export default Navbar;
