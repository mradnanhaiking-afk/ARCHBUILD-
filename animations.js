(() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.lucide) window.lucide.createIcons();
  const root = document.documentElement;
  const body = document.body;
  if (!body || body.dataset.archbuildMotionReady === "true") return;
  body.dataset.archbuildMotionReady = "true";

  const progress = document.createElement("div");
  progress.id = "archbuild-scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  body.appendChild(progress);

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach(link => {
    const target = (link.getAttribute("href") || "").split("/").pop().toLowerCase();
    if (target === current) link.setAttribute("aria-current", "page");
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    revealItems.forEach(el => revealObserver.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add("show"));
  }

  let scrollTicking = false;
  const heroPhoto = document.querySelector(".hero-photo");
  const parallaxItems = [...document.querySelectorAll(".building-gallery figure,.team-photo")];

  function updateScrollMotion() {
    const y = window.scrollY || 0;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    progress.style.width = Math.min(100, (y / max) * 100) + "%";
    if (!reduceMotion && heroPhoto && window.innerWidth > 800) {
      const rect = heroPhoto.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        heroPhoto.style.setProperty("--ab-hero-shift", Math.max(-22, Math.min(22, y * -0.035)) + "px");
      }
    }
    if (!reduceMotion && window.innerWidth > 800) {
      parallaxItems.forEach(item => {
        const r = item.getBoundingClientRect();
        if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.035;
        item.style.setProperty("--ab-image-shift", Math.max(-12, Math.min(12, offset)) + "px");
      });
    }
    scrollTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollMotion);
  }, { passive: true });
  window.addEventListener("resize", updateScrollMotion, { passive: true });
  updateScrollMotion();

  const header = document.getElementById("header");
  if (header) {
    const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 35);
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const hero = document.querySelector(".hero-visual");
    if (hero) {
      hero.addEventListener("pointermove", event => {
        const r = hero.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty("--ab-pointer-x", (x * 5).toFixed(2) + "px");
        hero.style.setProperty("--ab-pointer-y", (y * 5).toFixed(2) + "px");
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        hero.style.removeProperty("--ab-pointer-x");
        hero.style.removeProperty("--ab-pointer-y");
      }, { passive: true });
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateScrollMotion();
  });
})();