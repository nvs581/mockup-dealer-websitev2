/**
 * Triumph of Anytown v2 — Vanilla ES Module Interactions
 * - Native <dialog> swipeable mobile navigation drawer
 * - Native CSS Scroll-Snap carousels with accessible controls & live status
 * - Search & Newsletter form feedback
 */

/* ==========================================================================
   1. Mobile Navigation Drawer (<dialog>)
   ========================================================================== */
function initDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  const openBtn = document.getElementById("drawer-open");
  const closeBtn = document.getElementById("drawer-close");
  if (!drawer || !openBtn || !closeBtn) return;

  const scroller = drawer.querySelector(".drawer-scroller");
  const sheet = drawer.querySelector(".drawer-sheet");
  if (!scroller || !sheet) return;

  async function openDrawer() {
    drawer.showModal();

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  }

  function closeDrawer() {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }

  const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 320));
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute("aria-expanded", "false");
      } else if (entry.intersectionRatio >= 0.99) {
        openBtn.setAttribute("aria-expanded", "true");
      }
    },
    { root: drawer, threshold: [visibleThreshold, 0.99] }
  );
  observer.observe(sheet);

  if (!CSS.supports("animation-timeline: scroll()")) {
    scroller.addEventListener(
      "scroll",
      () => {
        const ratio = Math.max(
          0,
          Math.min(1, 1 - scroller.scrollLeft / Math.max(sheet.offsetWidth, 1))
        );
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      },
      { passive: true }
    );
  }

  openBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);

  drawer.addEventListener("click", (event) => {
    if (!sheet.contains(event.target)) closeDrawer();
  });

  drawer.addEventListener("cancel", (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  // Close drawer when navigating to an in-page anchor
  sheet.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      closeDrawer();
    });
  });
}

/* ==========================================================================
   2. Native Scroll-Snap Carousels
   ========================================================================== */
function initCarousels() {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const prevBtn = carousel.querySelector('[data-direction="previous"]');
    const nextBtn = carousel.querySelector('[data-direction="next"]');
    const markersContainer = carousel.querySelector(".carousel-markers");
    const statusEl = carousel.querySelector("[data-carousel-status]");
    if (!track || !markersContainer) return;

    const slides = Array.from(track.children);
    if (slides.length === 0) return;

    // Build marker buttons
    const markers = slides.map((slide, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carousel-marker";
      btn.setAttribute(
        "aria-label",
        slide.dataset.markerName || `Go to slide ${index + 1}`
      );
      if (index === 0) btn.setAttribute("aria-current", "true");
      btn.addEventListener("click", () => scrollToSlide(index));
      markersContainer.appendChild(btn);
      return btn;
    });

    let activeIndex = 0;
    let lastAnnounced = 0;

    function getNearestIndex() {
      const trackRect = track.getBoundingClientRect();
      let closestIdx = 0;
      let closestDist = Infinity;

      slides.forEach((slide, i) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - trackRect.left);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      });
      return closestIdx;
    }

    function updateMarkers(index) {
      if (index === activeIndex && markers[index]?.hasAttribute("aria-current")) {
        return;
      }
      activeIndex = index;
      markers.forEach((marker, i) => {
        if (i === index) {
          marker.setAttribute("aria-current", "true");
        } else {
          marker.removeAttribute("aria-current");
        }
      });
    }

    function scrollToSlide(index) {
      const targetIndex = (index + slides.length) % slides.length;
      const target = slides[targetIndex];
      const delta =
        target.getBoundingClientRect().left - track.getBoundingClientRect().left;

      updateMarkers(targetIndex);
      track.scrollBy({
        left: delta,
        behavior: prefersReducedMotion.matches ? "instant" : "smooth",
      });
    }

    function step(direction) {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 2) return;

      const behavior = prefersReducedMotion.matches ? "instant" : "smooth";
      if (direction === "next") {
        if (track.scrollLeft >= maxScroll - 4) {
          updateMarkers(0);
          track.scrollTo({ left: 0, behavior });
        } else {
          scrollToSlide(activeIndex + 1);
        }
      } else {
        if (track.scrollLeft <= 4) {
          updateMarkers(slides.length - 1);
          track.scrollTo({ left: maxScroll, behavior });
        } else {
          scrollToSlide(activeIndex - 1);
        }
      }
    }

    prevBtn?.addEventListener("click", () => step("previous"));
    nextBtn?.addEventListener("click", () => step("next"));

    let rafId = null;
    track.addEventListener(
      "scroll",
      () => {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          updateMarkers(getNearestIndex());
        });
      },
      { passive: true }
    );

    const onSettle = () => {
      const settled = getNearestIndex();
      updateMarkers(settled);
      if (settled !== lastAnnounced && statusEl) {
        lastAnnounced = settled;
        statusEl.textContent = `Slide ${settled + 1} of ${slides.length}`;
      }
    };

    if ("onscrollend" in window) {
      track.addEventListener("scrollend", onSettle);
    } else {
      let timer = null;
      track.addEventListener(
        "scroll",
        () => {
          clearTimeout(timer);
          timer = setTimeout(onSettle, 140);
        },
        { passive: true }
      );
    }
  });
}

/* ==========================================================================
   3. Search & Newsletter Forms
   ========================================================================== */
function initForms() {
  const searchForm = document.getElementById("hero-search");
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const target = document.getElementById("featured-vehicles");
      target?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const newsletterForm = document.getElementById("newsletter-form");
  const feedback = document.getElementById("newsletter-feedback");
  if (newsletterForm && feedback) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (!emailInput || !emailInput.checkValidity()) {
        feedback.textContent = "Please enter a valid email address.";
        emailInput?.focus();
        return;
      }
      feedback.textContent = `Thanks! ${emailInput.value} has been subscribed.`;
      newsletterForm.reset();
    });
  }
}

initDrawer();
initCarousels();
initForms();
