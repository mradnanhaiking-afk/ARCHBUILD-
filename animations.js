
(() => {
  "use strict";

  const body = document.body;
  const root = document.documentElement;

  if (!body || body.dataset.archbuildMotionReady === "true") return;
  body.dataset.archbuildMotionReady = "true";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileQuery = window.matchMedia("(max-width: 800px)");
  const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (window.lucide) window.lucide.createIcons();

  /* ARCHBUILD ARCHITECTURAL DRAWING SYSTEM */

  const canvas = document.createElement("canvas");
  canvas.id = "archbuild-atmosphere";
  canvas.setAttribute("aria-hidden", "true");
  body.prepend(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = null;
  let lastFrame = 0;
  let elapsed = 0;

  const paths = [];

  function addPath(points, options = {}) {
    paths.push({
      points,
      delay: options.delay || 0,
      duration: options.duration || 1,
      alpha: options.alpha || 1,
      dashed: options.dashed || false,
      weight: options.weight || 1
    });
  }

  /* Main architectural elevation */
  addPath([[.61,.73],[.61,.37],[.66,.37],[.66,.29],[.91,.29],[.91,.73],[.61,.73]], {delay:0,duration:1.2,weight:1.5});
  addPath([[.65,.29],[.65,.23],[.92,.23],[.92,.29]], {delay:.15,duration:.65});
  addPath([[.63,.37],[.94,.37]], {delay:.4,duration:.45});
  addPath([[.61,.51],[.92,.51]], {delay:.7,duration:.45});
  addPath([[.61,.65],[.92,.65]], {delay:.9,duration:.45});
  addPath([[.61,.73],[.94,.73]], {delay:1.1,duration:.45});

  /* Vertical facade divisions */
  [.70,.76,.82,.88].forEach((x,i) => {
    addPath([[x,.37],[x,.73]], {delay:.45+i*.12,duration:.55,alpha:.75});
  });

  /* Windows and balcony openings */
  [.405,.545,.685].forEach((y,row) => {
    [.675,.735,.795,.855].forEach((x,col) => {
      addPath([[x,y],[x+.035,y],[x+.035,y+.075],[x,y+.075],[x,y]], {
        delay:.9+(row*.12)+(col*.07),
        duration:.38,
        alpha:.8
      });
    });
  });

  /* Balcony rails */
  [.49,.63].forEach((y,i) => {
    addPath([[.655,y],[.92,y]], {delay:1.35+i*.2,duration:.4,alpha:.55});
    addPath([[.655,y-.018],[.92,y-.018]], {delay:1.4+i*.2,duration:.4,alpha:.4});
  });

  /* Entrance and ground line */
  addPath([[.77,.73],[.77,.65],[.84,.65],[.84,.73]], {delay:1.6,duration:.45});
  addPath([[.55,.76],[.97,.76]], {delay:1.8,duration:.5,alpha:.55});
  addPath([[.58,.78],[.94,.78]], {delay:1.9,duration:.4,alpha:.3});

  /* Architectural plan / drafting geometry */
  addPath([[.10,.57],[.38,.57],[.38,.79],[.10,.79],[.10,.57]], {delay:.4,duration:.9,alpha:.48});
  addPath([[.10,.66],[.38,.66]], {delay:.8,duration:.4,alpha:.5});
  addPath([[.24,.57],[.24,.79]], {delay:.9,duration:.4,alpha:.5});
  addPath([[.10,.73],[.24,.73],[.24,.79]], {delay:1.1,duration:.4,alpha:.4});
  addPath([[.29,.57],[.29,.66],[.38,.66]], {delay:1.25,duration:.4,alpha:.4});

  /* Construction guides */
  addPath([[.58,.19],[.95,.19]], {delay:.2,duration:.8,alpha:.35,dashed:true});
  addPath([[.58,.82],[.95,.82]], {delay:1.4,duration:.6,alpha:.35,dashed:true});
  addPath([[.57,.22],[.57,.79]], {delay:.6,duration:.7,alpha:.25,dashed:true});
  addPath([[.95,.22],[.95,.79]], {delay:1,duration:.7,alpha:.25,dashed:true});

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, mobileQuery.matches ? 1.15 : 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (reducedMotion) drawArchitecture(2600);
  }

  function line(points, color, weight = 1, dashed = false) {
    if (points.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(points[0][0] * width, points[0][1] * height);

    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0] * width, points[i][1] * height);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.setLineDash(dashed ? [5, 7] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawPath(item, progress, baseColor) {
    const local = Math.max(0, Math.min(1,
      (progress - item.delay) / item.duration
    ));

    if (local <= 0) return;

    const points = item.points;
    let total = 0;
    const segments = [];

    for (let i = 1; i < points.length; i++) {
      const x1 = points[i-1][0] * width;
      const y1 = points[i-1][1] * height;
      const x2 = points[i][0] * width;
      const y2 = points[i][1] * height;
      const length = Math.hypot(x2-x1, y2-y1);

      segments.push({x1,y1,x2,y2,length});
      total += length;
    }

    let remaining = total * local;

    ctx.beginPath();

    for (const segment of segments) {
      if (remaining <= 0) break;

      const amount = Math.min(1, remaining / segment.length);

      ctx.moveTo(segment.x1, segment.y1);
      ctx.lineTo(
        segment.x1 + (segment.x2-segment.x1)*amount,
        segment.y1 + (segment.y2-segment.y1)*amount
      );

      remaining -= segment.length;
    }

    const color = item.alpha * (mobileQuery.matches ? .48 : .72);

    ctx.strokeStyle = baseColor.replace("ALPHA", color.toFixed(3));
    ctx.lineWidth = item.weight;
    ctx.setLineDash(item.dashed ? [5,7] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawDimensions() {
    const mobile = mobileQuery.matches;
    const color = mobile
      ? "rgba(32,200,120,.10)"
      : "rgba(32,200,120,.19)";

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(180,198,185,.35)";
    ctx.lineWidth = .7;
    ctx.font = "9px monospace";

    /* Measurement ticks */
    const x = width * .945;
    const y1 = height * .29;
    const y2 = height * .73;

    ctx.beginPath();
    ctx.moveTo(x,y1);
    ctx.lineTo(x,y2);
    ctx.moveTo(x-5,y1);
    ctx.lineTo(x+5,y1);
    ctx.moveTo(x-5,y2);
    ctx.lineTo(x+5,y2);
    ctx.stroke();

    ctx.fillText("ELEVATION", width*.835, height*.205);
    ctx.fillText("A — 01", width*.11, height*.545);

    /* Crosshair markers */
    [[.61,.29],[.91,.29],[.61,.73],[.91,.73]].forEach(([px,py]) => {
      const cx = width*px;
      const cy = height*py;

      ctx.beginPath();
      ctx.moveTo(cx-5,cy);
      ctx.lineTo(cx+5,cy);
      ctx.moveTo(cx,cy-5);
      ctx.lineTo(cx,cy+5);
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawArchitecture(time) {
    ctx.clearRect(0,0,width,height);

    const mobile = mobileQuery.matches;
    const accent = "rgba(32,200,120,ALPHA)";
    const secondary = "rgba(239,68,68,ALPHA)";

    /* Quiet drafting grid */
    ctx.save();
    ctx.strokeStyle = mobile
      ? "rgba(32,200,120,.018)"
      : "rgba(32,200,120,.028)";
    ctx.lineWidth = .6;

    const grid = mobile ? 82 : 104;

    for (let x=0; x<width; x+=grid) {
      ctx.beginPath();
      ctx.moveTo(x,0);
      ctx.lineTo(x,height);
      ctx.stroke();
    }

    for (let y=0; y<height; y+=grid) {
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.lineTo(width,y);
      ctx.stroke();
    }
    ctx.restore();

    /* Drawing reveal cycle */
    const cycle = time % 19000;
    const progress = Math.min(1, cycle / 3100);
    const fade = cycle > 16500
      ? Math.max(0, 1 - (cycle-16500)/2500)
      : 1;

    ctx.save();
    ctx.globalAlpha = fade;

    paths.forEach((item,index) => {
      drawPath(item, progress, index % 7 === 0 ? secondary : accent);
    });

    drawDimensions();

    /* Slow drafting light sweep */
    const sweepX = ((cycle / 19000) * 1.25 - .12) * width;

    const sweep = ctx.createLinearGradient(sweepX-80,0,sweepX+80,0);
    sweep.addColorStop(0,"rgba(32,200,120,0)");
    sweep.addColorStop(.5,"rgba(32,200,120,.055)");
    sweep.addColorStop(1,"rgba(32,200,120,0)");

    ctx.fillStyle = sweep;
    ctx.fillRect(0,0,width,height);

    ctx.restore();
  }

  function animate(timestamp) {
    if (document.hidden || reducedMotion) {
      frame = null;
      return;
    }

    const mobile = mobileQuery.matches;
    const interval = mobile ? 50 : 33;

    if (timestamp-lastFrame < interval) {
      frame = requestAnimationFrame(animate);
      return;
    }

    const delta = Math.min(timestamp-(lastFrame || timestamp),50);
    elapsed += delta;
    lastFrame = timestamp;

    drawArchitecture(elapsed);
    frame = requestAnimationFrame(animate);
  }

  function start() {
    if (reducedMotion || document.hidden || frame !== null) return;
    frame = requestAnimationFrame(animate);
  }

  function stop() {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  window.addEventListener("resize", resizeCanvas, {passive:true});

  mobileQuery.addEventListener?.("change", resizeCanvas);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      lastFrame = 0;
      start();
    }
  });

  resizeCanvas();
  start();

  /* SCROLL PROGRESS */

  const progressBar = document.createElement("div");
  progressBar.id = "archbuild-scroll-progress";
  progressBar.setAttribute("aria-hidden","true");
  body.appendChild(progressBar);

  /* ACTIVE NAVIGATION */

  const currentPage =
    (location.pathname.split("/").pop() || "index.html").toLowerCase();

  document.querySelectorAll(".nav-links a").forEach(link => {
    const target = (link.getAttribute("href") || "")
      .split("/").pop().toLowerCase();

    if (target === currentPage) {
      link.setAttribute("aria-current","page");
    }
  });

  /* SCROLL REVEAL */

  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      });
    }, {
      threshold:.12,
      rootMargin:"0px 0px -5% 0px"
    });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("show"));
  }

  /* SCROLL MOTION */

  let scrollTicking = false;
  const heroPhoto = document.querySelector(".hero-photo");
  const parallaxItems = [
    ...document.querySelectorAll(".building-gallery figure,.team-photo")
  ];

  function updateScrollMotion() {
    const y = window.scrollY || 0;
    const max = Math.max(1,root.scrollHeight-window.innerHeight);

    progressBar.style.width = Math.min(100,(y/max)*100)+"%";

    if (!reducedMotion && heroPhoto && !mobileQuery.matches) {
      const rect = heroPhoto.getBoundingClientRect();

      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        heroPhoto.style.setProperty(
          "--ab-hero-shift",
          Math.max(-22,Math.min(22,y*-.035))+"px"
        );
      }
    }

    if (!reducedMotion && !mobileQuery.matches) {
      parallaxItems.forEach(item => {
        const rect = item.getBoundingClientRect();

        if (rect.bottom < -80 || rect.top > window.innerHeight+80) return;

        const offset =
          (rect.top+rect.height/2-window.innerHeight/2)*-.035;

        item.style.setProperty(
          "--ab-image-shift",
          Math.max(-12,Math.min(12,offset))+"px"
        );
      });
    }

    scrollTicking = false;
  }

  window.addEventListener("scroll",() => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollMotion);
  },{passive:true});

  window.addEventListener("resize",updateScrollMotion,{passive:true});
  updateScrollMotion();

  /* HEADER STATE */

  const header = document.getElementById("header");

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("scrolled",window.scrollY>35);
    };

    window.addEventListener("scroll",updateHeader,{passive:true});
    updateHeader();
  }

  /* SUBTLE HERO POINTER RESPONSE */

  if (!reducedMotion && pointerQuery.matches && !mobileQuery.matches) {
    const hero = document.querySelector(".hero-visual");

    if (hero) {
      hero.addEventListener("pointermove",event => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX-rect.left)/rect.width-.5;
        const y = (event.clientY-rect.top)/rect.height-.5;

        hero.style.setProperty("--ab-pointer-x",(x*5).toFixed(2)+"px");
        hero.style.setProperty("--ab-pointer-y",(y*5).toFixed(2)+"px");
      },{passive:true});

      hero.addEventListener("pointerleave",() => {
        hero.style.removeProperty("--ab-pointer-x");
        hero.style.removeProperty("--ab-pointer-y");
      },{passive:true});
    }
  }
})();
