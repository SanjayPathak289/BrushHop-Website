(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (q, el = document) => [...el.querySelectorAll(q)];

  // App Store link
  const store = window.BRUSH_HOP?.appStoreUrl;
  if (store) all("[data-app-store]").forEach(a => (a.href = store));

  // Films play only while they are on screen
  if (calm) all("video").forEach(v => (v.controls = true));
  else {
    const films = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => {}); else target.pause();
    }), { rootMargin: "100px" });
    all("video").forEach(v => films.observe(v));
  }
  if (calm) return;

  // A tap makes a jelly jump and splash
  const paint = { hero: "#FF1F7D", laugh: "#0A9BFF", squeezed: "#FFC21A", wow: "#2FE0A8", bored: "#A87BFF", goofy: "#FF9A2E", wink: "#FF4438", late: "#36C636", fan: "#E052E6", shy: "#4A5CF0" };
  const splash = (x, y, c) => {
    for (let i = 0; i < 12; i++) {
      const d = document.createElement("i"), s = 7 + Math.random() * 12, a = -Math.PI * (.1 + .8 * Math.random()), v = 60 + Math.random() * 90;
      d.className = "drop";
      d.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s * 1.15}px;--c:${c}`;
      document.body.append(d);
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v;
      d.animate([
        { transform: "scale(.4)" },
        { transform: `translate(${dx * .7}px,${dy}px)`, offset: .4, easing: "ease-in" },
        { transform: `translate(${dx * 1.2}px,${dy + 190}px) scale(.5)`, opacity: 0 }
      ], { duration: 750 + Math.random() * 250, easing: "ease-out" }).onfinish = () => d.remove();
    }
  };
  all(".jelly").forEach(j => j.addEventListener("click", e => {
    if (j.classList.contains("poked")) return;
    j.classList.add("poked");
    splash(e.clientX, e.clientY, paint[Object.keys(paint).find(k => j.className.includes(k))]);
    setTimeout(() => j.classList.remove("poked"), 720);
  }));

  // Blinking
  const heroes = all(".p-hero");
  const blink = h => {
    h.classList.add("blink");
    setTimeout(() => h.classList.remove("blink"), 130);
    setTimeout(blink, 2600 + Math.random() * 3800, h);
  };
  heroes.forEach((h, i) => setTimeout(blink, 2200 + i * 900, h));

  // Depth: near things move more with the pointer, far things stay behind while scrolling
  const scenes = all(".scene").map(el => ({ box: el.parentElement, hero: !!el.closest(".hero"), parts: all("[data-d]", el).map(p => [p, +p.dataset.d]), seen: false }));
  let mx = 0, my = 0, x = 0, y = 0, px = innerWidth / 2, py = innerHeight * .4, busy = false;
  const frame = () => {
    x += (mx - x) * .08; y += (my - y) * .08;
    for (const s of scenes) if (s.seen) {
      const down = s.hero ? Math.min(scrollY, innerHeight) : 0;
      for (const [p, d] of s.parts) p.style.transform = `translate3d(${(-x * d * 22).toFixed(1)}px,${(down * (1 - d) * .38 + (1 - y) * d * 4).toFixed(1)}px,0)`;
    }
    for (const h of heroes) {
      const r = h.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = px - (r.left + r.width * .6), dy = py - (r.top + r.height * .45), n = Math.hypot(dx, dy) || 1, k = Math.min(1, n / 220);
      h.style.setProperty("--ex", (dx / n * k).toFixed(3));
      h.style.setProperty("--ey", (dy / n * k).toFixed(3));
    }
    if (Math.abs(mx - x) + Math.abs(my - y) > .002) requestAnimationFrame(frame); else busy = false;
  };
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };
  scenes.forEach(s => new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; wake(); }).observe(s.box));
  addEventListener("pointermove", e => {
    px = e.clientX; py = e.clientY;
    if (e.pointerType === "mouse") { mx = px / innerWidth * 2 - 1; my = py / innerHeight * 2 - 1; }
    wake();
  }, { passive: true });
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake, { passive: true });
})();
