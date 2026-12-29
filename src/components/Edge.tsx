"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Remap only the last 40 CSS pixels. The sampling slope approaches zero
// at the bottom, stretching the source into vertical streaks.
const bands = Array.from({ length: 8 }, (_, i) => {
  const t = (i + 0.5) / 8;
  return { name: "at-strip-" + i, offset: Math.round(20 * t * t), y: i * 5 };
});

export function Edge() {
  const path = usePathname();
  const edge = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const node = edge.current!,
      button = top.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0,
      timer = 0,
      fast = false,
      last = scrollY,
      stamp = performance.now();
    const setSpeed = (v: boolean) => {
      fast = v;
      node.toggleAttribute("data-fast", v);
    };
    setSpeed(false);
    function draw() {
      frame = 0;
      const max = root.scrollHeight - innerHeight;
      const now = performance.now();
      const velocity = Math.abs(scrollY - last) / Math.max(8, now - stamp);
      last = scrollY;
      stamp = now;
      if (!motion.matches && velocity > 1.45) {
        if (!fast) setSpeed(true);
        clearTimeout(timer);
        timer = window.setTimeout(() => setSpeed(false), 160);
      }
      node.style.setProperty(
        "--edge-alpha",
        String(Math.min(1, Math.max(0, (max - scrollY) / 80))),
      );
      button.hidden = scrollY < innerHeight * 0.8;
      root.style.setProperty(
        "--read",
        Math.min(1, Math.max(0, scrollY / Math.max(1, max))).toString(),
      );
      root.toggleAttribute("data-scrolled", scrollY > 8);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    draw();
    return () => {
      resize.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);
  return (
    <>
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "fixed" }}
      >
        <defs>
          {bands.map((b) => (
            <filter key={b.name} id={b.name} colorInterpolationFilters="sRGB">
              <feOffset dx="0" dy={b.offset} />
              <feGaussianBlur stdDeviation={"0.25 " + (0.35 + b.offset / 8)} />
            </filter>
          ))}
        </defs>
      </svg>
      <div ref={edge} className="at-edge" aria-hidden="true">
        {bands.map((b) => (
          <i
            key={b.name}
            style={{
              backdropFilter: "url(#" + b.name + ")",
              clipPath: "inset(" + b.y + "px 0 " + (35 - b.y) + "px 0)",
            }}
          />
        ))}
      </div>
      {path.startsWith("/guides/") && (
        <div className="at-read" aria-hidden="true" />
      )}
      <button
        hidden
        ref={top}
        type="button"
        className="at-top"
        aria-label="Наверх"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          })
        }
      >
        ↑
      </button>
    </>
  );
}
