(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Footer year stays current without manual editing.
  const year = $("#current-year");
  if (year) year.textContent = new Date().getFullYear();


  // Typewriter: types from the left, erases from the right, then repeats.
  const typeEl = $("#typewriter");
  if (typeEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const full = typeEl.dataset.text || typeEl.textContent;
    let i = 0, deleting = false;
    typeEl.textContent = "";
    const tick = () => {
      i += deleting ? -1 : 1;
      typeEl.textContent = full.slice(0, i);
      let delay = deleting ? 28 : 70;
      if (!deleting && i === full.length) { deleting = true; delay = 1800; }
      else if (deleting && i === 0) { deleting = false; delay = 450; }
      window.setTimeout(tick, delay);
    };
    window.setTimeout(tick, 400);
  }

  // Back to top returns to the Home section.
  const backTop = $("#back-to-top");
  if (backTop) backTop.addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (history.replaceState) history.replaceState(null, "", "#home");
  });


  // Header shadow + scroll progress bar.
  const header = $(".site-header");
  const progress = $("#scroll-progress");
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Staggered reveal for cards inside grids.
  ["#skills-grid", ".services-grid", ".highlights-grid", ".projects-grid", ".principles-row", ".timeline"].forEach(sel => {
    const grid = $(sel);
    if (!grid) return;
    $$(".reveal", grid).forEach((item, i) => { item.style.transitionDelay = `${i * 90}ms`; });
  });


  // Project descriptions: show/hide behind a button.
  $$(".desc-toggle").forEach(btn => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const label = $(".desc-label", btn);
    if (!panel) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Hide description" : "Show description";
    });
  });


  // Skills: stagger chip entrance + keep tooltips inside the viewport.
  $$(".skill-chips").forEach(group => $$("span", group).forEach((chip, i) => chip.style.setProperty("--i", i)));
  $$(".skill-chips .has-proof").forEach(chip => {
    const place = () => chip.classList.toggle("tip-right", chip.getBoundingClientRect().left > window.innerWidth / 2);
    chip.addEventListener("mouseenter", place);
    chip.addEventListener("focus", place);
  });

  // Small-screen navigation.
  const menuToggle = $("#menu-toggle");
  const nav = $("#primary-nav");
  const closeNav = () => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    });
    $$("a", nav).forEach(link => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeNav(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 820) closeNav(); });
  }

  // Reveal sections as they enter the viewport, with reduced-motion support.
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Highlight the current navigation section.
  const navLinks = $$(".primary-nav a[href^='#']");
  const sections = navLinks.map(link => $(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: "-28% 0px -62% 0px" });
    sections.forEach(section => activeObserver.observe(section));
  }
})();
