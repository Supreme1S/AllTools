"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function Edge() {
  const path = usePathname();
  const top = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const button = top.current!;
    let frame = 0;
    function draw() {
      frame = 0;
      const max = root.scrollHeight - innerHeight;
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
    };
  }, []);
  return (
    <>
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
