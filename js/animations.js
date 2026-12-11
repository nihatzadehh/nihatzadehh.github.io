"use strict";

document.documentElement.classList.add("has-animations");

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hero && !prefersReducedMotion) {
    let pointerFrame = 0;
    let pointerPosition = null;

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || event.target.closest("[data-terminal]")) {
        return;
      }

      pointerPosition = { x: event.clientX, y: event.clientY };
      if (pointerFrame) {
        return;
      }

      pointerFrame = window.requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        hero.style.setProperty("--mouse-x", `${pointerPosition.x - bounds.left}px`);
        hero.style.setProperty("--mouse-y", `${pointerPosition.y - bounds.top}px`);
        hero.classList.add("has-pointer-spotlight");
        pointerFrame = 0;
      });
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
      if (pointerFrame) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = 0;
      }
      hero.classList.remove("has-pointer-spotlight");
    });
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -6% 0px",
    });

    revealElements.forEach((element) => revealObserver.observe(element));
  }
});
