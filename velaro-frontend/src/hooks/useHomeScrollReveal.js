import { useEffect } from "react";

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

// Scrollytelling + Sticky Pinning engine for Homepage sections (stops before ContactSection).
export default function useHomeScrollReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stages = [];
    let standaloneElements = [];
    let frame = 0;
    const shifts = new WeakMap();
    const focused = new WeakSet();

    const applyElementState = (element, progress) => {
      const p = preference.matches || focused.has(element) ? 1 : clamp(progress, 0, 1);
      // Smooth cubic ease-out after a distinct threshold so elements visibly emerge on scroll
      const eased = 1 - Math.pow(1 - p, 3);
      const shift = (1 - eased) * 68;
      const scale = 0.92 + eased * 0.08;
      const blur = (1 - eased) * 4.5;

      element.style.setProperty("--reveal-opacity", eased.toFixed(3));
      element.style.setProperty("--reveal-shift", `${shift.toFixed(2)}px`);
      element.style.setProperty("--reveal-scale", scale.toFixed(4));
      element.style.setProperty("--reveal-blur", `${blur.toFixed(2)}px`);
      shifts.set(element, shift);
    };

    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const width = window.innerWidth;
      const stickyTop = 72;
      const canPinDesktop = width >= 1024 && height >= 660 && !preference.matches;

      stages.forEach(({ stage, viewport, items }) => {
        const stageRect = stage.getBoundingClientRect();
        const viewportHeight = viewport ? viewport.offsetHeight : stageRect.height;
        const fitsInViewport = viewportHeight <= height - stickyTop + 40;
        const isPinnedStage = canPinDesktop && Boolean(viewport) && fitsInViewport;

        stage.classList.toggle("is-pinned-stage", isPinnedStage);

        if (isPinnedStage) {
          const pinDistance = Math.max(120, stageRect.height - viewportHeight);
          const entryLead = height * 0.38;
          const totalTravel = entryLead + pinDistance * 0.88;
          const scrolled = height * 0.52 - stageRect.top;
          const stageProgress = clamp(scrolled / totalTravel, 0, 1);

          stage.style.setProperty("--stage-progress", stageProgress.toFixed(4));

          // Dispatch custom progress event for interactive pinned stages (e.g., CraftsmanshipShowcase)
          if (stage.dataset.scrollStage === "craftsmanship") {
            const pinOnlyProgress = clamp((stickyTop - stageRect.top) / Math.max(1, pinDistance * 0.88), 0, 1);
            stage.dispatchEvent(
              new CustomEvent("velaro:stageprogress", {
                detail: { progress: pinOnlyProgress, stageProgress },
              })
            );
          }

          const maxStep = items.reduce(
            (max, item) => Math.max(max, Number(item.dataset.scrollReveal) || 0),
            0
          );

          items.forEach((item) => {
            const step = Number(item.dataset.scrollReveal) || 0;
            const windowSpan = Math.min(0.36, 1 / Math.max(1.6, maxStep + 1.25));
            const stepStart =
              maxStep === 0
                ? 0
                : (step / (maxStep + 0.35)) * (1 - windowSpan);
            const itemProgress = (stageProgress - stepStart) / windowSpan;
            applyElementState(item, itemProgress);
          });
        } else {
          // Viewport-driven progressive reveal when not full-stage pinned (mobile or multi-row grids)
          const rawProgress = clamp(
            (height * 0.72 - stageRect.top) / Math.max(1, stageRect.height * 0.75),
            0,
            1
          );
          stage.style.setProperty("--stage-progress", rawProgress.toFixed(4));

          items.forEach((item) => {
            const currentShift = shifts.get(item) || 0;
            const top = item.getBoundingClientRect().top - currentShift;
            const stagger = Math.min(Number(item.dataset.scrollReveal) || 0, 6) * 75;
            // Reveal right in the active viewing zone (78% -> 38% of viewport height)
            const progress = (height * 0.8 - top - stagger) / (height * 0.38);
            applyElementState(item, progress);
          });
        }
      });

      standaloneElements.forEach((element) => {
        const currentShift = shifts.get(element) || 0;
        const top = element.getBoundingClientRect().top - currentShift;
        const stagger = Math.min(Number(element.dataset.scrollReveal) || 0, 6) * 75;
        const progress = (height * 0.8 - top - stagger) / (height * 0.38);
        applyElementState(element, progress);
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const collect = () => {
      const stageNodes = [...root.querySelectorAll("[data-scroll-stage]")];
      stages = stageNodes.map((stage) => ({
        stage,
        viewport: stage.querySelector(".home-sticky-viewport"),
        items: [...stage.querySelectorAll("[data-scroll-reveal]")],
      }));

      const stageItemSet = new Set(stages.flatMap((s) => s.items));
      standaloneElements = [...root.querySelectorAll("[data-scroll-reveal]")].filter(
        (el) => !stageItemSet.has(el)
      );

      schedule();
    };

    const onFocus = (event) => {
      const element = event.target.closest("[data-scroll-reveal]");
      if (element) {
        focused.add(element);
        schedule();
      }
    };

    const observer = new MutationObserver(collect);
    observer.observe(root, { childList: true, subtree: true });
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(root);

    root.classList.add("home-scroll-enabled");
    collect();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("load", schedule, true);
    preference.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("load", schedule, true);
      preference.removeEventListener("change", schedule);
      root.classList.remove("home-scroll-enabled");
    };
  }, [rootRef]);
}
