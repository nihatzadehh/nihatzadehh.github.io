"use strict";

document.documentElement.classList.add("has-animations");

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
  const sections = Array.from(document.querySelectorAll(".spa-section[id]"));
  const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hero && !prefersReducedMotion) {
    let pointerFrame = 0;
    let pointerPosition = null;

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") {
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

  function setActiveSection(id) {
    sectionLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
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

  const initialSection = sections.find((section) => `#${section.id}` === window.location.hash);
  setActiveSection(initialSection ? initialSection.id : "home");

  if ("IntersectionObserver" in window) {
    const activeSectionObserver = new IntersectionObserver((entries) => {
      const visibleSections = entries.filter((entry) => entry.isIntersecting);

      if (visibleSections.length > 0) {
        const viewportAnchor = window.innerHeight * 0.35;
        visibleSections.sort((first, second) => {
          const firstDistance = Math.abs(first.boundingClientRect.top - viewportAnchor);
          const secondDistance = Math.abs(second.boundingClientRect.top - viewportAnchor);
          return firstDistance - secondDistance;
        });
        setActiveSection(visibleSections[0].target.id);
      }
    }, {
      rootMargin: "-30% 0px -60% 0px",
      threshold: 0,
    });

    sections.forEach((section) => activeSectionObserver.observe(section));
  } else {
    let updateScheduled = false;
    window.addEventListener("scroll", () => {
      if (updateScheduled) {
        return;
      }

      updateScheduled = true;
      window.requestAnimationFrame(() => {
        const viewportAnchor = window.innerHeight * 0.35;
        const nearestSection = sections.reduce((nearest, section) => {
          const distance = Math.abs(section.getBoundingClientRect().top - viewportAnchor);
          return distance < nearest.distance ? { id: section.id, distance } : nearest;
        }, { id: "home", distance: Number.POSITIVE_INFINITY });

        setActiveSection(nearestSection.id);
        updateScheduled = false;
      });
    }, { passive: true });
  }

  window.addEventListener("hashchange", () => {
    const targetSection = sections.find((section) => `#${section.id}` === window.location.hash);
    if (targetSection) {
      setActiveSection(targetSection.id);
    }
  });
});
