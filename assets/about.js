/* ============================================================
   CONTINUUM — About page
   Scene artwork · parallax drift · the live ecosystem pulse
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, drift, sparkPath, reduceMotion } = window.Continuum;

  /* ---------------------------------------------------------
     1. Paint the scene artwork
     --------------------------------------------------------- */
  $$("[data-art]").forEach((slot, i) => {
    slot.insertAdjacentHTML("afterbegin", window.ContinuumArt.render(slot.dataset.art, "a" + i));
  });
  window.Continuum.observeScenes();

  /* ---------------------------------------------------------
     2. Parallax drift on scroll
     --------------------------------------------------------- */
  const parallaxItems = $$("[data-parallax]");
  if (parallaxItems.length && !reduceMotion) {
    let ticking = false;

    const apply = () => {
      const mid = window.innerHeight / 2;
      parallaxItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
        const centre = rect.top + rect.height / 2;
        const offset = (centre - mid) * parseFloat(el.dataset.parallax || "0.06");
        el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
      });
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(apply);
      },
      { passive: true }
    );
    apply();
  }

  /* ---------------------------------------------------------
     3. Live ecosystem pulse
     --------------------------------------------------------- */
  const clock = $("#pulse-clock");
  if (!clock) return;

  const state = {
    air: 96.4, pods: 2318, link: 1_842_000, grid: 118,
    co2: 112, harvest: 8.6, wait: 71, trips: 4_180_000, integrity: 99.4, flags: 214,
  };

  const history = Array.from({ length: 60 }, (_, i) => 60 + Math.sin(i / 4) * 14 + Math.random() * 8);
  const history2 = Array.from({ length: 60 }, (_, i) => 45 + Math.cos(i / 6) * 12 + Math.random() * 6);

  const el = {
    air: $("#m-air"), pods: $("#m-pods"), link: $("#m-link"), grid: $("#m-grid"),
    dAir: $("#d-air"), dPods: $("#d-pods"), dLink: $("#d-link"),
    bAir: $("#b-air"), bPods: $("#b-pods"), bLink: $("#b-link"), bGrid: $("#b-grid"),
    spark: $("#spark-line"), spark2: $("#spark-line-2"),
  };

  const setDelta = (node, value, decimals = 0) => {
    if (!node) return;
    const up = value >= 0;
    node.textContent = (up ? "+" : "−") + Math.abs(value).toFixed(decimals);
    node.classList.toggle("is-down", !up);
  };

  const tick = () => {
    const prev = { ...state };

    state.air = drift(state.air, 0.35, 92, 99.4);
    state.pods = Math.round(drift(state.pods, 26, 2050, 2400));
    state.link = Math.round(drift(state.link, 9000, 1_700_000, 1_980_000));
    state.grid = drift(state.grid, 2.4, 104, 134);

    el.air.textContent = state.air.toFixed(1);
    el.pods.textContent = state.pods.toLocaleString("en-US");
    el.link.textContent = (state.link / 1e6).toFixed(2) + "M";
    el.grid.textContent = "+" + state.grid.toFixed(0) + "%";

    setDelta(el.dAir, state.air - prev.air, 1);
    setDelta(el.dPods, state.pods - prev.pods);
    setDelta(el.dLink, (state.link - prev.link) / 1000, 0);

    el.bAir.style.width = state.air + "%";
    el.bPods.style.width = (state.pods / 2400) * 100 + "%";
    el.bLink.style.width = (state.link / 1_980_000) * 100 + "%";
    el.bGrid.style.width = ((state.grid - 100) / 40) * 100 + "%";

    history.push(drift(history[history.length - 1], 7, 20, 96));
    history.shift();
    history2.push(drift(history2[history2.length - 1], 5, 14, 74));
    history2.shift();
    el.spark.setAttribute("d", sparkPath(history, 600, 46));
    el.spark2.setAttribute("d", sparkPath(history2, 600, 46));

    // per-system panels
    state.co2 = drift(state.co2, 3.2, 88, 138);
    state.harvest = drift(state.harvest, 0.4, 6.2, 11.8);
    state.wait = drift(state.wait, 6, 52, 104);
    state.trips = Math.round(drift(state.trips, 6400, 3_900_000, 4_600_000));
    state.integrity = drift(state.integrity, 0.12, 98.8, 99.9);
    state.flags = Math.round(drift(state.flags, 4, 180, 260));

    $("#p-co2").textContent = state.co2.toFixed(0) + " t";
    $("#p-co2-bar").style.width = (state.co2 / 140) * 100 + "%";
    $("#p-harvest").textContent = state.harvest.toFixed(1) + " kt";
    $("#p-wait").textContent = Math.round(state.wait) + " s";
    $("#p-wait-bar").style.width = (1 - (state.wait - 40) / 80) * 100 + "%";
    $("#p-trips").textContent = (state.trips / 1e6).toFixed(2) + "M";
    $("#p-integrity").textContent = state.integrity.toFixed(1) + "%";
    $("#p-integrity-bar").style.width = state.integrity + "%";
    $("#p-flags").textContent = state.flags.toLocaleString("en-US");

    clock.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
  };

  tick();
  let timer = setInterval(tick, 2200);

  // Only stream while the section is on screen and the tab is visible.
  const section = $("#pulse");
  const obs = new IntersectionObserver(
    ([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting && !document.hidden) timer = setInterval(tick, 2200);
    },
    { threshold: 0.05 }
  );
  obs.observe(section);

  document.addEventListener("visibilitychange", () => {
    clearInterval(timer);
    if (!document.hidden) timer = setInterval(tick, 2200);
  });
})();
