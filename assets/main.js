/* ============================================================
   CONTINUUM — shared behaviour layer
   Loaded on every page. Each module bails out cleanly if its
   markup isn't present, so the same file serves all pages.
   ============================================================ */
(function () {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Toast notifications — exposed globally for page scripts
     --------------------------------------------------------- */
  const toastStack = (() => {
    let stack = $(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    return stack;
  })();

  window.continuumToast = function (message, variant = "", ttl = 4200) {
    const el = document.createElement("div");
    el.className = "toast" + (variant ? " toast--" + variant : "");
    el.innerHTML = `<span aria-hidden="true">◈</span><span>${message}</span>`;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-out");
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }, ttl);
  };

  /* ---------------------------------------------------------
     Navigation — sticky state, mobile drawer, scroll spy
     --------------------------------------------------------- */
  const nav = $(".nav");
  const navLinks = $(".nav__links");
  const navToggle = $(".nav__toggle");

  if (navToggle && navLinks) {
    const setOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navLinks.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    navToggle.addEventListener("click", () =>
      setOpen(navToggle.getAttribute("aria-expanded") !== "true")
    );

    // Close after choosing a destination, or on Escape / resize to desktop.
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        navToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) setOpen(false);
    });
  }

  const progress = $(".progress");
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("is-stuck", y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Scroll spy — highlight the section currently in view (home page only) */
  const spyLinks = $$('.nav__link[href^="#"]').filter((a) => a.getAttribute("href").length > 1);
  if (spyLinks.length) {
    const sections = spyLinks
      .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
      .filter(Boolean);

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          spyLinks.forEach((a) =>
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------- */
  const revealables = $$(".reveal");
  if (revealables.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealables.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            obs.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );
      revealables.forEach((el) => io.observe(el));
    }
  }

  /* ---------------------------------------------------------
     Count-up numbers — [data-count-to], optional data-suffix/prefix
     --------------------------------------------------------- */
  const counters = $$("[data-count-to]");
  if (counters.length) {
    const format = (n, decimals) =>
      decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-US");

    const run = (el) => {
      const target = parseFloat(el.dataset.countTo);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      if (reduceMotion) {
        el.textContent = prefix + format(target, decimals) + suffix;
        return;
      }
      const duration = 1500;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + format(target * eased, decimals) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const cio = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------------------------------------------------------
     Buttons — pointer-tracking glow
     --------------------------------------------------------- */
  document.addEventListener("pointermove", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    btn.style.setProperty("--mx", `${e.clientX - r.left}px`);
    btn.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  /* ---------------------------------------------------------
     Accordion
     --------------------------------------------------------- */
  $$(".acc__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc__item");
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      item.classList.toggle("is-open", !open);
    });
  });

  /* ---------------------------------------------------------
     Tabs — roving focus, arrow-key navigation
     --------------------------------------------------------- */
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);

    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const map = { ArrowRight: 1, ArrowLeft: -1, Home: "first", End: "last" };
        if (!(e.key in map)) return;
        e.preventDefault();
        let next;
        if (map[e.key] === "first") next = tabs[0];
        else if (map[e.key] === "last") next = tabs[tabs.length - 1];
        else next = tabs[(i + map[e.key] + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });

  /* ---------------------------------------------------------
     Horizontal rails — arrow controls + edge state
     --------------------------------------------------------- */
  $$("[data-rail-next], [data-rail-prev]").forEach((btn) => {
    const id = btn.dataset.railNext || btn.dataset.railPrev;
    const rail = document.getElementById(id);
    if (!rail) return;
    const dir = btn.dataset.railNext ? 1 : -1;

    btn.addEventListener("click", () => {
      const card = rail.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 20 : rail.clientWidth * 0.8;
      rail.scrollBy({ left: step * dir, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  $$(".rail").forEach((rail) => {
    const prev = $(`[data-rail-prev="${rail.id}"]`);
    const next = $(`[data-rail-next="${rail.id}"]`);
    if (!prev && !next) return;

    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = rail.scrollLeft >= max;
    };
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  });

  /* ---------------------------------------------------------
     Range sliders — paint the filled track
     --------------------------------------------------------- */
  const paintSlider = (el) => {
    const min = parseFloat(el.min || 0);
    const max = parseFloat(el.max || 100);
    el.style.setProperty("--pct", `${((el.value - min) / (max - min)) * 100}%`);
  };
  $$("input.slider").forEach((el) => {
    paintSlider(el);
    el.addEventListener("input", () => paintSlider(el));
  });

  /* ---------------------------------------------------------
     Forms — declarative validation
       data-validate            on <form>
       data-rule="email|phone"  optional extra rule on a field
       required                 native attribute honoured
     Each control lives in .field with a .field__error sibling.
     --------------------------------------------------------- */
  const RULES = {
    email: {
      test: (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v),
      msg: "Enter a valid address, e.g. you@continuum.city",
    },
    phone: {
      test: (v) => /^[+()\-\s\d]{7,20}$/.test(v),
      msg: "Enter a valid contact number.",
    },
  };

  const validateField = (input) => {
    const field = input.closest(".field");
    if (!field) return true;
    const errorEl = $(".field__error", field);
    const value = (input.value || "").trim();
    let message = "";

    if (input.required && !value) {
      message = input.dataset.requiredMsg || "This field is required.";
    } else if (input.required && input.type === "checkbox" && !input.checked) {
      message = input.dataset.requiredMsg || "Please confirm to continue.";
    } else if (value && input.dataset.rule && RULES[input.dataset.rule]) {
      const rule = RULES[input.dataset.rule];
      if (!rule.test(value)) message = rule.msg;
    } else if (value && input.minLength > 0 && value.length < input.minLength) {
      message = `Please use at least ${input.minLength} characters.`;
    }

    field.classList.toggle("is-invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorEl) errorEl.textContent = message;
    return !message;
  };

  $$("form[data-validate]").forEach((form) => {
    const controls = $$("input, select, textarea", form).filter(
      (el) => el.type !== "hidden" && el.type !== "submit"
    );
    const status = $(".form-status", form);
    const submitBtn = $('[type="submit"]', form);

    controls.forEach((input) => {
      // Validate on blur, then live-correct once the field has been touched.
      input.addEventListener("blur", () => validateField(input));
      input.addEventListener("input", () => {
        if (input.closest(".field")?.classList.contains("is-invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = controls.map(validateField);
      const firstBad = controls[results.indexOf(false)];

      if (firstBad) {
        if (status) {
          status.className = "form-status is-visible is-error";
          status.textContent = "Some details need a second look — see the highlighted fields.";
        }
        firstBad.focus();
        firstBad.closest(".field")?.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }

      // Forms marked data-local are handled entirely by a page script
      // (e.g. the route planner) — validate only, no simulated transmission.
      if (form.hasAttribute("data-local")) {
        if (status) status.className = "form-status";
        return;
      }

      // No backend in this build — simulate the round-trip so the UI is complete.
      const originalLabel = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "<span>Transmitting…</span>";
      }
      if (status) {
        status.className = "form-status is-visible";
        status.textContent = "Opening a channel to the Continuum relay…";
      }

      setTimeout(() => {
        const name = (form.elements.name?.value || "").trim().split(" ")[0];
        const successMsg =
          form.dataset.success ||
          `Transmission received${name ? ", " + name : ""}. A Continuum liaison will reach you within two working cycles.`;
        if (status) {
          status.className = "form-status is-visible";
          status.textContent = successMsg;
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalLabel;
        }
        window.continuumToast(form.dataset.toast || "Message queued to the relay.", "cyan");
        form.reset();
        $$("input.slider", form).forEach(paintSlider);
        controls.forEach((c) => {
          c.closest(".field")?.classList.remove("is-invalid");
          c.removeAttribute("aria-invalid");
        });
      }, 1100);
    });
  });

  /* ---------------------------------------------------------
     Year stamp
     --------------------------------------------------------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------------------------------------------------------
     Scene animation budget
     The illustrated SVG scenes are SMIL-animated and keep
     repainting even when scrolled far off screen. With several
     on one page that is enough to stall a long smooth-scroll,
     so anything out of view gets its clock paused.
     --------------------------------------------------------- */
  const sceneObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const svg = entry.target;
              if (typeof svg.pauseAnimations !== "function") return;
              if (entry.isIntersecting) svg.unpauseAnimations();
              else svg.pauseAnimations();
            });
          },
          { rootMargin: "220px 0px" }
        )
      : null;

  /* ---------------------------------------------------------
     Shared helpers for page scripts
     --------------------------------------------------------- */
  window.Continuum = {
    $, $$, reduceMotion,

    /**
     * Register every animated SVG under `root` with the scene observer.
     * Page scripts call this after injecting artwork.
     */
    observeScenes(root = document) {
      $$("svg", root).forEach((svg) => {
        if (svg.dataset.sceneWatched) return;
        if (!svg.querySelector("animate, animateMotion, animateTransform")) return;
        svg.dataset.sceneWatched = "1";

        if (reduceMotion) {
          // Freeze decorative motion outright when the user asks for less.
          if (typeof svg.pauseAnimations === "function") svg.pauseAnimations();
          return;
        }
        if (sceneObserver) sceneObserver.observe(svg);
      });
    },

    /** Random walk that stays inside [min,max] — used by the live panels. */
    drift(value, step, min, max) {
      const next = value + (Math.random() - 0.5) * step * 2;
      return Math.min(max, Math.max(min, next));
    },
    /** Build an SVG polyline path string from a series of numbers. */
    sparkPath(values, width, height, pad = 2) {
      if (!values.length) return "";
      const min = Math.min(...values);
      const max = Math.max(...values);
      const span = max - min || 1;
      const stepX = width / (values.length - 1 || 1);
      return values
        .map((v, i) => {
          const x = i * stepX;
          const y = pad + (height - pad * 2) * (1 - (v - min) / span);
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
    },
  };
})();
