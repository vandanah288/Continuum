/* ============================================================
   CONTINUUM — Bloomgrid page
   Clickable district plan · tower layer explorer · live vitals
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, drift } = window.Continuum;

  /* ---------------------------------------------------------
     Quarters
     --------------------------------------------------------- */
  const QUARTERS = {
    marsh: {
      name: "Saltmarsh Quarter", code: "Q1 · West Delta", cx: 155, cy: 350,
      towers: 6, canopy: "94% moss coverage", crop: "Salt-tolerant greens, samphire, reed protein",
      people: "1.2 M", transit: "Tidal Gate (Lane 01)",
      desc: "The oldest quarter and the lowest-lying. Its towers stand in the tidal marsh on mycelium piles that flex with the water rather than resist it.",
      chips: ["First-built", "Flood buffer", "Reed protein"],
    },
    verdigris: {
      name: "Verdigris Quarter", code: "Q2 · West Core", cx: 310, cy: 305,
      towers: 8, canopy: "97% moss coverage", crop: "Leaf crops, mushrooms, medicinal cultures",
      people: "2.4 M", transit: "Moss Quarter (Lanes 01, 02)",
      desc: "The densest moss coverage in the district — the original strain, now in its eleventh generation. Air here tests cleaner than the regional baseline by a factor of nine.",
      chips: ["Original strain", "Cleanest air", "Mycology labs"],
    },
    spire: {
      name: "Spire Core", code: "Q3 · Central", cx: 470, cy: 275,
      towers: 5, canopy: "71% moss coverage", crop: "Vertical orchards, grain terraces",
      people: "2.9 M", transit: "Spire Junction (Lanes 01, 02, 03)",
      desc: "The civic heart, built around Tower 01. Lower moss coverage is deliberate: the south flanks are almost entirely solar-reactive glass, and the core is the district's largest single generator.",
      chips: ["Civic heart", "Primary hub", "Largest generator"],
    },
    farms: {
      name: "North Farms", code: "Q4 · North", cx: 380, cy: 130,
      towers: 11, canopy: "88% moss coverage", crop: "Staples — grain, legumes, roots, protein cultures",
      people: "1.6 M", transit: "Farmdeck North (Lane 03)",
      desc: "Eleven towers given over almost entirely to growing. Seventy-eight percent of everything District 07 eats is harvested within these walls and flown out within nine minutes.",
      chips: ["78% of district produce", "Cargo priority", "Seed vault"],
    },
    lantern: {
      name: "Lantern Quarter", code: "Q5 · East", cx: 640, cy: 265,
      towers: 7, canopy: "82% moss coverage", crop: "Spice terraces, night-blooming cultivars",
      people: "2.1 M", transit: "Lumen Bazaar (Lane 01)",
      desc: "The night district. Its solar-reactive glass runs an amber cultivar that holds warmth after dusk, so the quarter glows gold long after the rest of the city has cooled.",
      chips: ["Night bazaar", "Amber glass", "Spice terraces"],
    },
    works: {
      name: "Delta Works", code: "Q6 · South East", cx: 640, cy: 390,
      towers: 5, canopy: "58% moss coverage", crop: "Algae bioreactors, material cultures",
      people: "1.2 M", transit: "Delta Works (Lanes 02, 03)",
      desc: "Where the district makes its own parts. Algae bioreactors feed the composite printers that grow every new lattice, so Bloomgrid expands using material it produced itself.",
      chips: ["Fabrication", "Algae reactors", "Fleet depot"],
    },
  };

  /* ---------------------------------------------------------
     1. Quarter labels + tower dots on the plan
     --------------------------------------------------------- */
  const labelLayer = $("#quarter-labels");
  const SVG_NS = "http://www.w3.org/2000/svg";

  if (labelLayer) {
    Object.entries(QUARTERS).forEach(([id, q]) => {
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("pointer-events", "none");

      // scatter one dot per tower around the quarter centre
      let dots = "";
      for (let i = 0; i < q.towers; i++) {
        const a = (i / q.towers) * Math.PI * 2;
        const r = 26 + (i % 3) * 12;
        const x = q.cx + Math.cos(a) * r;
        const y = q.cy + Math.sin(a) * r * 0.62;
        dots += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="4" height="${8 + (i % 4) * 3}"
                  fill="#5cffab" opacity=".55" rx="1"/>`;
      }

      g.innerHTML = `
        ${dots}
        <text x="${q.cx}" y="${q.cy + 4}" text-anchor="middle"
              fill="#a9c4bd" font-family="JetBrains Mono, monospace" font-size="11"
              letter-spacing="1.5">${q.name.split(" ")[0].toUpperCase()}</text>`;
      labelLayer.appendChild(g);
    });
  }

  /* ---------------------------------------------------------
     2. Quarter selection
     --------------------------------------------------------- */
  const q = {
    name: $("#q-name"), code: $("#q-code"), empty: $("#q-empty"), detail: $("#q-detail"),
    desc: $("#q-desc"), towers: $("#q-towers"), canopy: $("#q-canopy"), crop: $("#q-crop"),
    people: $("#q-people"), transit: $("#q-transit"), chips: $("#q-chips"),
  };

  const selectQuarter = (id, { announce = true } = {}) => {
    const data = QUARTERS[id];
    if (!data || !q.name) return;

    $$(".map-district").forEach((p) => p.classList.toggle("is-active", p.dataset.quarter === id));
    $$("[data-qquick]").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.qquick === id)));

    q.name.textContent = data.name;
    q.code.textContent = data.code;
    q.empty.hidden = true;
    q.detail.hidden = false;
    q.desc.textContent = data.desc;
    q.towers.textContent = data.towers + " living towers";
    q.canopy.textContent = data.canopy;
    q.crop.textContent = data.crop;
    q.people.textContent = data.people;
    q.transit.textContent = data.transit;
    q.chips.innerHTML = data.chips.map((c) => `<span class="chip">${c}</span>`).join("");

    if (announce) window.continuumToast(`${data.name} — ${data.towers} towers, ${data.canopy}`, "", 2800);
  };

  $$(".map-district").forEach((poly) => {
    poly.addEventListener("click", () => selectQuarter(poly.dataset.quarter));
    poly.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectQuarter(poly.dataset.quarter);
      }
    });
  });

  const quickWrap = $("#q-quick");
  if (quickWrap) {
    quickWrap.innerHTML = Object.entries(QUARTERS)
      .map(([id, data]) =>
        `<button class="chip" type="button" data-qquick="${id}" aria-pressed="false">${data.name}</button>`
      )
      .join("");
    quickWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qquick]");
      if (btn) selectQuarter(btn.dataset.qquick);
    });
  }

  /* ---------------------------------------------------------
     3. Tower layers — bands on the section + a button list
     --------------------------------------------------------- */
  const LAYERS = [
    {
      id: "crown", name: "Canopy crown", y: 40, h: 62, height: "440–480 m",
      desc: "Wind harvesters and the moss nursery. New substrate is cultivated up here where light is unobstructed, then lowered down the north face as it establishes.",
      chips: ["Moss nursery", "Wind harvest", "Rain capture"],
    },
    {
      id: "glass", name: "Solar-reactive glazing", y: 102, h: 88, height: "330–440 m",
      desc: "Photochromic panels that tint in proportion to incident light while harvesting the fraction they reject. No wiring, no controller — the response is a property of the material itself.",
      chips: ["Self-tinting", "Harvests rejected light", "No control system"],
    },
    {
      id: "farm", name: "Farm decks", y: 190, h: 104, height: "200–330 m",
      desc: "Twelve growing decks stacked through the middle third, on the floors that used to be offices. Produce leaves via the terrace and reaches a district market in under nine minutes.",
      chips: ["12 decks", "2 resident allotments", "9-minute supply chain"],
    },
    {
      id: "terrace", name: "Transit terrace", y: 294, h: 56, height: "170–200 m",
      desc: "A Neon Transit station fused into the tower. Inductive charge decks draw straight from the façade harvest, so pods never load the regional grid.",
      chips: ["Neon Transit station", "Inductive charging", "Step-free"],
    },
    {
      id: "homes", name: "Residences", y: 350, h: 96, height: "40–170 m",
      desc: "Homes sit behind a sealed structural skin with the moss substrate outside it. Every unit has a north window onto living green and a south window onto the harvest glass.",
      chips: ["Sealed envelope", "Dual aspect", "Passive thermal"],
    },
    {
      id: "water", name: "Greywater loop", y: 446, h: 44, height: "0–40 m",
      desc: "A closed loop running the full height of the tower. Reclaimed water irrigates the moss and the farm decks, then returns and is polished by reed beds at the base.",
      chips: ["99.2% efficient", "Reed-bed polish", "Closed loop"],
    },
    {
      id: "root", name: "Root cellar", y: 490, h: 30, height: "−20–0 m",
      desc: "Mycelium piles and the composite binder that is still mineralising a decade after the lattice went up. The foundation is measurably stronger every year.",
      chips: ["Mycelium piles", "Still curing", "Flood-flexible"],
    },
  ];

  const bandLayer = $("#tower-bands");
  const listWrap = $("#layer-list");

  const lName = $("#l-name"), lHeight = $("#l-height"), lDesc = $("#l-desc"), lChips = $("#l-chips");

  const selectLayer = (id) => {
    const layer = LAYERS.find((l) => l.id === id);
    if (!layer) return;

    $$("[data-band]").forEach((b) => {
      const on = b.dataset.band === id;
      b.setAttribute("fill", on ? "rgba(255,201,107,.32)" : "rgba(92,255,171,.08)");
      b.setAttribute("stroke", on ? "#ffc96b" : "rgba(92,255,171,.3)");
    });
    $$("[data-layer]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.layer === id)));

    lName.textContent = layer.name;
    lHeight.textContent = layer.height;
    lDesc.textContent = layer.desc;
    lChips.innerHTML = layer.chips.map((c) => `<span class="chip">${c}</span>`).join("");
  };

  if (bandLayer) {
    bandLayer.innerHTML = LAYERS.map(
      (l) => `<rect data-band="${l.id}" x="120" y="${l.y}" width="180" height="${l.h}"
                fill="rgba(92,255,171,.08)" stroke="rgba(92,255,171,.3)" stroke-width="1"
                style="cursor:pointer; transition:fill .3s, stroke .3s"
                tabindex="0" role="button" aria-label="${l.name}, ${l.height}"/>`
    ).join("");

    bandLayer.addEventListener("click", (e) => {
      const band = e.target.closest("[data-band]");
      if (band) selectLayer(band.dataset.band);
    });
    bandLayer.addEventListener("keydown", (e) => {
      const band = e.target.closest("[data-band]");
      if (band && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        selectLayer(band.dataset.band);
      }
    });
  }

  if (listWrap) {
    listWrap.innerHTML = LAYERS.map(
      (l, i) => `<button class="layer" type="button" data-layer="${l.id}" aria-pressed="false">
          <span class="layer__no">${String(i + 1).padStart(2, "0")}</span>
          <span class="layer__name">${l.name}</span>
          <span class="layer__meta">${l.height}</span>
        </button>`
    ).join("");

    listWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-layer]");
      if (btn) selectLayer(btn.dataset.layer);
    });
  }

  /* ---------------------------------------------------------
     4. Residency form — quarter options
     --------------------------------------------------------- */
  const quarterSel = $("#rs-quarter");
  if (quarterSel) {
    quarterSel.innerHTML =
      `<option value="">Select a quarter…</option>` +
      Object.values(QUARTERS).map((qq) => `<option>${qq.name}</option>`).join("") +
      `<option>No preference</option>`;
  }

  /* ---------------------------------------------------------
     5. Live district vitals
     --------------------------------------------------------- */
  const co2El = $("#bg-co2");
  if (co2El) {
    let co2 = 112, solar = 340, water = 99.2;

    const tick = () => {
      co2 = drift(co2, 3.2, 88, 138);
      solar = drift(solar, 12, 280, 420);
      water = drift(water, 0.12, 98.4, 99.8);

      co2El.textContent = co2.toFixed(0) + " t";
      $("#bg-co2-bar").style.width = (co2 / 140) * 100 + "%";
      $("#bg-solar").textContent = "+" + solar.toFixed(0) + " MWh";
      $("#bg-solar-bar").style.width = (solar / 440) * 100 + "%";
      $("#bg-water").textContent = water.toFixed(1) + "%";
      $("#bg-water-bar").style.width = water + "%";
    };

    tick();
    let timer = setInterval(tick, 2800);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(tick, 2800);
    });
  }
})();
