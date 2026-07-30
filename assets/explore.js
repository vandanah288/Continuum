/* ============================================================
   CONTINUUM — Explore page
   Slanted service panels that expand full-screen on select.
   Uses a FLIP-style transition: measure the panel, place the
   overlay on top of it, then animate the overlay to fill.
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, reduceMotion } = window.Continuum;

  const SERVICES = {
    bloomgrid: {
      no: "Service 01",
      title: "Bloomgrid",
      accent: "var(--bio)",
      href: "bloomgrid.html",
      lede: "Not a city that was built, but one that was grown. Forty-two living towers stand on a reclaimed delta — engineered moss on the north faces, solar-reactive glass on the south, and farm decks threaded through the middle where offices used to be.",
      stats: [
        ["41 kt", "CO₂ filtered per year"],
        ["78%", "Produce grown on site"],
        ["42", "Living towers"],
        ["99.2%", "Water loop efficiency"],
      ],
      features: [
        ["Living façades", "Engineered <em>Bryum continuum</em> covers the shaded flank of every tower, scrubbing the air and maintaining itself on rainfall alone once established."],
        ["Solar-reactive glass", "Panels tint in proportion to incident light while harvesting the fraction they reject. No wiring, no controller — the response is a property of the material."],
        ["Vertical farms", "Twelve growing decks per tower put every meal within nine minutes of the plate, and supply 78% of everything the district eats."],
        ["Closed greywater", "A loop running the full height of each tower irrigates the moss and the decks, then returns and is polished by reed beds at the base."],
      ],
      body: "Construction here is closer to horticulture than engineering. A mycelium-bonded lattice is printed on site and carries load within nine days, then continues to stiffen for a year as the binder mineralises. Moss is sprayed onto the north flank in a nutrient slurry; glazing is hung in sequence with the moss growth so the tower's thermal balance never swings. A Bloomgrid tower opens only once it runs a net energy and carbon surplus — none has ever opened at a deficit.",
    },
    transit: {
      no: "Service 02",
      title: "Neon Transit",
      accent: "var(--cyan)",
      href: "neon-transit.html",
      art: "flyingcars",
      lede: "Eleven grade-separated skylanes carry 2,400 autonomous pods above the district. There is no timetable and no platform. You name a destination, the mesh reserves a corridor, and a pod meets you at the nearest terrace in a median of seventy-one seconds.",
      stats: [
        ["71 s", "Median wait"],
        ["2,400", "Active pods"],
        ["Zero", "Ground conflicts"],
        ["₡2.40", "Boarding, per passenger"],
      ],
      features: [
        ["Demand, not schedules", "The mesh holds a rolling ninety-second forecast of every terrace, so most pods are repositioning toward you before you finish asking."],
        ["Corridor reservation", "Each journey reserves a four-dimensional corridor — three of space, one of time. Congestion is resolved before departure rather than in the air."],
        ["Eleven stacked lanes", "Lanes are separated vertically by 40 m and crossings never happen at the same altitude, removing the entire class of intersection conflicts."],
        ["Powered by the towers", "Terraces are inductive charge decks fused into Bloomgrid façades, so pods top up from façade harvest rather than the regional grid."],
      ],
      body: "Pods cruise at a deliberately unhurried 96 km/h. Ducted rotors and an active noise skin keep them at 41 dB at street level — quieter than the moss-damped façades they fly between. Every pod runs three dissimilar autonomy stacks voting in real time; disagreement triggers an immediate controlled descent to the nearest terrace, a manoeuvre used 214 times without a single injury.",
    },
    synapse: {
      no: "Service 03",
      title: "SynapseLink",
      accent: "var(--gold)",
      href: "synapselink.html",
      lede: "A neural lace thinner than a hair, woven along the cortex in a forty-minute outpatient session. It does not replace your mind. It gives it a backup, a library, a gentle hand on the dial, and a physician that never sleeps.",
      stats: [
        ["14 mo", "Median early warning"],
        ["4.2 h", "Typical skill install"],
        ["Nightly", "Encrypted backup"],
        ["±30%", "Mood tuning bound"],
      ],
      features: [
        ["Memory backup", "Encrypted nightly snapshots of episodic memory, restorable after trauma. Held on your key — Continuum stores ciphertext and cannot open it."],
        ["Skill downloads", "Motor and language patterns installed over hours instead of years, consolidated during sleep like any other practice."],
        ["Mood tuning", "Bounded to ±30% of your own baseline and decaying to neutral within four hours. The lace physically cannot hold a mood in place."],
        ["Health monitoring", "A continuous neuro-cardiac watch that flags drift a median of fourteen months before a resident notices a symptom."],
      ],
      body: "SynapseLink is the most invasive thing Continuum has ever made, so its limits are written into the hardware rather than the terms of service. The lace reads continuously but writes only when you physically confirm at the console — there is no remote write path. Memory can be restored whole or not at all; selective editing is not implemented and will not be. Explantation is a ninety-minute procedure available on demand, free, with no waiting period. 1,144 residents have taken it, and that number is published quarterly.",
    },
  };

  /* ---------------------------------------------------------
     1. Paint the artwork into each panel
     --------------------------------------------------------- */
  $$("[data-art]").forEach((slot, i) => {
    slot.innerHTML = window.ContinuumArt.render(slot.dataset.art, "p" + i);
  });
  window.Continuum.observeScenes();

  /* ---------------------------------------------------------
     2. The expanding detail view
     --------------------------------------------------------- */
  const detail = $("#detail");
  const detailArt = $("#detail-art");
  const detailBody = $("#detail-body");
  const closeBtn = $("#detail-close");
  if (!detail) return;

  const DURATION = reduceMotion ? 1 : 780;
  let openPanel = null;
  let busy = false;

  const isSkewed = () => window.matchMedia("(min-width: 901px)").matches;

  const geometryFromRect = (r) => ({
    left: r.left + "px",
    top: r.top + "px",
    width: r.width + "px",
    height: r.height + "px",
    borderRadius: "22px",
    transform: isSkewed() ? "skewX(-9deg)" : "skewX(0deg)",
  });

  const geometryFull = () => ({
    left: "0px",
    top: "0px",
    width: window.innerWidth + "px",
    height: window.innerHeight + "px",
    borderRadius: "0px",
    transform: "skewX(0deg)",
  });

  const setGeometry = (g) => Object.assign(detail.style, g);

  const buildContent = (key) => {
    const s = SERVICES[key];
    detail.style.setProperty("--accent", s.accent);
    detailArt.innerHTML = window.ContinuumArt.render(s.art || key, "d");
    window.Continuum.observeScenes(detailArt);

    detailBody.innerHTML = `
      <span class="detail__eyebrow">${s.no}</span>
      <h2 class="detail__title" id="detail-title">${s.title}</h2>
      <p class="detail__lede">${s.lede}</p>
      <ul class="detail__stats">
        ${s.stats.map(([v, l]) => `<li><b>${v}</b><span>${l}</span></li>`).join("")}
      </ul>
      <ul class="detail__features">
        ${s.features.map(([t, d]) => `<li><strong>${t}</strong>${d}</li>`).join("")}
      </ul>
      <div>
        <p style="color:var(--ink-soft); max-width:64ch">${s.body}</p>
        <div class="detail__actions">
          <a class="link-arrow" href="${s.href}">
            <span class="link-arrow__icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 8h12M9 3l5 5-5 5"/></svg></span>
            <span class="link-arrow__text">Open the full ${s.title} page</span>
          </a>
          <button class="btn btn--ghost btn--sm" type="button" data-detail-back>Back to services</button>
        </div>
      </div>`;
  };

  const open = (panel) => {
    if (busy || openPanel) return;
    busy = true;
    openPanel = panel;

    buildContent(panel.dataset.service);

    // FLIP: start exactly on top of the panel, then grow to fill.
    detail.hidden = false;
    detail.style.transition = "none";
    setGeometry(geometryFromRect(panel.getBoundingClientRect()));
    detail.classList.add("is-active");
    void detail.offsetWidth; // force the start state to commit

    detail.style.transition = reduceMotion
      ? "none"
      : `left ${DURATION}ms cubic-bezier(.72,0,.18,1), top ${DURATION}ms cubic-bezier(.72,0,.18,1),
         width ${DURATION}ms cubic-bezier(.72,0,.18,1), height ${DURATION}ms cubic-bezier(.72,0,.18,1),
         transform ${DURATION}ms cubic-bezier(.72,0,.18,1), border-radius ${DURATION}ms ease`;
    setGeometry(geometryFull());

    document.body.classList.add("is-locked");

    setTimeout(() => {
      detail.classList.add("is-open", "is-full");
      closeBtn.focus();
      busy = false;
    }, DURATION * 0.55);
  };

  const close = () => {
    if (busy || !openPanel) return;
    busy = true;
    const panel = openPanel;

    detail.classList.remove("is-open", "is-full");
    detail.querySelector(".detail__scroll").scrollTop = 0;
    setGeometry(geometryFromRect(panel.getBoundingClientRect()));

    setTimeout(() => {
      detail.classList.remove("is-active");
      detail.hidden = true;
      detail.style.transition = "none";
      detailArt.innerHTML = "";
      document.body.classList.remove("is-locked");
      panel.focus();
      openPanel = null;
      busy = false;
    }, DURATION);
  };

  $$(".slant-panel").forEach((panel) => {
    panel.addEventListener("click", () => open(panel));
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(panel);
      }
    });
  });

  closeBtn.addEventListener("click", close);
  detailBody.addEventListener("click", (e) => {
    if (e.target.closest("[data-detail-back]")) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openPanel) close();
  });

  // Keep focus inside the dialog while it is open.
  document.addEventListener("focusin", (e) => {
    if (!openPanel || detail.contains(e.target)) return;
    closeBtn.focus();
  });

  // If the viewport changes while open, re-fit rather than leaving a gap.
  window.addEventListener("resize", () => {
    if (openPanel && !busy) setGeometry(geometryFull());
  });

  /* ---------------------------------------------------------
     3. Deep link — explore.html?service=transit opens directly
     --------------------------------------------------------- */
  const wanted = new URLSearchParams(location.search).get("service");
  if (wanted && SERVICES[wanted]) {
    const panel = $(`.slant-panel[data-service="${wanted}"]`);
    if (panel) setTimeout(() => open(panel), 420);
  }
})();
