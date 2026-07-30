/* ============================================================
   CONTINUUM — homepage behaviour
   Hero particle mesh · district ticker feed
   (The live pulse now lives on about.html / about.js.)
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, reduceMotion } = window.Continuum;

  /* ---------------------------------------------------------
     0. Paint any scene artwork slots
     --------------------------------------------------------- */
  $$("[data-art]").forEach((slot, i) => {
    slot.insertAdjacentHTML("afterbegin", window.ContinuumArt.render(slot.dataset.art, "h" + i));
  });
  window.Continuum.observeScenes();

  /* ---------------------------------------------------------
     1. Hero canvas — a drifting node mesh standing in for the
        district network. Redraws only while the hero is visible.
     --------------------------------------------------------- */
  const canvas = $("#hero-canvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let nodes = [];
    let raf = null;
    let visible = true;
    let w = 0, h = 0, dpr = 1;

    const PALETTE = ["#5cffab", "#4de8ff", "#ffc96b"];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Node count scales with area so phones don't burn battery.
      const count = Math.max(28, Math.min(90, Math.round((w * h) / 19000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.7,
        c: PALETTE[Math.random() < 0.72 ? 0 : Math.random() < 0.7 ? 1 : 2],
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      // Links first, so nodes sit on top.
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 132) continue;
          ctx.globalAlpha = (1 - dist / 132) * 0.32;
          ctx.strokeStyle = "#5cffab";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;

        ctx.fillStyle = n.c;
        ctx.shadowColor = n.c;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!raf) frame(); };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };

    resize();
    start();
    window.addEventListener("resize", resize, { passive: true });

    // Pause when scrolled past the hero or when the tab is hidden.
    const heroObs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        visible && !document.hidden ? start() : stop();
      },
      { threshold: 0.02 }
    );
    heroObs.observe(canvas);
    document.addEventListener("visibilitychange", () => {
      document.hidden || !visible ? stop() : start();
    });
  }

  /* ---------------------------------------------------------
     2. Ticker — district feed, duplicated so the loop is seamless
     --------------------------------------------------------- */
  const track = $("#ticker-track");
  if (track) {
    const feed = [
      "Tower 19 farm deck harvest <b>+12%</b> this cycle",
      "Skylane 04 rerouted around thermal updraft — <b>no delay</b>",
      "District air quality index <b>21</b> · best in region",
      "SynapseLink nightly backup complete for <b>2.1M</b> laces",
      "Greywater loop efficiency <b>99.2%</b>",
      "Pod fleet utilisation <b>68%</b> · 41 units in maintenance",
      "Solar-reactive glass returned <b>+340 MWh</b> to the grid",
      "Neuroethics board session 118 — minutes published",
    ];
    const html = feed.map((t) => `<span>◈ ${t}</span>`).join("");
    track.innerHTML = html + html; // second copy makes -50% translate seamless
  }
})();
