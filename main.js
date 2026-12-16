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
})();
