/* ============================================================
   CONTINUUM — Neon Transit page
   Clickable skylane map · route planner (Dijkstra) · live board
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, drift } = window.Continuum;

  /* Paint any scene artwork slots */
  $$("[data-art]").forEach((slot, i) => {
    slot.insertAdjacentHTML("afterbegin", window.ContinuumArt.render(slot.dataset.art, "t" + i));
  });
  window.Continuum.observeScenes();

  /* ---------------------------------------------------------
     Network model
     --------------------------------------------------------- */
  const LANES = {
    L1: { name: "Lane 01 · Delta Arc",     color: "#4de8ff" },
    L2: { name: "Lane 02 · Harbour Spine", color: "#5cffab" },
    L3: { name: "Lane 03 · Farmdeck Loop", color: "#ffc96b" },
  };

  const STATIONS = {
    TG: {
      name: "Tidal Gate", x: 90, y: 420, zone: "West Delta", lanes: ["L1"],
      flow: 1180, tower: "Tower 03 — Saltmarsh", access: "Step-free · tidal walkway",
      desc: "The westernmost terrace, cantilevered over the reclaimed salt marsh. Its deck doubles as the district's flood-monitoring station.",
      chips: ["Marsh overlook", "Flood sensors", "Night market"],
    },
    MQ: {
      name: "Moss Quarter", x: 180, y: 300, zone: "West Core", lanes: ["L1", "L2"],
      flow: 2640, tower: "Tower 09 — Verdigris", access: "Step-free · two lifts",
      desc: "Wrapped in the district's oldest engineered moss, planted in the first growing season. The terrace smells of rain even in drought.",
      chips: ["Original moss", "Interchange", "Air-quality beacon"],
    },
    HX: {
      name: "Helix Terrace", x: 300, y: 180, zone: "North Core", lanes: ["L1", "L3"],
      flow: 2180, tower: "Tower 14 — Helix", access: "Step-free · spiral ramp",
      desc: "A double-spiral deck winding through the tower's glass flank. Pods enter on the outer helix and depart on the inner.",
      chips: ["Spiral deck", "Interchange", "Glass atrium"],
    },
    SJ: {
      name: "Spire Junction", x: 420, y: 300, zone: "Central", lanes: ["L1", "L2", "L3"],
      flow: 4720, tower: "Tower 01 — The Spire", access: "Step-free · six lifts",
      desc: "The busiest node in District 07 — all three demonstrated lanes converge here, stacked across four altitudes inside the Spire's open core.",
      chips: ["Primary hub", "4 altitudes", "Medical bay", "Charge array"],
    },
    FN: {
      name: "Farmdeck North", x: 380, y: 90, zone: "North Farms", lanes: ["L3"],
      flow: 960, tower: "Tower 22 — Greenhouse", access: "Step-free · freight lift",
      desc: "A working terrace. Cargo pods lift produce from the vertical farms to distribution across the district within nine minutes of harvest.",
      chips: ["Cargo priority", "Harvest hub", "Public walk"],
    },
    LB: {
      name: "Lumen Bazaar", x: 560, y: 190, zone: "East Core", lanes: ["L1"],
      flow: 1940, tower: "Tower 17 — Lantern", access: "Step-free · open concourse",
      desc: "The terrace opens directly onto the night bazaar. Solar-reactive glass overhead shifts from clear to amber as the sun drops.",
      chips: ["Night bazaar", "Amber glass", "Busiest 19:00–01:00"],
    },
    DW: {
      name: "Delta Works", x: 620, y: 400, zone: "South East", lanes: ["L2", "L3"],
      flow: 1420, tower: "Tower 31 — Works", access: "Step-free · industrial lift",
      desc: "Maintenance and fabrication. Forty-one pods sit in the works at any moment for their fortnightly airframe inspection.",
      chips: ["Fleet depot", "Fabrication", "Interchange"],
    },
    VG: {
      name: "Verge Station", x: 740, y: 280, zone: "East Verge", lanes: ["L1", "L2"],
      flow: 1560, tower: "Tower 38 — Verge", access: "Step-free · regional link",
      desc: "The district's edge. Long-haul shuttles depart from the upper deck toward the regional network every four minutes.",
      chips: ["Regional shuttles", "Interchange", "Border deck"],
    },
    OH: {
      name: "Old Harbour", x: 200, y: 470, zone: "South Delta", lanes: ["L2"],
      flow: 880, tower: "Tower 07 — Harbourmaster", access: "Step-free · quayside ramp",
      desc: "Built into the preserved harbourmaster's building — the only pre-Continuum structure still standing in the district.",
      chips: ["Heritage site", "Quayside", "Museum deck"],
    },
  };

  // Adjacency: [from, to, lane, air-minutes]
  const EDGES = [
    ["TG", "MQ", "L1", 1.4], ["MQ", "HX", "L1", 1.6], ["HX", "SJ", "L1", 1.5],
    ["SJ", "LB", "L1", 1.7], ["LB", "VG", "L1", 1.9],
    ["OH", "MQ", "L2", 1.5], ["MQ", "SJ", "L2", 2.2], ["SJ", "DW", "L2", 2.0],
    ["DW", "VG", "L2", 1.5],
    ["FN", "HX", "L3", 1.3], ["HX", "SJ", "L3", 1.5], ["SJ", "DW", "L3", 2.1],
  ];

  const GRAPH = {};
  Object.keys(STATIONS).forEach((id) => (GRAPH[id] = []));
  EDGES.forEach(([a, b, lane, mins]) => {
    GRAPH[a].push({ to: b, lane, mins });
    GRAPH[b].push({ to: a, lane, mins });
  });

  /* ---------------------------------------------------------
     1. Render stations onto the map
     --------------------------------------------------------- */
  const layer = $("#stations");
  const SVG_NS = "http://www.w3.org/2000/svg";

  if (layer) {
    Object.entries(STATIONS).forEach(([id, s]) => {
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "map-node");
      g.setAttribute("data-station", id);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${s.name} station, ${s.lanes.length} lane${s.lanes.length > 1 ? "s" : ""}`);

      const hub = s.lanes.length >= 3;
      g.innerHTML = `
        <circle class="node-hit"  cx="${s.x}" cy="${s.y}" r="26"/>
        <circle class="node-halo" cx="${s.x}" cy="${s.y}" r="${hub ? 13 : 10}"/>
        <circle class="node-ring" cx="${s.x}" cy="${s.y}" r="${hub ? 17 : 14}"/>
        <circle class="node-core" cx="${s.x}" cy="${s.y}" r="${hub ? 7 : 5}"/>
        <text class="node-label" x="${s.x}" y="${s.y - (hub ? 24 : 20)}" text-anchor="middle">${s.name.toUpperCase()}</text>
      `;
      layer.appendChild(g);
    });
  }

  /* ---------------------------------------------------------
     2. Station selection
     --------------------------------------------------------- */
  const info = {
    name: $("#st-name"), code: $("#st-code"), empty: $("#st-empty"), detail: $("#st-detail"),
    desc: $("#st-desc"), zone: $("#st-zone"), lanes: $("#st-lanes"), flow: $("#st-flow"),
    next: $("#st-next"), tower: $("#st-tower"), access: $("#st-access"), chips: $("#st-chips"),
  };

  let activeId = null;

  const selectStation = (id, { announce = true } = {}) => {
    const s = STATIONS[id];
    if (!s || !info.name) return;
    activeId = id;

    $$(".map-node").forEach((n) => n.classList.toggle("is-active", n.dataset.station === id));
    $$("[data-quick]").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.quick === id))
    );

    // Light only the lanes this station serves.
    $$(".map-route").forEach((r) => r.classList.toggle("is-lit", s.lanes.includes(r.dataset.lane)));

    info.name.textContent = s.name;
    info.code.textContent = id + " · " + s.zone;
    info.empty.hidden = true;
    info.detail.hidden = false;
    info.desc.textContent = s.desc;
    info.zone.textContent = s.zone;
    info.lanes.innerHTML = s.lanes
      .map((l) => `<span style="color:${LANES[l].color}">${LANES[l].name}</span>`)
      .join("<br>");
    info.flow.textContent = s.flow.toLocaleString("en-US");
    info.next.textContent = Math.round(20 + Math.random() * 100) + " s";
    info.tower.textContent = s.tower;
    info.access.textContent = s.access;
    info.chips.innerHTML = s.chips.map((c) => `<span class="chip">${c}</span>`).join("");

    if (announce) window.continuumToast(`${s.name} — next pod in ${info.next.textContent}`, "cyan", 2600);
  };

  $$(".map-node").forEach((node) => {
    node.addEventListener("click", () => selectStation(node.dataset.station));
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectStation(node.dataset.station);
      }
    });
  });

  // Shortcut chips beneath the readout
  const quick = $("#st-quick");
  if (quick) {
    quick.innerHTML = Object.entries(STATIONS)
      .map(([id, s]) =>
        `<button class="chip" type="button" data-quick="${id}" aria-pressed="false">${s.name}</button>`
      )
      .join("");
    quick.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick]");
      if (btn) selectStation(btn.dataset.quick);
    });
  }

  /* ---------------------------------------------------------
     3. Routing — Dijkstra with an interchange penalty.
        Shared by the journey form in both of its modes.
     --------------------------------------------------------- */

  /** Cheapest path by air time, with a 1.5-minute penalty per lane change. */
  function findRoute(from, to) {
    const INTERCHANGE_PENALTY = 1.5;
    // State key is "station|lane" so a change of lane is a distinct arrival.
    const dist = new Map();
    const prev = new Map();
    const startKey = from + "|start";
    dist.set(startKey, 0);

    const queue = [{ key: startKey, station: from, lane: "start", cost: 0 }];
    let best = null;

    while (queue.length) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      if (cur.cost > (dist.get(cur.key) ?? Infinity)) continue;

      if (cur.station === to) {
        if (!best || cur.cost < best.cost) best = cur;
        continue;
      }

      GRAPH[cur.station].forEach((edge) => {
        const changed = cur.lane !== "start" && cur.lane !== edge.lane;
        const cost = cur.cost + edge.mins + (changed ? INTERCHANGE_PENALTY : 0);
        const key = edge.to + "|" + edge.lane;
        if (cost < (dist.get(key) ?? Infinity)) {
          dist.set(key, cost);
          prev.set(key, { key: cur.key, station: cur.station, lane: edge.lane, mins: edge.mins });
          queue.push({ key, station: edge.to, lane: edge.lane, cost });
        }
      });
    }

    if (!best) return null;

    // Walk backwards to build the leg list.
    const legs = [];
    let key = best.key;
    while (prev.has(key)) {
      const step = prev.get(key);
      legs.unshift({ from: step.station, to: key.split("|")[0], lane: step.lane, mins: step.mins });
      key = step.key;
    }
    return { legs, cost: best.cost };
  }


  /* ---------------------------------------------------------
     4. Live network status + departure board
     --------------------------------------------------------- */
  const clock = $("#nt-clock");
  const boardBody = $("#nt-board");

  if (clock || boardBody) {
    const ids = Object.keys(STATIONS);
    const statuses = [
      ["Boarding", "pill--bio"], ["Inbound", "pill--cyan"], ["Holding", "pill--gold"],
      ["Departed", "pill--mute"], ["Charging", "pill--gold"],
    ];

    let pods = 2318, wait = 71, load = 64;

    const randomRow = (i) => {
      const laneId = ["L1", "L2", "L3"][Math.floor(Math.random() * 3)];
      const origin = ids[Math.floor(Math.random() * ids.length)];
      let dest = ids[Math.floor(Math.random() * ids.length)];
      while (dest === origin) dest = ids[Math.floor(Math.random() * ids.length)];
      const [label, cls] = statuses[Math.floor(Math.random() * statuses.length)];
      const seats = [2, 2, 4, 6][Math.floor(Math.random() * 4)];

      return `<tr>
        <td>NT-${String(1000 + Math.floor(Math.random() * 8999))}</td>
        <td><span style="color:${LANES[laneId].color}">${LANES[laneId].name.split(" · ")[0]}</span></td>
        <td>${STATIONS[origin].name}</td>
        <td>${STATIONS[dest].name}</td>
        <td>${seats}</td>
        <td><span class="pill ${cls}">${label}</span></td>
      </tr>`;
    };

    const refresh = () => {
      pods = Math.round(drift(pods, 24, 2050, 2400));
      wait = Math.round(drift(wait, 6, 52, 104));
      load = drift(load, 3.5, 42, 88);

      const podsEl = $("#nt-pods");
      if (podsEl) {
        podsEl.textContent = pods.toLocaleString("en-US");
        $("#nt-pods-bar").style.width = (pods / 2400) * 100 + "%";
        $("#nt-wait").textContent = wait + " s";
        $("#nt-load").textContent = load.toFixed(0) + "%";
        $("#nt-load-bar").style.width = load + "%";
      }

      if (boardBody) {
        boardBody.innerHTML = Array.from({ length: 7 }, (_, i) => randomRow(i)).join("");
      }
      if (clock) clock.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
    };

    refresh();
    let timer = setInterval(refresh, 3400);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(refresh, 3400);
    });
  }

  /* ---------------------------------------------------------
     5. Pod anatomy
     --------------------------------------------------------- */
  const POD_PARTS = [
    {
      id: "hatch", name: "Iris hatch", spec: "1.4 s · 1.1 m clear",
      desc: "The single door. Twelve overlapping leaves spiral open in 1.4 seconds, leaving a 1.1-metre opening level with the terrace deck. It is mechanically interlocked: it cannot open while the rotors are above idle, and cannot close while anything breaks the sill beam.",
      chips: ["Step-free sill", "Sill beam interlock", "No manual handle"],
    },
    {
      id: "cabin", name: "Cabin & seating", spec: "2–6 seats · 2.4 m²",
      desc: "Two facing benches, so the pod has no front and never needs to turn around. The rear bench folds out to a wheelchair space with floor anchors, and the cabin light runs amber until every harness reports closed.",
      chips: ["Facing benches", "Wheelchair space", "Harness self-check"],
    },
    {
      id: "canopy", name: "Forward canopy", spec: "Solar-reactive laminate",
      desc: "The same self-tinting laminate used on Bloomgrid's south façades. It darkens in proportion to incident light and harvests the fraction it rejects, trickle-feeding the cabin systems in flight.",
      chips: ["Self-tinting", "Harvests light", "No control wiring"],
    },
    {
      id: "rotors", name: "Ducted rotors", spec: "4 × 380 mm · 41 dB",
      desc: "Four shrouded rotors on short booms. The duct is what makes the pod quiet — at street level a passing pod reads 41 dB, below the moss-damped façades it flies between. Any one rotor can fail without affecting a controlled landing.",
      chips: ["Shrouded", "41 dB at street", "One-rotor-out capable"],
    },
    {
      id: "charge", name: "Inductive charge plate", spec: "Underside · 90 kW",
      desc: "The pod never plugs in. It draws through the floor whenever it is sitting on a terrace, taking most of its energy during the eleven seconds you spend boarding — straight from the tower's façade harvest rather than the regional grid.",
      chips: ["Charges while boarding", "Façade-fed", "No connector"],
    },
    {
      id: "autonomy", name: "Autonomy bay", spec: "3 dissimilar stacks",
      desc: "Three independently written autonomy stacks vote on every control input in real time. If they disagree, the pod immediately descends to the nearest terrace. That has happened 214 times across the fleet and has never caused an injury.",
      chips: ["Triple voting", "Auto-descend on dissent", "No pilot"],
    },
    {
      id: "cargo", name: "Cargo well", spec: "40 kg · floor level",
      desc: "A recessed well at the tail, level with the deck so nothing has to be lifted in. Cargo-class pods run the same airframe with the benches removed and the well extended the full cabin length.",
      chips: ["Up to 40 kg", "No lifting", "Extends on cargo class"],
    },
  ];

  const pp = { name: $("#pp-name"), spec: $("#pp-spec"), desc: $("#pp-desc"), chips: $("#pp-chips") };
  const podList = $("#pod-list");

  const selectPart = (id) => {
    const part = POD_PARTS.find((p) => p.id === id);
    if (!part || !pp.name) return;

    $$(".pod-hot").forEach((h) => h.classList.toggle("is-active", h.dataset.part === id));
    $$("[data-podpart]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.podpart === id)));

    pp.name.textContent = part.name;
    pp.spec.textContent = part.spec;
    pp.desc.textContent = part.desc;
    pp.chips.innerHTML = part.chips.map((c) => `<span class="chip">${c}</span>`).join("");
  };

  if (podList) {
    podList.innerHTML = POD_PARTS.map(
      (p, i) => `<button class="layer" type="button" data-podpart="${p.id}" aria-pressed="false">
          <span class="layer__no">${String(i + 1).padStart(2, "0")}</span>
          <span class="layer__name">${p.name}</span>
          <span class="layer__meta">${p.spec.split(" · ")[0]}</span>
        </button>`
    ).join("");
    podList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-podpart]");
      if (btn) selectPart(btn.dataset.podpart);
    });
  }

  const hotspots = $("#pod-hotspots");
  if (hotspots) {
    hotspots.addEventListener("click", (e) => {
      const hot = e.target.closest(".pod-hot");
      if (hot) selectPart(hot.dataset.part);
    });
    hotspots.addEventListener("keydown", (e) => {
      const hot = e.target.closest(".pod-hot");
      if (hot && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        selectPart(hot.dataset.part);
      }
    });
  }

  /* ---------------------------------------------------------
     6. Journey form — one form, two modes.
        "Leave now"   → solve the corridor and show the legs.
        "Book a time" → same solve, plus a 15-minute slot grid
                        and an issued boarding pass.
     --------------------------------------------------------- */
  const journeyForm = $("#journey-form");

  if (journeyForm) {
    const jpFrom = $("#jp-from");
    const jpTo = $("#jp-to");
    const jpDate = $("#jp-date");
    const slotGrid = $("#slot-grid");
    const whenBlock = $("#when-block");
    const output = $("#jp-output");
    const submitLabel = $("#jp-submit-label");
    const slotErr = $("#jp-slot-err");

    const stationOptions = Object.entries(STATIONS)
      .map(([id, s]) => `<option value="${id}">${s.name}</option>`)
      .join("");
    jpFrom.innerHTML = `<option value="">Select origin…</option>` + stationOptions;
    jpTo.innerHTML = `<option value="">Select destination…</option>` + stationOptions;

    /* ---- day list: fourteen bookable days ---- */
    const DAY_MS = 86400000;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    jpDate.innerHTML = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today.getTime() + i * DAY_MS);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const label =
        i === 0 ? "Today" : i === 1 ? "Tomorrow"
        : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
      return `<option value="${key}">${label}</option>`;
    }).join("");

    let chosenSlot = null;

    /** Stable per-date pseudo-random so availability doesn't reshuffle on redraw. */
    const seededFull = (dateKey, minutes) => {
      let h = 0;
      const s = dateKey + ":" + minutes;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
      const hour = Math.floor(minutes / 60);
      // Busier around the 08:00 and 18:00 peaks.
      const peak = hour >= 7 && hour <= 9 ? 0.34 : hour >= 17 && hour <= 19 ? 0.3 : 0.12;
      return (Math.abs(h) % 100) / 100 < peak;
    };

    const renderSlots = () => {
      const dateKey = jpDate.value;
      const isToday = dateKey === todayKey();
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      chosenSlot = null;
      $("#slot-chosen").textContent = "none yet";

      let html = "";
      for (let m = 5 * 60; m <= 23 * 60 + 45; m += 15) {
        const hh = String(Math.floor(m / 60)).padStart(2, "0");
        const mm = String(m % 60).padStart(2, "0");
        const passed = isToday && m <= nowMinutes + 5;
        const full = !passed && seededFull(dateKey, m);
        const disabled = passed || full;
        const why = passed ? "already passed" : full ? "fully booked" : "available";
        html += `<button class="slot" type="button" data-min="${m}" aria-pressed="false"
                   ${disabled ? "disabled" : ""} aria-label="${hh}:${mm}, ${why}">${hh}:${mm}</button>`;
      }
      slotGrid.innerHTML = html;

      if (!slotGrid.querySelector(".slot:not(:disabled)")) {
        slotGrid.insertAdjacentHTML(
          "afterbegin",
          `<p style="grid-column:1/-1;color:var(--ink-mute);margin:0;padding:.6rem">No slots left today — try tomorrow.</p>`
        );
      }
    };

    slotGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".slot");
      if (!btn || btn.disabled) return;
      chosenSlot = parseInt(btn.dataset.min, 10);
      $$(".slot", slotGrid).forEach((s) => s.setAttribute("aria-pressed", String(s === btn)));
      $("#slot-chosen").textContent = btn.textContent;
      slotErr.textContent = "";
    });

    jpDate.addEventListener("change", renderSlots);

    /* ---- mode switch ---- */
    const currentMode = () =>
      journeyForm.querySelector('input[name="mode"]:checked')?.value || "now";

    const syncMode = () => {
      const booking = currentMode() === "book";
      whenBlock.hidden = !booking;
      submitLabel.textContent = booking ? "Reserve this slot" : "Find a corridor";
      if (booking && !slotGrid.children.length) renderSlots();
    };

    $$('input[name="mode"]', journeyForm).forEach((r) =>
      r.addEventListener("change", syncMode)
    );
    syncMode();

    /* ---- countdown shown on an issued pass ---- */
    let countdownTimer = null;
    const startCountdown = (target, node) => {
      clearInterval(countdownTimer);
      const paint = () => {
        const diff = target - Date.now();
        if (diff <= 0) {
          node.textContent = "Boarding now — your pod is on the terrace";
          clearInterval(countdownTimer);
          return;
        }
        const mins = Math.floor(diff / 60000);
        const d = Math.floor(mins / 1440);
        const h = Math.floor((mins % 1440) / 60);
        const m = mins % 60;
        const s = Math.floor((diff % 60000) / 1000);
        node.textContent =
          "Boards in " +
          (d ? `${d} d ` : "") +
          (d || h ? `${h} h ` : "") +
          (d ? `${m} min` : `${m} min ${String(s).padStart(2, "0")} s`);
      };
      paint();
      countdownTimer = setInterval(paint, 1000);
    };

    /* ---- shared renderer for the leg list ---- */
    const legList = (route, from, to, podClass) =>
      [
        `<li><b>Board at ${STATIONS[from].name}</b><br>${STATIONS[from].tower} · ${podClass} pod</li>`,
        ...route.legs.map(
          (leg) =>
            `<li><b>${STATIONS[leg.from].name} → ${STATIONS[leg.to].name}</b><br>` +
            `<span style="color:${LANES[leg.lane].color}">${LANES[leg.lane].name}</span> · ${leg.mins.toFixed(1)} min</li>`
        ),
        `<li><b>Arrive ${STATIONS[to].name}</b><br>${STATIONS[to].access}</li>`,
      ].join("");

    /* ---- fares ----------------------------------------------
       The fare is derived from the journey itself: a boarding
       charge plus air time and interchanges, multiplied by the
       number of passengers, with a group discount above two.
       Optional extras are added on top.
       --------------------------------------------------------- */
    const CURRENCY = "₡"; // district credit
    const money = (n) => CURRENCY + n.toFixed(2);

    const TARIFF = {
      base: 2.4,          // per passenger, on boarding
      perMinute: 0.85,    // per passenger, per minute of air time
      interchange: 0.6,   // per passenger, per lane change
      // Multiplier by party size — travelling together costs less each.
      group: [1, 1, 0.95, 0.9, 0.87, 0.84],
      extras: {
        priority: { label: "Priority corridor", amount: 4.5 },
        charter:  { label: "Private charter",   amount: 9.0 },
        oversize: { label: "Oversize freight",  amount: 6.0 },
      },
    };

    const fareSummary = $("#fare-summary");

    /** Everything the current form selection implies, or null if incomplete. */
    const readJourney = () => {
      const from = jpFrom.value;
      const to = jpTo.value;
      if (!from || !to || from === to) return null;

      const route = findRoute(from, to);
      if (!route) return null;

      const seats = parseInt($("#jp-seats").value, 10) || 1;
      const cargo = $("#jp-cargo").checked;
      const scenic = $("#jp-scenic").checked;
      const charter = $("#jp-charter").checked;
      const oversize = $("#jp-oversize").checked;

      const podClass =
        cargo || oversize ? "Cargo"
        : charter ? "Private charter"
        : seats > 2 ? "Group · 6 seat"
        : "Standard · 2 seat";
      const factor = cargo || oversize ? 1.25 : seats > 2 ? 1.1 : 1;
      const minutes = route.cost * factor + (scenic ? 1.5 : 0);

      let interchanges = 0;
      route.legs.forEach((leg, i) => {
        if (i > 0 && route.legs[i - 1].lane !== leg.lane) interchanges++;
      });

      return { from, to, route, minutes, interchanges, seats, podClass, booking: currentMode() === "book" };
    };

    /** Price a journey. Returns itemised lines plus the total. */
    const priceJourney = (j) => {
      const distance = TARIFF.perMinute * j.minutes;
      const hops = TARIFF.interchange * j.interchanges;
      const perPassenger = TARIFF.base + distance + hops;
      const subtotal = perPassenger * j.seats;

      const rate = TARIFF.group[Math.min(j.seats, 6) - 1];
      const discount = subtotal * (1 - rate);

      const lines = [
        { label: `Boarding charge · ${j.seats} × ${money(TARIFF.base)}`, amount: TARIFF.base * j.seats },
        {
          label: `Air time · ${j.minutes.toFixed(1)} min × ${money(TARIFF.perMinute)} × ${j.seats}`,
          amount: distance * j.seats,
        },
      ];
      if (j.interchanges) {
        lines.push({
          label: `Interchange · ${j.interchanges} × ${money(TARIFF.interchange)} × ${j.seats}`,
          amount: hops * j.seats,
        });
      }
      if (discount > 0.004) {
        lines.push({
          label: `Group discount · ${j.seats} travelling together`,
          amount: -discount,
        });
      }

      let total = subtotal - discount;
      Object.entries(TARIFF.extras).forEach(([key, extra]) => {
        const input = journeyForm.querySelector(`[data-fare="${key}"]`);
        if (input && input.checked) {
          lines.push({ ...extra });
          total += extra.amount;
        }
      });

      return { lines, total, perPassenger: perPassenger * TARIFF.group[Math.min(j.seats, 6) - 1] };
    };

    const fareLines = (lines) =>
      lines
        .map(
          (l) =>
            `<div class="fare__row${l.amount < 0 ? " is-free" : ""}">
               <span>${l.label}</span><b>${l.amount < 0 ? "−" + money(-l.amount) : money(l.amount)}</b>
             </div>`
        )
        .join("");

    const paintFare = () => {
      const j = readJourney();

      if (!j) {
        const same = jpFrom.value && jpFrom.value === jpTo.value;
        fareSummary.innerHTML = `
          <div class="fare__total"><span>Fare</span><b class="is-free">—</b></div>
          <p class="fare__note">${
            same
              ? "Origin and destination are the same terrace — pick two different stations."
              : "Choose an origin, a destination and your party size to see the fare."
          }</p>`;
        return;
      }

      const fare = priceJourney(j);
      fareSummary.innerHTML =
        fareLines(fare.lines) +
        `<div class="fare__total">
           <span>Total for ${j.seats} ${j.seats === 1 ? "passenger" : "passengers"}</span>
           <b>${money(fare.total)}</b>
         </div>
         <p class="fare__note">
           ${money(fare.perPassenger)} each · ${STATIONS[j.from].name} → ${STATIONS[j.to].name} ·
           ${j.minutes.toFixed(1)} min. Fares are capped by the district and subsidised from
           Bloomgrid's grid surplus.
         </p>`;
    };

    // Anything that can change the price re-prices the journey.
    [jpFrom, jpTo, $("#jp-seats"), $("#jp-cargo"), $("#jp-scenic")]
      .concat($$("[data-fare]", journeyForm))
      .forEach((el) => el && el.addEventListener("change", paintFare));
    paintFare();
    /* ---- card helpers ---- */
    const luhn = (digits) => {
      let sum = 0;
      let alt = false;
      for (let i = digits.length - 1; i >= 0; i--) {
        let n = parseInt(digits[i], 10);
        if (alt) {
          n *= 2;
          if (n > 9) n -= 9;
        }
        sum += n;
        alt = !alt;
      }
      return digits.length >= 13 && sum % 10 === 0;
    };

    const brandOf = (digits) => {
      if (/^4/.test(digits)) return "Visa";
      if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
      if (/^3[47]/.test(digits)) return "Amex";
      if (/^6(011|5)/.test(digits)) return "Discover";
      return "";
    };

    const groupCard = (digits, brand) => {
      if (brand === "Amex") {
        return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
          .filter(Boolean)
          .join(" ");
      }
      return (digits.match(/.{1,4}/g) || []).join(" ");
    };

    /** Mark a field valid/invalid using the same classes the site's forms use. */
    const setFieldError = (input, message) => {
      const field = input.closest(".field");
      if (!field) return !message;
      field.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
      const err = field.querySelector(".field__error");
      if (err) err.textContent = message || "";
      return !message;
    };

    /* ---- payment step ---- */
    const renderPayment = (ctx, fare) => {
      output.innerHTML = `
        <div class="panel">
          <div class="panel__head">
            <h3 class="panel__title">Payment</h3>
            <span class="pill pill--gold">${money(fare.total)} due</span>
          </div>

          <div class="fare">
            ${fareLines(fare.lines)}
            <div class="fare__total">
              <span>Total for ${ctx.seats} ${ctx.seats === 1 ? "passenger" : "passengers"}</span>
              <b>${money(fare.total)}</b>
            </div>
          </div>

          <p class="pay-secure">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <rect x="3" y="7" width="10" height="7" rx="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>
            </svg>
            Card details are tokenised on the terrace post — District 07 never stores a number.
          </p>

          <form id="pay-form" novalidate>
            <div class="field">
              <label for="pay-name">Name on card <span class="req" aria-hidden="true">*</span></label>
              <input class="input" id="pay-name" type="text" autocomplete="cc-name" placeholder="A OKONJO">
              <p class="field__error" role="alert"></p>
            </div>

            <div class="field card-field">
              <label for="pay-number">Card number <span class="req" aria-hidden="true">*</span></label>
              <input class="input" id="pay-number" type="text" inputmode="numeric" autocomplete="cc-number"
                     placeholder="4242 4242 4242 4242" maxlength="23" aria-describedby="pay-brand">
              <span class="card-brand" id="pay-brand">Card</span>
              <p class="field__error" role="alert"></p>
            </div>

            <div class="pay-grid">
              <div class="field">
                <label for="pay-exp">Expiry <span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="pay-exp" type="text" inputmode="numeric" autocomplete="cc-exp"
                       placeholder="MM/YY" maxlength="5">
                <p class="field__error" role="alert"></p>
              </div>
              <div class="field">
                <label for="pay-cvc">Security code <span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="pay-cvc" type="text" inputmode="numeric" autocomplete="cc-csc"
                       placeholder="123" maxlength="4">
                <p class="field__error" role="alert"></p>
              </div>
            </div>

            <button class="btn btn--gold btn--block" type="submit" id="pay-submit">
              Pay ${money(fare.total)} <span class="btn__arrow" aria-hidden="true">→</span>
            </button>
            <p class="form-status" role="status" aria-live="polite"></p>
            <button class="btn btn--ghost btn--sm btn--block" type="button" id="pay-cancel"
                    style="margin-top:.7rem">Cancel</button>
          </form>
        </div>`;

      const numberEl = $("#pay-number");
      const brandEl = $("#pay-brand");
      const expEl = $("#pay-exp");
      const cvcEl = $("#pay-cvc");
      const nameEl = $("#pay-name");
      const payStatus = $(".form-status", $("#pay-form"));

      // Live formatting: group digits and show the detected brand.
      numberEl.addEventListener("input", () => {
        const digits = numberEl.value.replace(/\D/g, "").slice(0, 16);
        const brand = brandOf(digits);
        numberEl.value = groupCard(digits, brand);
        brandEl.textContent = brand || "Card";
        brandEl.classList.toggle("is-known", Boolean(brand));
        cvcEl.maxLength = brand === "Amex" ? 4 : 3;
      });

      expEl.addEventListener("input", () => {
        let v = expEl.value.replace(/\D/g, "").slice(0, 4);
        if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
        expEl.value = v;
      });

      cvcEl.addEventListener("input", () => {
        cvcEl.value = cvcEl.value.replace(/\D/g, "").slice(0, cvcEl.maxLength);
      });

      $("#pay-cancel").addEventListener("click", () => {
        output.innerHTML = `
          <div class="panel">
            <div class="panel__head">
              <h3 class="panel__title">Payment cancelled</h3>
              <span class="panel__meta">Nothing was charged</span>
            </div>
            <p style="color:var(--ink-soft);margin:0">
              Your slot was not held and no fare was taken. Adjust the journey and submit again
              whenever you're ready.
            </p>
          </div>`;
        window.continuumToast("Payment cancelled — nothing was charged.", "");
      });

      $("#pay-form").addEventListener("submit", (e) => {
        e.preventDefault();

        const digits = numberEl.value.replace(/\D/g, "");
        const brand = brandOf(digits);
        const expected = brand === "Amex" ? 15 : 16;

        let ok = true;
        ok = setFieldError(nameEl, nameEl.value.trim().length < 2 ? "Enter the name printed on the card." : "") && ok;
        ok =
          setFieldError(
            numberEl,
            digits.length !== expected
              ? `A ${brand || "card"} number is ${expected} digits.`
              : !luhn(digits)
              ? "That card number isn't valid — check for a typo."
              : ""
          ) && ok;

        const [mm, yy] = expEl.value.split("/");
        const month = parseInt(mm, 10);
        const year = parseInt(yy, 10) + 2000;
        const now = new Date();
        const expired =
          !month || month < 1 || month > 12 || !yy || yy.length !== 2
            ? "Enter the expiry as MM/YY."
            : year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)
            ? "That card has expired."
            : "";
        ok = setFieldError(expEl, expired) && ok;

        const cvcLen = brand === "Amex" ? 4 : 3;
        ok =
          setFieldError(
            cvcEl,
            cvcEl.value.length !== cvcLen ? `The code is ${cvcLen} digits for this card.` : ""
          ) && ok;

        if (!ok) {
          payStatus.className = "form-status is-visible is-error";
          payStatus.textContent = "Check the highlighted card details.";
          return;
        }

        const btn = $("#pay-submit");
        btn.disabled = true;
        btn.innerHTML = "<span>Authorising…</span>";
        payStatus.className = "form-status is-visible";
        payStatus.textContent = "Contacting the district clearing house…";

        setTimeout(() => {
          const authSeed = Math.abs(
            [...(digits.slice(-4) + ctx.from + ctx.to)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 11)
          );
          issue(ctx, {
            amount: fare.total,
            last4: digits.slice(-4),
            brand: brand || "Card",
            auth: "AUTH-" + authSeed.toString(36).toUpperCase().slice(0, 6),
          });
          window.continuumToast(`Payment of ${money(fare.total)} authorised.`, "gold");
        }, 1200);
      });

      output.scrollIntoView({ block: "center", behavior: "smooth" });
    };

    /* ---- issue the corridor result or the boarding pass ---- */
    const issue = (ctx, receipt) => {
      const { from, to, route, minutes, interchanges, seats, podClass, booking } = ctx;
      const status = $(".form-status", journeyForm);

      const receiptRow = receipt
        ? `<div class="receipt">
             <span>Paid <b>${money(receipt.amount)}</b> · ${receipt.brand} ····${receipt.last4}</span>
             <span>${receipt.auth}</span>
           </div>`
        : "";

      if (!booking) {
        const wait = Math.round(45 + Math.random() * 60);
        output.innerHTML = `
          <div class="panel">
            <div class="panel__head">
              <h3 class="panel__title">Your corridor</h3>
              <span class="pill pill--cyan">Leaving now</span>
            </div>
            <div class="route-summary">
              <div><b>${minutes.toFixed(1)} min</b><span>Air time</span></div>
              <div><b>${interchanges}</b><span>Interchanges</span></div>
              <div><b>${wait} s</b><span>Pod arrives</span></div>
              <div><b>${receipt ? money(receipt.amount) : "—"}</b><span>Fare paid</span></div>
            </div>
            <ol class="route-steps">${legList(route, from, to, podClass)}</ol>
          </div>
          ${receipt ? `<div class="panel" style="margin-top:1.2rem;padding:0;overflow:hidden">${receiptRow}</div>` : ""}`;

        status.className = "form-status is-visible";
        status.textContent = `Corridor found — a pod reaches ${STATIONS[from].name} in about ${wait} seconds.`;
        window.continuumToast(
          `Corridor reserved · ${STATIONS[from].name} → ${STATIONS[to].name} · ${minutes.toFixed(1)} min`,
          "cyan"
        );
      } else {
        const depart = ctx.depart;
        const arrive = new Date(depart.getTime() + minutes * 60000);
        const hhmm = (d) =>
          String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");

        // Derived from the booking, so the same trip always returns the same pass.
        const seed = Math.abs(
          [...(from + to + jpDate.value + chosenSlot)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)
        );
        const ref = "NT-" + String((seed % 9000) + 1000) + "-" + "ABCDEFGHJKMNPQRSTUVWXYZ"[seed % 23];
        const podId = "NT-" + (1000 + (seed % 8999));
        const bay = String((seed % 8) + 1).padStart(2, "0");

        output.innerHTML = `
          <div class="ticket">
            <div class="ticket__head">
              <span class="ticket__ref">${ref}</span>
              <span class="pill pill--bio">Confirmed</span>
            </div>
            <div class="ticket__grid">
              <div><span class="k">From</span><span class="v">${STATIONS[from].name}</span></div>
              <div><span class="k">To</span><span class="v">${STATIONS[to].name}</span></div>
              <div><span class="k">Departs</span><span class="v is-cyan">${hhmm(depart)}</span></div>
              <div><span class="k">Arrives</span><span class="v is-cyan">${hhmm(arrive)}</span></div>
              <div><span class="k">Day</span><span class="v">${depart.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span></div>
              <div><span class="k">Air time</span><span class="v">${minutes.toFixed(1)} min</span></div>
              <div><span class="k">Pod</span><span class="v is-gold">${podId}</span></div>
              <div><span class="k">Terrace bay</span><span class="v is-gold">Bay ${bay}</span></div>
              <div><span class="k">Class</span><span class="v" style="font-size:.98rem">${podClass}</span></div>
              <div><span class="k">Seats held</span><span class="v">${seats}</span></div>
              <div><span class="k">Interchanges</span><span class="v">${interchanges}</span></div>
              <div><span class="k">Fare paid</span><span class="v is-gold">${receipt ? money(receipt.amount) : "—"}</span></div>
            </div>
            ${receiptRow}
            <div class="ticket__foot">
              <span class="ticket__count" id="ticket-countdown">—</span>
              <span class="panel__meta">${STATIONS[from].tower} · ${STATIONS[from].access}</span>
            </div>
          </div>
          <div class="panel" style="margin-top:1.2rem">
            <div class="panel__head"><h3 class="panel__title">Your corridor</h3></div>
            <ol class="route-steps">${legList(route, from, to, podClass)}</ol>
          </div>`;

        startCountdown(depart.getTime(), $("#ticket-countdown"));

        status.className = "form-status is-visible";
        status.textContent = `Slot held. Pod ${podId} will meet you at Bay ${bay}, ${STATIONS[from].name}.`;
        window.continuumToast(
          `Reserved ${ref} · ${hhmm(depart)} from ${STATIONS[from].name}`,
          "cyan",
          5000
        );
      }

      // Light the chosen corridor on the map above.
      const usedLanes = new Set(route.legs.map((l) => l.lane));
      $$(".map-route").forEach((r) => r.classList.toggle("is-lit", usedLanes.has(r.dataset.lane)));
      $$(".map-node").forEach((n) =>
        n.classList.toggle("is-active", n.dataset.station === from || n.dataset.station === to)
      );
    };

    /* ---- submit ---- */
    journeyForm.addEventListener("submit", () => {
      const from = jpFrom.value;
      const to = jpTo.value;
      const status = $(".form-status", journeyForm);
      const booking = currentMode() === "book";
      slotErr.textContent = "";

      if (!from || !to) return; // main.js already flagged the empty fields

      if (from === to) {
        status.className = "form-status is-visible is-error";
        status.textContent = "Origin and destination are the same terrace — pick two different stations.";
        return;
      }
      if (booking && chosenSlot === null) {
        slotErr.textContent = "Choose a departure time to continue.";
        status.className = "form-status is-visible is-error";
        status.textContent = "No departure time selected.";
        slotGrid.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }

      const route = findRoute(from, to);
      if (!route) {
        status.className = "form-status is-visible is-error";
        status.textContent = "No corridor available between those terraces on the demonstrated lanes.";
        return;
      }

      const ctx = readJourney();
      if (!ctx) return;
      ctx.booking = booking;
      if (booking) {
        const [y, mo, da] = jpDate.value.split("-").map(Number);
        ctx.depart = new Date(y, mo - 1, da, Math.floor(chosenSlot / 60), chosenSlot % 60, 0, 0);
      }

      const fare = priceJourney(ctx);
      status.className = "form-status is-visible";
      status.textContent =
        `${money(fare.total)} for ${ctx.seats} ${ctx.seats === 1 ? "passenger" : "passengers"} ` +
        `to ${STATIONS[to].name} — complete payment to confirm.`;
      renderPayment(ctx, fare);
    });
  }

  /* ---------------------------------------------------------
     7. Deep link — #map?station=SJ style entry, or default hub
     --------------------------------------------------------- */
  const params = new URLSearchParams(window.location.search);
  const initial = params.get("station");
  if (initial && STATIONS[initial]) selectStation(initial, { announce: false });
})();
