"use strict";

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function resetPageScroll() {
  if (window.location.hash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
  }
  window.scrollTo(0, 0);
}

function initializeTerminalScrollIsolation() {
  let terminalScrollLocked = false;
  let lockTimeout = null;

  function setTerminalScrollLock(active) {
    if (lockTimeout) {
      window.clearTimeout(lockTimeout);
    }

    terminalScrollLocked = active;
    if (active) {
      lockTimeout = null;
      terminalScrollLocked = true;
      return;
    }

    terminalScrollLocked = true;
    lockTimeout = window.setTimeout(() => {
      terminalScrollLocked = false;
      lockTimeout = null;
    }, 180);
  }

  window.addEventListener("terminal-scroll-start", () => {
    setTerminalScrollLock(true);
  });
  window.addEventListener("terminal-scroll-end", () => {
    setTerminalScrollLock(false);
  });

  window.isTerminalScrollLocked = () => terminalScrollLocked;
}

function initializeSectionScrollSpy() {
  const sections = Array.from(document.querySelectorAll(".spa-section[id]"));
  const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  if (sections.length === 0 || sectionLinks.length === 0) {
    return;
  }

  function updateActiveSection() {
    if (window.isTerminalScrollLocked && window.isTerminalScrollLocked()) {
      return;
    }

    let activeSectionId = "home";

    if (window.scrollY >= 100) {
      const viewportAnchor = window.scrollY + window.innerHeight * 0.35;
      sections.forEach((section) => {
        const documentTop = section.getBoundingClientRect().top + window.scrollY;
        if (documentTop <= viewportAnchor) {
          activeSectionId = section.id;
        }
      });
    }

    sectionLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeSectionId}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  let updateScheduled = false;
  function scheduleActiveSectionUpdate() {
    if (updateScheduled) {
      return;
    }

    updateScheduled = true;
    window.requestAnimationFrame(() => {
      updateActiveSection();
      updateScheduled = false;
    });
  }

  updateActiveSection();
  window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });
  window.addEventListener("resize", scheduleActiveSectionUpdate);
  window.addEventListener("hashchange", scheduleActiveSectionUpdate);
}

function initializeMobileStickyFallback() {
  const hero = document.querySelector("#home");

  if (!hero) {
    return;
  }

  function updateHeroPosition() {
    if (window.isTerminalScrollLocked && window.isTerminalScrollLocked()) {
      return;
    }

    hero.style.removeProperty("transform");
  }

  function scheduleHeroPositionUpdate() {
    window.requestAnimationFrame(updateHeroPosition);
  }

  scheduleHeroPositionUpdate();
  window.addEventListener("scroll", scheduleHeroPositionUpdate, { passive: true });
  window.addEventListener("resize", scheduleHeroPositionUpdate);
}

function initializePortfolioData() {
  const homeData = window.PORTFOLIO_HOME_DATA;
  const aboutData = window.PORTFOLIO_ABOUT_DATA;
  const projectsData = window.PORTFOLIO_PROJECTS_DATA;

  if (homeData) {
    const title = document.querySelector("#home-title");
    const heroCopy = document.querySelector(".hero-copy");
    if (title) {
      title.replaceChildren(
        document.createTextNode(`${homeData.firstName} `),
      );
      const accent = document.createElement("span");
      accent.className = "accent-text";
      accent.textContent = homeData.lastName;
      title.append(accent);
    }
    if (heroCopy) {
      heroCopy.textContent = homeData.heroCopy;
    }
  }

  if (aboutData) {
    const aboutIntro = document.querySelector("#about .section-intro");
    if (aboutIntro) {
      aboutIntro.textContent = aboutData.intro;
    }

    const questCards = Array.from(document.querySelectorAll(".quest-card"));
    questCards.forEach((card, index) => {
      const quest = aboutData.quests[index];
      if (!quest) {
        return;
      }
      const number = card.querySelector(".quest-number");
      const title = card.querySelector("h4");
      const summary = card.querySelector(".quest-summary");
      const detail = card.querySelector(".quest-detail");
      if (number) number.textContent = quest.number;
      if (title) title.textContent = quest.title;
      if (summary) summary.textContent = quest.summary;
      if (detail) detail.textContent = quest.detail;
    });
  }

  if (Array.isArray(projectsData)) {
    const cards = Array.from(document.querySelectorAll(".project-card"));
    cards.forEach((card, index) => {
      const project = projectsData[index];
      if (!project) {
        return;
      }
      const indexLabel = card.querySelector(".project-index");
      const image = card.querySelector(".project-image");
      const title = card.querySelector("h3");
      const summary = card.querySelector(".project-placeholder");
      const detail = card.querySelector(".project-details p");
      const tags = card.querySelector(".tag-list");

      if (indexLabel) indexLabel.textContent = project.index;
      if (image) {
        image.src = project.image;
        image.alt = project.imageAlt;
      }
      if (title) title.textContent = project.title;
      if (summary) summary.textContent = project.summary;
      if (detail) detail.textContent = project.detail;
      if (tags) {
        tags.replaceChildren(...project.tags.map((tagText) => {
          const tag = document.createElement("li");
          tag.textContent = tagText;
          return tag;
        }));
      }
      card.dataset.images = project.image;
      card.dataset.youtube = project.youtube;
      card.setAttribute("aria-label", `Open ${project.title} details`);
    });
  }
}

function initializeProjectModal() {
  const dialog = document.querySelector("[data-project-modal]");
  const cards = Array.from(document.querySelectorAll(".project-card"));

  if (!dialog || typeof dialog.showModal !== "function" || cards.length === 0) {
    return;
  }

  const titleElement = dialog.querySelector("[data-modal-title]");
  const descriptionElement = dialog.querySelector("[data-modal-description]");
  const tagsElement = dialog.querySelector("[data-modal-tags]");
  const imageElement = dialog.querySelector("[data-slider-image]");
  const previousButton = dialog.querySelector("[data-slider-previous]");
  const nextButton = dialog.querySelector("[data-slider-next]");
  const dotsElement = dialog.querySelector("[data-slider-dots]");
  const countElement = dialog.querySelector("[data-slider-count]");
  const closeButton = dialog.querySelector(".project-modal-close");
  const youtubeLink = dialog.querySelector("[data-modal-youtube]");

  if (
    !titleElement ||
    !descriptionElement ||
    !tagsElement ||
    !imageElement ||
    !previousButton ||
    !nextButton ||
    !dotsElement ||
    !countElement ||
    !closeButton ||
    !youtubeLink
  ) {
    console.error("Project modal is missing required content or controls.");
    return;
  }

  let activeCard = null;
  let activeImages = [];
  let activeIndex = 0;

  function renderImage(direction) {
    const imagePath = activeImages[activeIndex];
    imageElement.src = imagePath;
    imageElement.alt = `${titleElement.textContent}, image ${activeIndex + 1} of ${activeImages.length}`;
    imageElement.dataset.direction = direction;
    imageElement.classList.remove("is-entering");
    void imageElement.offsetWidth;
    imageElement.classList.add("is-entering");
    countElement.textContent = `${activeIndex + 1} / ${activeImages.length}`;
    previousButton.disabled = activeImages.length < 2;
    nextButton.disabled = activeImages.length < 2;
    dotsElement.hidden = activeImages.length < 2;

    dotsElement.replaceChildren();
    activeImages.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot";
      dot.setAttribute("aria-label", `Show image ${index + 1}`);
      dot.setAttribute("aria-current", String(index === activeIndex));
      dot.addEventListener("click", () => {
        const slideDirection = index < activeIndex ? "previous" : "next";
        activeIndex = index;
        renderImage(slideDirection);
      });
      dotsElement.append(dot);
    });
  }

  function moveSlide(direction) {
    if (activeImages.length < 2) {
      return;
    }

    activeIndex = (activeIndex + direction + activeImages.length) % activeImages.length;
    renderImage(direction > 0 ? "next" : "previous");
  }

  function openProject(card) {
    const title = card.querySelector("h2, h3");
    const description = card.querySelector(".project-details p");
    const imageList = card.dataset.images || "";
    const fallbackImage = card.querySelector(".project-image");
    activeImages = imageList
      .split("|")
      .map((path) => path.trim())
      .filter(Boolean);

    if (activeImages.length === 0 && fallbackImage) {
      const fallbackPath = fallbackImage.getAttribute("src");
      if (fallbackPath) {
        activeImages.push(fallbackPath);
      }
    }

    if (!title || !description || activeImages.length === 0) {
      console.error("Project card is missing its title, detailed description, or images.");
      return;
    }

    activeCard = card;
    activeIndex = 0;
    titleElement.textContent = title.textContent.trim();
    descriptionElement.textContent = description.textContent.trim();
    youtubeLink.href = card.dataset.youtube || "#";
    youtubeLink.hidden = !card.dataset.youtube;
    tagsElement.replaceChildren(
      ...Array.from(card.querySelectorAll(".tag-list li"), (tag) => tag.cloneNode(true)),
    );
    renderImage("next");
    dialog.showModal();
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openProject(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProject(card);
      }
    });
  });

  previousButton.addEventListener("click", () => moveSlide(-1));
  nextButton.addEventListener("click", () => moveSlide(1));
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    } else if (event.key === "ArrowLeft") {
      moveSlide(-1);
    } else if (event.key === "ArrowRight") {
      moveSlide(1);
    }
  });
  dialog.addEventListener("close", () => {
    if (activeCard) {
      activeCard.focus();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  resetPageScroll();
  initializeTerminalScrollIsolation();
  initializeMobileStickyFallback();
  initializeSectionScrollSpy();
  initializePortfolioData();

  document.querySelectorAll('a[href="#home"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (window.location.hash !== "#home") {
        window.history.pushState(null, "", "#home");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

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

        const willUnlock = !isExpanded;
        button.setAttribute("aria-expanded", String(willUnlock));
        card.classList.toggle("is-unlocked", willUnlock);
        button.innerHTML = willUnlock
          ? 'Checkpoint unlocked <span aria-hidden="true">−</span>'
          : 'Unlock checkpoint <span aria-hidden="true">+</span>';

        if (willUnlock) {
          detail.hidden = false;
          window.requestAnimationFrame(() => {
            detail.classList.add("is-open");
          });
        } else {
          detail.classList.remove("is-open");
          window.setTimeout(() => {
            if (button.getAttribute("aria-expanded") === "false") {
              detail.hidden = true;
            }
          }, 380);
        }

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

  initializeProjectModal();
});

window.addEventListener("beforeunload", () => {
  window.scrollTo(0, 0);
});
