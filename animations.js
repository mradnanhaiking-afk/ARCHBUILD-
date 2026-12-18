
(() => {
  "use strict";

  const body = document.body;

  if (!body || body.dataset.archbuildMotionReady === "true") return;

  body.dataset.archbuildMotionReady = "true";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const mobileQuery = window.matchMedia("(max-width: 800px)");

  /* ==========================================
     ARCHBUILD MOTION STYLES
  ========================================== */

  const style = document.createElement("style");

  style.id = "archbuild-motion-styles";

  style.textContent = `
    #archbuild-atmosphere {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      opacity: 0.48;
    }

    #archbuild-scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      width: 0%;
      height: 2px;
      z-index: 99999;
      pointer-events: none;
      background: linear-gradient(
        90deg,
        #b28a58,
        #e5c69a,
        #b28a58
      );
      transition: width 0.08s linear;
    }

    .reveal {
      opacity: 0;
      visibility: visible;
      transform: translate3d(0, 36px, 0) scale(0.985);
      filter: blur(3px);
      will-change: opacity, transform, filter;
    }

    .reveal.archbuild-reveal-visible {
      animation: archbuildReveal 0.95s cubic-bezier(
        0.22, 1, 0.36, 1
      ) both;
    }

    @keyframes archbuildReveal {
      from {
        opacity: 0;
        filter: blur(3px);
        transform: translate3d(0, 36px, 0) scale(0.985);
      }
      to {
        opacity: 1;
        filter: blur(0);
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #archbuild-atmosphere {
        display: none !important;
      }

      .reveal,
      .reveal.archbuild-reveal-visible {
        animation: none !important;
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        filter: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  /* ==========================================
     CONTENT LAYER
  ========================================== */

  body.style.isolation = "isolate";

  /* ==========================================
     BLUEPRINT CANVAS
  ========================================== */

  let canvas = null;
  let ctx = null;

  try {
    canvas = document.createElement("canvas");
    canvas.id = "archbuild-atmosphere";
    canvas.setAttribute("aria-hidden", "true");

    body.prepend(canvas);

    ctx = canvas.getContext("2d", { alpha: true });
  } catch (error) {
    console.warn("ARCHBUILD canvas unavailable:", error);
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationFrame = null;
  let lastFrame = 0;
  let elapsed = 0;

  const paths = [
    {
      points: [
        [0.08, 0.72],
        [0.08, 0.48],
        [0.25, 0.48],
        [0.25, 0.72],
        [0.08, 0.72]
      ],
      progress: 0.9
    },
    {
      points: [
        [0.08, 0.48],
        [0.17, 0.37],
        [0.25, 0.48]
      ],
      progress: 0.8
    },
    {
      points: [
        [0.57, 0.23],
        [0.86, 0.23],
        [0.86, 0.61],
        [0.57, 0.61],
        [0.57, 0.23]
      ],
      progress: 0.85
    },
    {
      points: [
        [0.57, 0.23],
        [0.71, 0.11],
        [0.86, 0.23]
      ],
      progress: 0.75
    },
    {
      points: [
        [0.64, 0.61],
        [0.64, 0.78],
        [0.79, 0.78],
        [0.79, 0.61]
      ],
      progress: 0.7
    }
  ];

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    width = window.innerWidth;
    height = window.innerHeight;

    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGrid() {
    if (!ctx) return;

    const spacing = mobileQuery.matches ? 48 : 65;

    ctx.save();

    ctx.strokeStyle = "rgba(185, 157, 119, 0.075)";
    ctx.lineWidth = 0.6;

    for (let x = 0; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawArchitecture(time) {
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    drawGrid();

    const scale = mobileQuery.matches ? 0.75 : 1;

    const offsetX = mobileQuery.matches ? 0 : width * 0.025;

    ctx.save();

    ctx.translate(offsetX, 0);
    ctx.scale(scale, scale);

    paths.forEach((path, index) => {
      const points = path.points;

      if (!points || points.length < 2) return;

      const reveal = reducedMotion
        ? 1
        : Math.min(1, Math.max(0, (time - index * 500) / 1800));

      if (reveal <= 0) return;

      ctx.beginPath();

      ctx.moveTo(
        points[0][0] * width,
        points[0][1] * height
      );

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(
          points[i][0] * width,
          points[i][1] * height
        );
      }

      ctx.strokeStyle = "rgba(190, 159, 116, 0.23)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      const first = points[0];
      const last = points[points.length - 1];

      ctx.beginPath();

      ctx.arc(
        first[0] * width,
        first[1] * height,
        2,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = "rgba(205, 176, 133, 0.5)";
      ctx.fill();

      if (!mobileQuery.matches) {
        ctx.beginPath();

        ctx.arc(
          last[0] * width,
          last[1] * height,
          2,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }
    });

    /* Moving drafting reference line */

    if (!reducedMotion && !mobileQuery.matches) {
      const lineX = ((time * 0.018) % (width + 200)) - 100;

      const gradient = ctx.createLinearGradient(
        lineX - 45,
        0,
        lineX + 45,
        0
      );

      gradient.addColorStop(0, "rgba(190, 159, 116, 0)");
      gradient.addColorStop(0.5, "rgba(190, 159, 116, 0.12)");
      gradient.addColorStop(1, "rgba(190, 159, 116, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(lineX - 45, 0, 90, height);
    }

    ctx.restore();
  }

  function animate(timestamp) {
    if (!ctx || reducedMotion) return;

    if (!lastFrame) lastFrame = timestamp;

    const delta = Math.min(timestamp - lastFrame, 40);

    lastFrame = timestamp;
    elapsed += delta;

    drawArchitecture(elapsed);

    animationFrame = window.requestAnimationFrame(animate);
  }

  function startCanvas() {
    if (!canvas || !ctx) return;

    try {
      resizeCanvas();
      drawArchitecture(0);

      if (!reducedMotion) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    } catch (error) {
      console.warn("ARCHBUILD animation stopped:", error);

      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }

      canvas.style.display = "none";
    }
  }

  window.addEventListener("resize", () => {
    try {
      resizeCanvas();

      if (reducedMotion) {
        drawArchitecture(0);
      }
    } catch (error) {
      if (canvas) canvas.style.display = "none";
    }
  }, { passive: true });

  startCanvas();

  /* ==========================================
     SCROLL PROGRESS
  ========================================== */

  const progress = document.createElement("div");

  progress.id = "archbuild-scroll-progress";
  progress.setAttribute("aria-hidden", "true");

  body.appendChild(progress);

  let scrollScheduled = false;

  function updateProgress() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    progress.style.width = Math.min(100, Math.max(0, percentage)) + "%";

    scrollScheduled = false;
  }

  window.addEventListener("scroll", () => {
    if (scrollScheduled) return;

    scrollScheduled = true;

    window.requestAnimationFrame(updateProgress);
  }, { passive: true });

  updateProgress();

  /* ==========================================
     SCROLL REVEAL
  ========================================== */

  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reducedMotion) {
    try {
      const observer = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("archbuild-reveal-visible");

            currentObserver.unobserve(entry.target);
          });
        },
        {
          threshold: 0.12,
          rootMargin: "0px 0px -5% 0px"
        }
      );

      revealItems.forEach(item => observer.observe(item));

    } catch (error) {
      revealItems.forEach(item => {
        item.classList.add("archbuild-reveal-visible");
      });
    }
  } else {
    revealItems.forEach(item => {
      item.classList.add("archbuild-reveal-visible");
    });
  }

  /* ==========================================
     ACTIVE NAVIGATION
  ========================================== */

  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll("a[href]").forEach(link => {
    try {
      const url = new URL(link.href, window.location.href);

      if (
        url.pathname.split("/").pop() === currentPath &&
        !url.hash
      ) {
        link.classList.add("active");
      }
    } catch (error) {
      // Ignore invalid links.
    }
  });

  /* ==========================================
     HEADER SCROLL STATE
  ========================================== */

  const header = document.querySelector(
    "header, .site-header, .main-header, #header"
  );

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("scrolled", window.scrollY > 35);
    };

    window.addEventListener("scroll", updateHeader, {
      passive: true
    });

    updateHeader();
  }

  /* ==========================================
     LUCIDE ICONS
  ========================================== */

  function renderIcons() {
    try {
      if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
      }
    } catch (error) {
      console.warn("ARCHBUILD icons unavailable:", error);
    }
  }

  renderIcons();

  window.addEventListener("load", renderIcons, { once: true });

  console.info("ARCHBUILD motion system initialized.");

})();
