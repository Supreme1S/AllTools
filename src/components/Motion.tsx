"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(.2,.8,.2,1)";

export function Count({ value }: { value: number }) {
  return (
    <span className="at-count" key={value}>
      {value}
    </span>
  );
}

// Keep native links, history and Next's route cache. Only coordinate the
// visual snapshots for a direct, unmodified click on a project.
export function Motion() {
  const path = usePathname(),
    router = useRouter();
  const pending = useRef<null | (() => void)>(null);
  const origin = useRef<{ from: string; to: string; y: number } | null>(null);
  const tip = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    pending.current?.();
    pending.current = null;
    const page = document.querySelector("main > .page-wrap");
    if (page && !calm() && !document.documentElement.hasAttribute("data-morph"))
      page.animate(
        [
          { opacity: 0.55, translate: "0 5px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 225, easing: ease },
      );
  }, [path]);
  useEffect(() => {
    const root = document.documentElement;
    const tooltip = tip.current!;
    let timer = 0,
      frame = 0;
    let current: HTMLElement | null = null;
    const clean = () => {
      root.removeAttribute("data-morph");
      document
        .querySelectorAll("[data-origin]")
        .forEach((el) => el.removeAttribute("data-origin"));
    };
    function mark(url: string) {
      const card = Array.from(
        document.querySelectorAll<HTMLAnchorElement>(".catalog-card-shell a"),
      ).find((a) => a.pathname === url);
      card?.closest(".catalog-card-shell")?.setAttribute("data-origin", "");
      return !!card;
    }
    function click(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        !(e.target instanceof Element)
      )
        return;
      const a = e.target.closest("a");
      if (!a || a.target || a.origin !== location.origin) return;
      const previous = origin.current;
      const back =
        a.matches(".back-link") &&
        previous?.to === location.pathname &&
        previous.from.split("?")[0] === a.pathname;
      const enter =
        a.closest(".catalog-card-shell") &&
        /^\/(ai|tools)\/[^/]+$/.test(a.pathname);
      if (!back && !enter) {
        origin.current = null;
        return;
      }
      if (enter)
        origin.current = {
          from: location.pathname + location.search,
          to: a.pathname,
          y: scrollY,
        };
      const go = () =>
        back ? router.back() : router.push(a.pathname + a.search);
      if (calm() || !document.startViewTransition) {
        if (back) {
          e.preventDefault();
          go();
        }
        return;
      }
      if (root.hasAttribute("data-morph")) return;
      e.preventDefault();
      root.dataset.morph = back ? "out" : "in";
      if (enter) mark(a.pathname);
      const transition = document.startViewTransition(async () => {
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(resolve, 700);
          pending.current = () => {
            clearTimeout(timeout);
            resolve();
          };
          go();
        });
        if (back && previous && location.pathname === a.pathname) {
          window.scrollTo({ top: previous.y, behavior: "instant" });
          mark(previous.to);
          origin.current = null;
        }
      });
      transition.finished.then(clean, clean);
    }
    function hide() {
      clearTimeout(timer);
      tooltip.hidden = true;
    }
    function over(e: Event) {
      if (!(e.target instanceof Element)) return;
      const target = e.target.closest<HTMLElement>(
        ".header-link,.tab-bar .tab",
      );
      if (target) {
        const bar = target.parentElement!;
        bar.style.setProperty("--x", target.offsetLeft + "px");
        bar.style.setProperty("--w", target.offsetWidth + "px");
        bar.style.setProperty("--y", target.offsetTop + "px");
        bar.style.setProperty("--h", target.offsetHeight + "px");
        bar.classList.add("at-lit");
      }
      const b = e.target.closest<HTMLElement>("button[aria-label][data-tip]");
      if (!b) return;
      hide();
      timer = window.setTimeout(() => {
        if (!b.isConnected) return;
        const rect = b.getBoundingClientRect();
        tooltip.textContent = b.dataset.tip || "";
        tooltip.hidden = false;
        tooltip.style.left =
          Math.max(
            8,
            Math.min(
              innerWidth - tooltip.offsetWidth - 8,
              rect.left + (rect.width - tooltip.offsetWidth) / 2,
            ),
          ) + "px";
        tooltip.style.top =
          (rect.top > 95
            ? rect.top - tooltip.offsetHeight - 6
            : rect.bottom + 6) + "px";
      }, 440);
    }
    function out(e: Event) {
      hide();
      const bar = e.target instanceof Element && e.target.closest(".at-lit");
      const next = (e as PointerEvent).relatedTarget;
      if (bar && (!(next instanceof Node) || !bar.contains(next)))
        bar.classList.remove("at-lit");
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse" || calm() || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const card =
          e.target instanceof Element
            ? e.target.closest<HTMLElement>(
                ".catalog-card-shell,.tier-catalog-card",
              )
            : null;
        if (card !== current) current?.removeAttribute("data-lit");
        current = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
        card.setAttribute("data-lit", "");
      });
    }
    document.addEventListener("click", click, true);
    document.addEventListener("pointermove", pointer);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", over);
    document.addEventListener("focusout", out);
    document.addEventListener("pointerdown", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      hide();
      cancelAnimationFrame(frame);
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointermove", pointer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", over);
      document.removeEventListener("focusout", out);
      document.removeEventListener("pointerdown", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, [router]);
  return <span hidden aria-hidden="true" ref={tip} className="at-tip" />;
}

// Animate only cards that survive a filter change, using their last viewport positions.
export function useReflow() {
  const last = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const next = new Map<string, DOMRect>();
    const items = document.querySelectorAll<HTMLElement>(
      ".catalog-card-grid .catalog-card-shell",
    );
    for (const node of items) {
      const key = node.querySelector("a")?.pathname;
      if (!key) continue;
      const r = node.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      next.set(key, r);
      const old = last.current.get(key);
      if (!old || calm()) continue;
      const x = old.left - r.left,
        y = old.top - r.top;
      if (Math.abs(y) > innerHeight * 0.65) continue;
      if (Math.abs(x) + Math.abs(y) > 3)
        node.animate(
          [{ translate: x + "px " + y + "px" }, { translate: "0 0" }],
          { duration: 270, easing: ease },
        );
    }
    last.current = next;
  });
}
