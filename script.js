const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function updateNavbar() {
  if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 60);
}
window.addEventListener("scroll", updateNavbar, { passive: true });
updateNavbar();

if (menuToggle && navLinks) {
  const mobileNavigationQuery = window.matchMedia("(max-width: 850px)");

  function syncMenuState() {
    const isMobile = mobileNavigationQuery.matches;
    const isOpen = isMobile && menuToggle.getAttribute("aria-expanded") === "true";

    navLinks.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);

    if (isMobile) {
      navLinks.setAttribute("aria-hidden", String(!isOpen));
      if (isOpen) {
        navLinks.removeAttribute("inert");
      } else {
        navLinks.setAttribute("inert", "");
      }
    } else {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      navLinks.removeAttribute("aria-hidden");
      navLinks.removeAttribute("inert");
    }
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    syncMenuState();
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      syncMenuState();
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    syncMenuState();
    menuToggle.focus();
  });

  window.addEventListener("resize", syncMenuState, { passive: true });
  syncMenuState();
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll("main > section").forEach(section => {
    section.classList.add("scroll-reveal");
    const bounds = section.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) {
      section.classList.add("is-visible");
    } else {
      revealObserver.observe(section);
    }
  });
}

const occasionCards = document.querySelectorAll(".occasion-card");
if ("IntersectionObserver" in window) {
  const occasionImageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("photo-ready");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "700px 0px" });
  occasionCards.forEach(card => occasionImageObserver.observe(card));
} else {
  occasionCards.forEach(card => card.classList.add("photo-ready"));
}

const galleryMarquee = document.querySelector(".gallery-marquee");
if (galleryMarquee) {
  const resumeGallery = () => galleryMarquee.classList.remove("is-pressed");
  const mobileGalleryQuery = window.matchMedia("(max-width: 700px)");
  const galleryRows = galleryMarquee.querySelectorAll(".gallery-row");

  function centerGalleryRows() {
    galleryRows.forEach(row => {
      const firstSet = row.querySelector(".gallery-track-set");
      if (!mobileGalleryQuery.matches || !firstSet) {
        row.scrollLeft = 0;
        return;
      }

      row.scrollLeft = firstSet.getBoundingClientRect().width;
    });
  }

  galleryRows.forEach(row => {
    row.addEventListener("scroll", () => {
      if (!mobileGalleryQuery.matches) return;

      const firstSet = row.querySelector(".gallery-track-set");
      if (!firstSet) return;

      const setWidth = firstSet.getBoundingClientRect().width;
      if (!setWidth) return;

      if (row.scrollLeft < setWidth / 2) {
        row.scrollLeft += setWidth;
      } else if (row.scrollLeft > setWidth * 1.5) {
        row.scrollLeft -= setWidth;
      }
    }, { passive: true });
  });

  window.addEventListener("resize", centerGalleryRows, { passive: true });
  centerGalleryRows();

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    galleryMarquee.querySelectorAll(".gallery-frame").forEach(frame => {
      frame.addEventListener("pointerenter", () => galleryMarquee.classList.add("is-hovered"));
      frame.addEventListener("pointerleave", event => {
        const nextElement = event.relatedTarget;
        const nextFrame = nextElement instanceof Element
          ? nextElement.closest(".gallery-frame")
          : null;
        if (!nextFrame) galleryMarquee.classList.remove("is-hovered");
      });
    });
  }

  galleryMarquee.addEventListener("pointerdown", event => {
    if (event.isPrimary) galleryMarquee.classList.add("is-pressed");
  });
  window.addEventListener("pointerup", resumeGallery);
  window.addEventListener("pointercancel", resumeGallery);
}

document.querySelectorAll(".occasion-toggle").forEach(button => {
  const card = button.closest(".occasion-card");
  const occasion = button.dataset.occasion;
  if (!card || !occasion) return;

  button.addEventListener("click", () => {
    card.classList.add("photo-ready");
    const isExpanded = card.classList.toggle("is-photo-visible");
    button.setAttribute("aria-expanded", String(isExpanded));
    button.setAttribute("aria-label", `${isExpanded ? "Hide" : "Show"} ${occasion} photo`);
  });
});

const contactForm = document.querySelector("#contact-form");
const contactFeedback = document.querySelector("#contact-feedback");
const contactSubmitButton = contactForm ? contactForm.querySelector(".contact-submit") : null;
const packageInterestSelect = contactForm ? contactForm.elements.namedItem("package") : null;
let isSubmittingContactForm = false;

document.querySelectorAll(".package-link[data-package]").forEach(link => {
  link.addEventListener("click", () => {
    const selectedPackage = link.dataset.package;
    if (!(packageInterestSelect instanceof HTMLSelectElement) || !selectedPackage) return;

    packageInterestSelect.value = selectedPackage;
    packageInterestSelect.dispatchEvent(new Event("change", { bubbles: true }));
  });
});

if (contactForm && contactFeedback && contactSubmitButton) {
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (isSubmittingContactForm || !contactForm.reportValidity()) return;

    isSubmittingContactForm = true;
    contactSubmitButton.disabled = true;
    contactSubmitButton.setAttribute("aria-busy", "true");
    contactFeedback.textContent = "";
    contactFeedback.classList.remove("is-success", "is-error");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        const reason = typeof result.message === "string" && result.message
          ? ` ${result.message}`
          : "";
        contactFeedback.classList.add("is-error");
        contactFeedback.textContent = `We couldn't send your enquiry.${reason} Please try again later.`;
        return;
      }

      contactFeedback.classList.add("is-success");
      contactFeedback.textContent = "ENQUIRY SENT SUCCESSFULLY. The La Vista team will be in touch soon.";
      contactForm.reset();
    } catch (error) {
      console.error("Web3Forms enquiry submission failed:", error);
      contactFeedback.classList.add("is-error");
      contactFeedback.textContent = "We couldn't send your enquiry because of a connection or response error. Please try again later.";
    } finally {
      isSubmittingContactForm = false;
      contactSubmitButton.disabled = false;
      contactSubmitButton.removeAttribute("aria-busy");
    }
  });
}
