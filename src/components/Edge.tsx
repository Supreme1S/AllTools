"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Remap only the last 40 CSS pixels. The sampling slope approaches zero
// at the bottom, stretching the source into vertical streaks.
const bands = Array.from({ length: 12 }, (_, i) => {
  const t = (i + 0.5) / 12;
  return {
    name: "strip" + i,
    y: (100 * i) / 12 + "%",
    color: "rgb(128," + Math.round(128 - 77 * t * t) + ",0)",
  };
});

export function Edge() {
  const path = usePathname();
  const edge = useRef<HTMLDivElement>(null),
    map = useRef<SVGFEDisplacementMapElement>(null);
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
      map.current?.setAttribute("scale", v ? "67" : "64");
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
      node.style.opacity = String(
        Math.min(1, Math.max(0, (max - scrollY) / 80)),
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
          <filter
            id="at-gravity"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            {bands.map((b) => (
              <feFlood
                key={b.name}
                result={b.name}
                x="0%"
                y={b.y}
                width="100%"
                height="9.5%"
                floodColor={b.color}
              />
            ))}
            <feMerge>
              {bands.map((b) => (
                <feMergeNode key={b.name} in={b.name} />
              ))}
            </feMerge>
            <feGaussianBlur
              stdDeviation="0 1.65"
              edgeMode="duplicate"
              result="lens"
            />
            <feDisplacementMap
              ref={map}
              in="SourceGraphic"
              in2="lens"
              scale="64"
              xChannelSelector="R"
              yChannelSelector="G"
            />
            <feGaussianBlur stdDeviation="0.35 0.65" />
          </filter>
        </defs>
      </svg>
      <div ref={edge} className="at-edge" aria-hidden="true" />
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
