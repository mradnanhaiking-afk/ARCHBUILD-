
(() => {
  "use strict";

  const body = document.body;
  const root = document.documentElement;

  if (!body || body.dataset.archbuildMotionReady === "true") return;
  body.dataset.archbuildMotionReady = "true";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia("(max-width: 800px)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (window.lucide) window.lucide.createIcons();

  /* -----------------------------------------
     ARCHBUILD ATMOSPHERE CANVAS
  ----------------------------------------- */

  const canvas = document.createElement("canvas");
  canvas.id = "archbuild-atmosphere";
  canvas.setAttribute("aria-hidden", "true");

  body.prepend(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let animationFrame = null;
  let lastFrame = 0;

  const pointer = {
    x: -1000,
    y: -1000,
    active: false
  };

  const PARTICLE_COUNT = mobile ? 17 : 38;

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    return {
      x: random(0, width),
      y: random(0, height),
      radius: random(0.7, mobile ? 1.5 : 1.8),
      speedX: random(-0.10, 0.10),
      speedY: random(-0.17, -0.035),
      alpha: random(0.12, 0.42),
      phase: random(0, Math.PI * 2),
      phaseSpeed: random(0.002, 0.009),
      color: Math.random() > 0.76 ? "red" : "green"
    };
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = Array.from(
      { length: PARTICLE_COUNT },
      createParticle
    );

    if (reducedMotion) drawAtmosphere(0);
  }

  function drawAtmosphere(delta) {
    ctx.clearRect(0, 0, width, height);

    /* Very subtle architectural grid */
    ctx.save();
    ctx.strokeStyle = "rgba(32, 200, 120, 0.035)";
    ctx.lineWidth = 1;

    const gridSize = mobile ? 64 : 88;

    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();

    /* Soft background light fields */
    const glow = ctx.createRadialGradient(
      width * 0.18,
      height * 0.22,
      0,
      width * 0.18,
      height * 0.22,
      mobile ? 210 : 330
    );

    glow.addColorStop(0, "rgba(32, 200, 120, 0.055)");
    glow.addColorStop(1, "rgba(32, 200, 120, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const redGlow = ctx.createRadialGradient(
      width * 0.86,
      height * 0.68,
      0,
      width * 0.86,
      height * 0.68,
      mobile ? 170 : 270
    );

    redGlow.addColorStop(0, "rgba(239, 68, 68, 0.035)");
    redGlow.addColorStop(1, "rgba(239, 68, 68, 0)");

    ctx.fillStyle = redGlow;
    ctx.fillRect(0, 0, width, height);

    /* Floating particles */
    particles.forEach((particle, index) => {
      if (!reducedMotion) {
        particle.phase += particle.phaseSpeed * delta;

        particle.x += particle.speedX * delta;
        particle.y += particle.speedY * delta;

        particle.x += Math.sin(particle.phase) * 0.025 * delta;

        if (particle.y < -10) {
          particle.y = height + 10;
          particle.x = random(0, width);
        }

        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
      }

      const color = particle.color === "red"
        ? "239, 68, 68"
        : "32, 200, 120";

      const alpha = particle.alpha * (
        0.72 + Math.sin(particle.phase) * 0.28
      );

      ctx.beginPath();
      ctx.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = `rgba(${color}, ${alpha})`;
      ctx.fill();

      /* Delicate connection lines */
      if (!mobile && index % 2 === 0) {
        for (let j = index + 1; j < Math.min(index + 5, particles.length); j++) {
          const other = particles[j];

          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 125) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);

            ctx.strokeStyle =
              `rgba(32, 200, 120, ${(1 - distance / 125) * 0.075})`;

            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }
      }
    });

    /* Desktop pointer interaction */
    if (!mobile && finePointer && pointer.active) {
      particles.forEach(particle => {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 145) {
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(pointer.x, pointer.y);

          ctx.strokeStyle =
            `rgba(32, 200, 120, ${(1 - distance / 145) * 0.15})`;

          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });
    }
  }

  function animateAtmosphere(timestamp) {
    if (document.hidden || reducedMotion) {
      animationFrame = null;
      return;
    }

    if (timestamp - lastFrame < (mobile ? 42 : 30)) {
      animationFrame = requestAnimationFrame(animateAtmosphere);
      return;
    }

    const delta = Math.min(timestamp - (lastFrame || timestamp), 50);
    lastFrame = timestamp;

    drawAtmosphere(delta);

    animationFrame = requestAnimationFrame(animateAtmosphere);
  }

  function startAtmosphere() {
    if (reducedMotion || document.hidden || animationFrame !== null) return;
    animationFrame = requestAnimationFrame(animateAtmosphere);
  }

  function stopAtmosphere() {
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  if (finePointer && !mobile) {
    window.addEventListener("pointermove", event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      pointer.active = false;
    }, { passive: true });
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAtmosphere();
    } else {
      lastFrame = 0;
      startAtmosphere();
    }
  });

  resizeCanvas();
  startAtmosphere();


  /* -----------------------------------------
     SCROLL PROGRESS
  ----------------------------------------- */

  const progress = document.createElement("div");
  progress.id = "archbuild-scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  body.appendChild(progress);

  /* -----------------------------------------
     ACTIVE NAVIGATION
  ----------------------------------------- */

  const currentPage =
    (location.pathname.split("/").pop() || "index.html").toLowerCase();

  document.querySelectorAll(".nav-links a").forEach(link => {
    const target = (link.getAttribute("href") || "")
      .split("/")
      .pop()
      .toLowerCase();

    if (target === currentPage) {
      link.setAttribute("aria-current", "page");
    }
  });

  /* -----------------------------------------
     SCROLL REVEAL
  ----------------------------------------- */

  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -5% 0px"
    });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("show"));
  }

  /* -----------------------------------------
     SCROLL PARALLAX
  ----------------------------------------- */

  let scrollTicking = false;

  const heroPhoto = document.querySelector(".hero-photo");

  const parallaxItems = [
    ...document.querySelectorAll(
      ".building-gallery figure, .team-photo"
    )
  ];

  function updateScrollMotion() {
    const y = window.scrollY || 0;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);

    progress.style.width =
      Math.min(100, (y / max) * 100) + "%";

    if (!reducedMotion && heroPhoto && window.innerWidth > 800) {
      const rect = heroPhoto.getBoundingClientRect();

      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const shift = Math.max(-22, Math.min(22, y * -0.035));

        heroPhoto.style.setProperty(
          "--ab-hero-shift",
          shift + "px"
        );
      }
    }

    if (!reducedMotion && window.innerWidth > 800) {
      parallaxItems.forEach(item => {
        const rect = item.getBoundingClientRect();

        if (
          rect.bottom < -80 ||
          rect.top > window.innerHeight + 80
        ) return;

        const offset =
          (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.035;

        item.style.setProperty(
          "--ab-image-shift",
          Math.max(-12, Math.min(12, offset)) + "px"
        );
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

  /* -----------------------------------------
     HEADER SCROLL STATE
  ----------------------------------------- */

  const header = document.getElementById("header");

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("scrolled", window.scrollY > 35);
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  /* -----------------------------------------
     HERO POINTER MOTION
  ----------------------------------------- */

  if (!reducedMotion && finePointer && !mobile) {
    const hero = document.querySelector(".hero-visual");

    if (hero) {
      hero.addEventListener("pointermove", event => {
        const rect = hero.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        hero.style.setProperty(
          "--ab-pointer-x",
          (x * 5).toFixed(2) + "px"
        );

        hero.style.setProperty(
          "--ab-pointer-y",
          (y * 5).toFixed(2) + "px"
        );
      }, { passive: true });

      hero.addEventListener("pointerleave", () => {
        hero.style.removeProperty("--ab-pointer-x");
        hero.style.removeProperty("--ab-pointer-y");
      }, { passive: true });
    }
  }

})();
