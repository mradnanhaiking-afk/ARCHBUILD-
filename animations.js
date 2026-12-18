(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.id = "archbuild-atmosphere";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  const progress = document.createElement("div");
  progress.id = "archbuild-scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0, height = 0, dpr = 1, raf = 0;
  let points = [];
  const count = 44;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = Array.from({ length: Math.max(18, Math.min(count, Math.round(width / 34))) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .13, vy: (Math.random() - .5) * .13,
      r: Math.random() * 1.25 + .45, phase: Math.random() * Math.PI * 2
    }));
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    // Low-contrast ARCHBUILD wordmark travels continuously across the background.
    const drift = ((performance.now() * 0.012) % (width + 560)) - 280;
    ctx.save();
    ctx.translate(drift, height * 0.78);
    ctx.rotate(-0.055);
    ctx.font = "800 54px Manrope, sans-serif";
    ctx.letterSpacing = "5px";
    ctx.fillStyle = "rgba(32,200,120,.045)";
    ctx.fillText("ARCHBUILD", 0, 0);
    ctx.fillStyle = "rgba(239,68,68,.035)";
    ctx.fillText("ARCHBUILD", -width - 560, -height * .34);
    ctx.restore();
    ctx.save();
    ctx.lineWidth = 1;
    const spacing = 112;
    ctx.strokeStyle = "rgba(32,200,120,.045)";
    for (let x = 0; x < width; x += spacing) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += spacing) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!reduceMotion) {
        p.x += p.vx; p.y += p.vy; p.phase += .006;
        if (p.x < -10 || p.x > width + 10) p.vx *= -1;
        if (p.y < -10 || p.y > height + 10) p.vy *= -1;
      }
      for (let j = i + 1; j < points.length; j++) {
        const q = points[j], dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 148) {
          ctx.strokeStyle = "rgba(32,200,120," + ((1 - dist / 148) * .105) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const pulse = .65 + Math.sin(p.phase) * .25;
      ctx.beginPath();
      ctx.fillStyle = "rgba(239,68,68," + (.42 * pulse) + ")";
      ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (!reduceMotion && !document.hidden) raf = requestAnimationFrame(draw);
  }

  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", updateProgress, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduceMotion) draw();
  });

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach(link => {
    const target = (link.getAttribute("href") || "").split("/").pop().toLowerCase();
    if (target === current) link.setAttribute("aria-current", "page");
  });

  resize();
  updateProgress();
})();