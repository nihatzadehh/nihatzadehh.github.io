"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      navLinks.classList.toggle("is-open", !isExpanded);
    });

    navLinks.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        navToggle.setAttribute("aria-expanded", "false");
        navLinks.classList.remove("is-open");
      }
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((year) => {
    year.textContent = String(new Date().getFullYear());
  });

  const questButtons = Array.from(document.querySelectorAll(".quest-button"));
  const progressCount = document.querySelector("[data-progress-count]");
  const progressFill = document.querySelector("[data-progress-fill]");
  const questComplete = document.querySelector("[data-quest-complete]");

  if (questButtons.length && progressCount && progressFill && questComplete) {
    questButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const isExpanded = button.getAttribute("aria-expanded") === "true";
        const card = button.closest(".quest-card");
        const detail = card && card.querySelector(".quest-detail");

        if (!card || !detail) {
          return;
        }

        button.setAttribute("aria-expanded", String(!isExpanded));
        detail.hidden = isExpanded;
        card.classList.toggle("is-unlocked", !isExpanded);
        button.innerHTML = isExpanded
          ? 'Unlock checkpoint <span aria-hidden="true">+</span>'
          : 'Checkpoint unlocked <span aria-hidden="true">−</span>';

        const unlockedCount = questButtons.filter(
          (questButton) => questButton.getAttribute("aria-expanded") === "true",
        ).length;
        progressCount.textContent = String(unlockedCount);
        progressFill.style.width = `${(unlockedCount / questButtons.length) * 100}%`;
        progressFill.parentElement.setAttribute(
          "aria-valuenow",
          String(unlockedCount),
        );
        questComplete.hidden = unlockedCount !== questButtons.length;
      });
    });
  }
});
