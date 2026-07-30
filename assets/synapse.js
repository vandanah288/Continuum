/* ============================================================
   CONTINUUM — SynapseLink page
   Live telemetry · mood tuning · skill installs · consent gates
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, drift, sparkPath, reduceMotion } = window.Continuum;

  /* ---------------------------------------------------------
     Shared capability state — the consent switches gate
     everything else on the page.
     --------------------------------------------------------- */
  const caps = { mood: true, skill: true, memory: true, health: true };

  /* ---------------------------------------------------------
     1. Neural telemetry
     --------------------------------------------------------- */
  const clock = $("#sl-clock");
  if (clock) {
    const state = { load: 42, band: 88, heart: 91, sleep: 0.8 };
    const seriesA = Array.from({ length: 60 }, (_, i) => 50 + Math.sin(i / 3) * 18 + Math.random() * 6);
    const seriesB = Array.from({ length: 60 }, (_, i) => 40 + Math.cos(i / 5) * 14 + Math.random() * 5);

    const tick = () => {
      const prevLoad = state.load;
      state.load = drift(state.load, 3.4, 18, 82);
      state.band = drift(state.band, 2.2, 74, 99);
      state.heart = caps.health ? drift(state.heart, 1.6, 80, 98) : state.heart;
      state.sleep = drift(state.sleep, 0.12, 0, 3.4);

      $("#m-load").textContent = state.load.toFixed(0) + "%";
      $("#b-load").style.width = state.load + "%";
      $("#m-band").textContent = state.band.toFixed(0) + " Gb/s";
      $("#b-band").style.width = state.band + "%";
      $("#m-sleep").textContent = state.sleep.toFixed(1) + " h";
      $("#b-sleep").style.width = (state.sleep / 4) * 100 + "%";

      const heartEl = $("#m-heart");
      if (caps.health) {
        heartEl.textContent = state.heart.toFixed(0) + "%";
        $("#b-heart").style.width = state.heart + "%";
        heartEl.style.opacity = "1";
      } else {
        heartEl.textContent = "—";
        $("#b-heart").style.width = "0%";
        heartEl.style.opacity = ".45";
      }

      const delta = state.load - prevLoad;
      const dLoad = $("#d-load");
      dLoad.textContent = (delta >= 0 ? "+" : "−") + Math.abs(delta).toFixed(1);
      dLoad.classList.toggle("is-down", delta < 0);

      seriesA.push(drift(seriesA[seriesA.length - 1], 8, 14, 92));
      seriesA.shift();
      seriesB.push(drift(seriesB[seriesB.length - 1], 6, 10, 76));
      seriesB.shift();
      $("#sl-line").setAttribute("d", sparkPath(seriesA, 600, 46));
      $("#sl-line-2").setAttribute("d", sparkPath(seriesB, 600, 46));

      clock.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
    };

    tick();
    let timer = setInterval(tick, 1900);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(tick, 1900);
    });
  }

  /* ---------------------------------------------------------
     2. Lace status (page hero)
     --------------------------------------------------------- */
  const integrity = $("#sl-integrity");
  if (integrity) {
    const refreshStatus = () => {
      const value = 99.1 + Math.random() * 0.7;
      integrity.textContent = value.toFixed(1) + "%";
      $("#sl-integrity-bar").style.width = value + "%";
      $("#sl-caps").textContent = Object.values(caps).filter(Boolean).length + " / 4";
    };
    const hoursAgo = 6 + Math.floor(Math.random() * 3);
    $("#sl-snapshot").textContent = hoursAgo + " h ago";
    refreshStatus();
    setInterval(refreshStatus, 4000);
  }

  /* ---------------------------------------------------------
     3. Mood tuning
     --------------------------------------------------------- */
  // NB: must wrap in an arrow — `.map($)` would pass the array index as $'s
  // second argument (the root node), which throws and kills the whole script.
  const moodInputs = ["#mood-calm", "#mood-focus", "#mood-warm"].map((sel) => $(sel));
  const moodOut = { "#mood-calm": $("#v-calm"), "#mood-focus": $("#v-focus"), "#mood-warm": $("#v-warm") };

  const describeMood = (calm, focus, warm) => {
    const energy = Math.abs(calm) + Math.abs(focus) + Math.abs(warm);
    if (energy < 12) return "Balanced";
    if (focus > 18 && calm > 8) return "Sharpened";
    if (calm < -14) return "Settled";
    if (calm > 14) return "Alert";
    if (warm > 16) return "Open";
    if (warm < -16) return "Guarded";
    return "Tuned";
  };

  if (moodInputs[0]) {
    const sync = () => {
      const [calm, focus, warm] = moodInputs.map((i) => parseInt(i.value, 10));
      moodOut["#mood-calm"].textContent = (calm > 0 ? "+" : "") + calm;
      moodOut["#mood-focus"].textContent = (focus > 0 ? "+" : "") + focus;
      moodOut["#mood-warm"].textContent = (warm > 0 ? "+" : "") + warm;
      $("#mood-state").textContent = describeMood(calm, focus, warm);
    };

    moodInputs.forEach((input) => input.addEventListener("input", sync));

    $("#mood-apply").addEventListener("click", () => {
      if (!caps.mood) {
        window.continuumToast("Mood tuning is revoked — re-enable it in consent controls.", "gold");
        return;
      }
      const [calm, focus, warm] = moodInputs.map((i) => parseInt(i.value, 10));
      const label = describeMood(calm, focus, warm);
      window.continuumToast(
        `Tuning applied · ${label}. Decays to baseline over 4 h.`,
        "gold"
      );
    });

    $("#mood-reset").addEventListener("click", () => {
      moodInputs.forEach((i) => {
        i.value = 0;
        i.dispatchEvent(new Event("input", { bubbles: true }));
      });
      window.continuumToast("Returned to personal baseline.", "");
    });

    sync();
  }

  /* ---------------------------------------------------------
     4. Skill installs — staged progress with a cancel path
     --------------------------------------------------------- */
  const startBtn = $("#skill-start");
  if (startBtn) {
    const cancelBtn = $("#skill-cancel");
    const bar = $("#skill-bar");
    const pct = $("#skill-pct");
    const stage = $("#skill-stage");
    const pick = $("#skill-pick");
    const installed = $("#skill-installed");
    const slots = $("#skill-slots");

    const STAGES = [
      [0, "Mapping cortical baseline"],
      [18, "Negotiating write consent"],
      [30, "Streaming pattern"],
      [66, "Interleaving with existing motor maps"],
      [88, "Consolidating"],
      [100, "Complete"],
    ];

    let free = 3;
    let running = null;

    const setProgress = (p) => {
      bar.style.width = p + "%";
      pct.textContent = Math.round(p) + "%";
      const current = [...STAGES].reverse().find(([at]) => p >= at);
      stage.textContent = current ? current[1] : "Idle";
    };

    const stop = () => {
      clearInterval(running);
      running = null;
      startBtn.disabled = false;
      cancelBtn.disabled = true;
      pick.disabled = false;
    };

    startBtn.addEventListener("click", () => {
      if (!caps.skill) {
        window.continuumToast("Skill downloads are revoked — re-enable them in consent controls.", "gold");
        return;
      }
      if (running) return;
      if (free <= 0) {
        window.continuumToast("No free slots. Retire a pattern before installing another.", "gold");
        return;
      }

      const [key, hours] = pick.value.split("|");
      const label = pick.options[pick.selectedIndex].text.split(" · ")[0];

      startBtn.disabled = true;
      cancelBtn.disabled = false;
      pick.disabled = true;

      let p = 0;
      // Compress the stated install time into a ~7 s demonstration.
      const step = reduceMotion ? 12 : 1.4;
      running = setInterval(() => {
        p = Math.min(100, p + step + Math.random() * 0.8);
        setProgress(p);

        if (p >= 100) {
          stop();
          free--;
          slots.textContent = free + (free === 1 ? " slot free" : " slots free");
          installed.insertAdjacentHTML(
            "beforeend",
            `<span class="chip" style="color:var(--gold);border-color:rgba(255,201,107,.4)">${label} — new</span>`
          );
          window.continuumToast(
            `${label} installed. Consolidation completes during tonight's sleep cycle (${hours} h stated).`,
            "gold",
            5200
          );
        }
      }, 90);
    });

    cancelBtn.addEventListener("click", () => {
      if (!running) return;
      stop();
      setProgress(0);
      stage.textContent = "Cancelled — no partial pattern retained";
      window.continuumToast("Install cancelled. Nothing was written.", "");
    });

    setProgress(0);
  }

  /* ---------------------------------------------------------
     5. Memory snapshot
     --------------------------------------------------------- */
  const memRun = $("#mem-run");
  if (memRun) {
    const bar = $("#mem-bar");
    const pct = $("#mem-pct");
    const stage = $("#mem-stage");
    const stateChip = $("#mem-state");

    $("#mem-size").textContent = (1.7 + Math.random() * 0.6).toFixed(2) + " PB";
    $("#mem-since").textContent = "4 yr";

    const STAGES = [
      [0, "Quiescing cortical read"],
      [22, "Hashing episodic index"],
      [48, "Encrypting on-lace"],
      [76, "Transmitting ciphertext"],
      [96, "Verifying"],
      [100, "Snapshot complete"],
    ];

    memRun.addEventListener("click", () => {
      if (!caps.memory) {
        window.continuumToast("Memory backup is revoked — re-enable it in consent controls.", "gold");
        return;
      }
      if (memRun.disabled) return;

      memRun.disabled = true;
      stateChip.textContent = "Running";
      stateChip.className = "pill pill--gold";

      let p = 0;
      const step = reduceMotion ? 16 : 2.2;
      const timer = setInterval(() => {
        p = Math.min(100, p + step + Math.random());
        bar.style.width = p + "%";
        pct.textContent = Math.round(p) + "%";
        const cur = [...STAGES].reverse().find(([at]) => p >= at);
        if (cur) stage.textContent = cur[1];

        if (p >= 100) {
          clearInterval(timer);
          memRun.disabled = false;
          stateChip.textContent = "Current";
          stateChip.className = "pill pill--bio";
          $("#sl-snapshot").textContent = "just now";
          window.continuumToast("Snapshot sealed. Key never left your lace.", "");
        }
      }, 100);
    });
  }

  /* ---------------------------------------------------------
     5b. The implant stack — expandable services whose status
         mirrors the consent controls further down the page.
     --------------------------------------------------------- */
  const stack = $("#implant-stack");

  if (stack) {
    /* ---- expand / collapse ---- */
    $$(".implant__head", stack).forEach((head) => {
      head.addEventListener("click", () => {
        const item = head.closest(".implant");
        const open = head.getAttribute("aria-expanded") === "true";

        // Accordion behaviour: one open at a time keeps the column readable.
        if (!open) {
          $$(".implant", stack).forEach((other) => {
            other.classList.remove("is-open");
            $(".implant__head", other).setAttribute("aria-expanded", "false");
          });
        }
        head.setAttribute("aria-expanded", String(!open));
        item.classList.toggle("is-open", !open);
      });
    });

    /* ---- BD sensory channels ---- */
    const bdBars = $$("#bd-channels [data-chan]");
    const bdVals = $$("#bd-channels b");
    const bdLevels = [78, 64, 52, 41, 69];

    /* ---- vitals ---- */
    const vitals = {
      hr: $('[data-vital="hr"]'),
      bp: $('[data-vital="bp"]'),
      spo2: $('[data-vital="spo2"]'),
      tox: $('[data-vital="tox"]'),
      bleed: $('[data-vital="bleed"]'),
    };
    const vitalState = { hr: 62, sys: 118, dia: 76, spo2: 98.4, tox: 0.4 };

    const tickStack = () => {
      // BD capture levels — only while the service is permitted.
      bdLevels.forEach((v, i) => {
        bdLevels[i] = caps.memory ? drift(v, 9, 18, 98) : 0;
        if (bdBars[i]) bdBars[i].style.width = bdLevels[i] + "%";
        if (bdVals[i]) bdVals[i].textContent = caps.memory ? Math.round(bdLevels[i]) + "%" : "off";
      });

      if (!vitals.hr) return;
      if (!caps.health) {
        Object.values(vitals).forEach((el) => {
          el.textContent = "offline";
          el.classList.remove("is-warn");
        });
        return;
      }

      vitalState.hr = drift(vitalState.hr, 3, 52, 88);
      vitalState.sys = drift(vitalState.sys, 2.5, 104, 132);
      vitalState.dia = drift(vitalState.dia, 2, 66, 86);
      vitalState.spo2 = drift(vitalState.spo2, 0.3, 96.4, 99.6);
      vitalState.tox = drift(vitalState.tox, 0.12, 0, 1.6);

      vitals.hr.textContent = Math.round(vitalState.hr) + " bpm";
      vitals.bp.textContent = `${Math.round(vitalState.sys)}/${Math.round(vitalState.dia)}`;
      vitals.spo2.textContent = vitalState.spo2.toFixed(1) + "%";
      vitals.tox.textContent = vitalState.tox.toFixed(2) + " ppm";
      vitals.tox.classList.toggle("is-warn", vitalState.tox > 1.1);
      vitals.bleed.textContent = "none detected";
    };

    tickStack();
    let stackTimer = setInterval(tickStack, 1800);
    document.addEventListener("visibilitychange", () => {
      clearInterval(stackTimer);
      if (!document.hidden) stackTimer = setInterval(tickStack, 1800);
    });

    /* ---- quick-dose presets write the tuner sliders ---- */
    const DOSES = {
      focus: { calm: 12, focus: 26, warm: -6, label: "Hyper-focus", note: "Focus held high, warmth damped." },
      calm:  { calm: -18, focus: 4, warm: 14, label: "Serotonin", note: "Arousal down, warmth up." },
      surge: { calm: 24, focus: 18, warm: 0, label: "Adrenaline", note: "Full arousal surge — decays fastest." },
      mute:  { calm: -8, focus: 20, warm: -14, label: "Analgesic", note: "Pain response muted, focus carried." },
    };

    $$("#dose-row .dose").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!caps.mood) {
          window.continuumToast("Mood tuning is revoked — re-enable it in consent controls.", "gold");
          return;
        }
        const preset = DOSES[btn.dataset.dose];
        if (!preset) return;

        const set = (sel, value) => {
          const input = $(sel);
          if (!input) return;
          input.value = value;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        };
        set("#mood-calm", preset.calm);
        set("#mood-focus", preset.focus);
        set("#mood-warm", preset.warm);

        window.continuumToast(`${preset.label} loaded — ${preset.note} Apply it in the tuner.`, "gold", 4600);
        $("#mood-panel")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    });
  }

  /** Reflect a capability's consent state on its card in the stack. */
  const syncImplant = (cap, on) => {
    const item = $(`[data-implant="${cap}"]`);
    if (!item) return;
    item.classList.toggle("is-off", !on);
    const state = $("[data-state]", item);
    if (state) {
      state.textContent = on ? "Active" : "Revoked";
      state.className = "pill implant__state " + (on ? "pill--bio" : "pill--mute");
    }
    $$(".dose", item).forEach((b) => (b.disabled = !on));
  };

  /* ---------------------------------------------------------
     6. Consent gates — actually lock the panels out
     --------------------------------------------------------- */
  const consentStatus = $("#consent-status");
  if (consentStatus) {
    const PANELS = {
      mood: { panel: $("#mood-panel"), controls: ["#mood-calm", "#mood-focus", "#mood-warm", "#mood-apply", "#mood-reset"] },
      skill: { panel: $("#skill-panel"), controls: ["#skill-pick", "#skill-start"] },
      memory: { panel: $("#memory-panel"), controls: ["#mem-run"] },
      health: { panel: null, controls: [] },
    };

    const LABELS = { mood: "Mood tuning", skill: "Skill downloads", memory: "Memory backup", health: "Health monitoring" };

    const applyCap = (cap, on) => {
      caps[cap] = on;
      syncImplant(cap, on);
      const entry = PANELS[cap];
      if (entry) {
        entry.controls.forEach((sel) => {
          const el = $(sel);
          if (el) el.disabled = !on;
        });
        if (entry.panel) entry.panel.style.opacity = on ? "1" : "0.55";
      }

      const active = Object.values(caps).filter(Boolean).length;
      const capsEl = $("#sl-caps");
      if (capsEl) capsEl.textContent = active + " / 4";

      const off = Object.keys(caps).filter((k) => !caps[k]).map((k) => LABELS[k]);
      consentStatus.className = "form-status is-visible" + (off.length ? " is-error" : "");
      consentStatus.textContent = off.length
        ? `Revoked: ${off.join(", ")}. The console has locked ${off.length === 1 ? "it" : "them"} out immediately.`
        : "All four capabilities are active.";
    };

    $$("[data-cap]").forEach((input) => {
      input.addEventListener("change", () => {
        applyCap(input.dataset.cap, input.checked);
        window.continuumToast(
          `${LABELS[input.dataset.cap]} ${input.checked ? "re-enabled" : "revoked"}.`,
          input.checked ? "" : "gold"
        );
      });
    });
  }
})();
