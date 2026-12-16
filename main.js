/* ═══════════════════════════════════════════════════════════════════════
   Céline Audio — site behaviour: mobile menu and scroll reveal.
   Shared by every page; each part does nothing where its markup is absent.

   Every hidden state is enabled by a class this file sets, so a blocked or
   broken script leaves the page readable.
   ═══════════════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const $ = (selector) => Array.from(document.querySelectorAll(selector));


  /* ══ mobile menu ═════════════════════════════════════════════════════ */

  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("nav-mobile");

  if (menuBtn && mobileNav) {
    const setOpen = (open) => {
      mobileNav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", () => setOpen(!mobileNav.classList.contains("open")));
    mobileNav.addEventListener("click", (event) => { if (event.target.closest("a")) setOpen(false); });
  }


  /* ══ scroll reveal ═══════════════════════════════════════════════════ */

  const revealTargets = $([
    ".section .kicker", ".section-title", ".section-head > p",
    ".parts", ".chips", ".specs", ".news li", ".figure",
    ".split > div", ".dl", ".notice",
  ].join(", "));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealTargets.length && !reducedMotion && "IntersectionObserver" in window) {
    // The hidden state only exists in CSS once this class is set.
    document.documentElement.classList.add("js-anim");

    const reveal = (element) => element.classList.add("in");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = (index % 4) * 60 + "ms";
      observer.observe(element);
    });

    // Failsafe: anything still hidden after five seconds is shown anyway.
    setTimeout(() => revealTargets.forEach(reveal), 5000);
  }


  /* ══ copy command buttons ════════════════════════════════════════════ */

  $(".notice pre").forEach((pre) => {
    const code = pre.querySelector("code");
    if (!code) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy command");

    let timer = null;
    btn.addEventListener("click", async () => {
      const text = code.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("is-copied");
      }, 1600);
    });

    pre.appendChild(btn);
  });


  /* ══ GALLERY interactive blend pad ═══════════════════════════════════ */

  const padFigure = document.querySelector(".figure.pad");
  if (padFigure) {
    const svg = padFigure.querySelector("svg");
    const dot = svg && svg.querySelector(".dot");
    const pulls = [
      svg && svg.querySelector(".pull.cab-1"),
      svg && svg.querySelector(".pull.cab-2"),
      svg && svg.querySelector(".pull.cab-3"),
      svg && svg.querySelector(".pull.cab-4"),
    ];
    const shares = [
      document.querySelector(".shares .cab-1"),
      document.querySelector(".shares .cab-2"),
      document.querySelector(".shares .cab-3"),
      document.querySelector(".shares .cab-4"),
    ];

    if (svg && dot && pulls.every(Boolean) && shares.every(Boolean)) {
      padFigure.classList.add("is-interactive");
      const corners = [
        [30, 30],
        [330, 30],
        [30, 330],
        [330, 330],
      ];

      const updatePad = (clientX, clientY) => {
        const rect = svg.getBoundingClientRect();
        const x = Math.max(20, Math.min(340, ((clientX - rect.left) / rect.width) * 360));
        const y = Math.max(20, Math.min(340, ((clientY - rect.top) / rect.height) * 360));

        dot.setAttribute("cx", x.toFixed(1));
        dot.setAttribute("cy", y.toFixed(1));

        // Bilinear corner weights with 5% floor per cabinet, normalized to 100%.
        const u = Math.max(0, Math.min(1, x / 360));
        const v = Math.max(0, Math.min(1, y / 360));
        const raw = [
          (1 - u) * (1 - v),
          u * (1 - v),
          (1 - u) * v,
          u * v,
        ];
        const floored = raw.map((w) => 0.05 + 0.8 * w);
        const sum = floored.reduce((a, b) => a + b, 0);
        const pct = floored.map((w) => Math.round((w / sum) * 100));
        const diff = 100 - pct.reduce((a, b) => a + b, 0);
        pct[0] += diff;

        pulls.forEach((line, i) => {
          const [cx, cy] = corners[i];
          line.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)} L${cx} ${cy}`);
          line.setAttribute("stroke-width", (1 + (pct[i] / 100) * 10).toFixed(1));
        });

        shares.forEach((item, i) => {
          item.textContent = `Cab ${i + 1} · ${pct[i]} %`;
        });
      };

      let dragging = false;
      svg.addEventListener("pointerdown", (e) => {
        dragging = true;
        svg.setPointerCapture(e.pointerId);
        updatePad(e.clientX, e.clientY);
      });
      svg.addEventListener("pointermove", (e) => {
        if (dragging) updatePad(e.clientX, e.clientY);
      });
      const stop = () => { dragging = false; };
      svg.addEventListener("pointerup", stop);
      svg.addEventListener("pointercancel", stop);
    }
  }
})();
