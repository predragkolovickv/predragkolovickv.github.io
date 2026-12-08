(() => {
  const D = window.CV_DATA;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const UI = {
    en: {
      cv: "Download CV", contactBtn: "Get in touch",
      contactText: "Open to new opportunities in test automation, QA leadership and front-end development. Feel free to reach out.",
      titles: ["QA Automation Lead", "Front-end Developer (Angular)", "Test Automation Architect", "Mentor & Team Player"],
      langLevels: { Native: 100, "Advanced (C1)": 88 }
    },
    sr: {
      cv: "Preuzmi CV", contactBtn: "Kontaktiraj me",
      contactText: "Otvoren za nove prilike u automatizaciji testiranja, vođenju QA timova i front-end razvoju. Slobodno me kontaktirajte.",
      titles: ["QA Automation Lead", "Front-end developer (Angular)", "Arhitekta test automatizacije", "Mentor i timski igrač"],
      langLevels: { maternji: 100, "napredni nivo (C1)": 88 }
    }
  };

  let lang = localStorage.getItem("lang") ||
    ((navigator.language || "en").toLowerCase().startsWith("sr") ? "sr" : "en");

  /* ---------- theme ---------- */
  const savedTheme = localStorage.getItem("theme") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = savedTheme;
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    localStorage.setItem("theme", t);
  });

  /* ---------- typing effect ---------- */
  let typeTimer;
  function typeLoop(words) {
    clearTimeout(typeTimer);
    const out = $("#typed");
    let w = 0, i = 0, del = false;
    const step = () => {
      const word = words[w];
      out.textContent = word.slice(0, i);
      if (!del && i < word.length) { i++; typeTimer = setTimeout(step, 70); }
      else if (!del) { del = true; typeTimer = setTimeout(step, 1600); }
      else if (i > 0) { i--; typeTimer = setTimeout(step, 35); }
      else { del = false; w = (w + 1) % words.length; typeTimer = setTimeout(step, 300); }
    };
    step();
  }

  /* ---------- counters ---------- */
  function animateCount(node) {
    const raw = node.dataset.value;
    const num = parseInt(raw, 10);
    const suffix = raw.replace(/^\d+/, "");
    if (isNaN(num)) { node.textContent = raw; return; }
    const start = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min((t - start) / dur, 1);
      node.textContent = Math.round(num * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- render ---------- */
  function render() {
    const d = D[lang], c = D.contact, ui = UI[lang], L = d.labels;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    document.querySelectorAll("[data-i18n]").forEach((n) => (n.textContent = L[n.dataset.i18n]));

    $("#heroName").textContent = c.name;
    $("#heroSummary").textContent = d.summary;
    $("#cvBtnText").textContent = ui.cv;
    $("#cvBtn").href = `cv/Predrag_Kolovic_CV_${lang.toUpperCase()}.pdf`;
    $("#contactBtn").textContent = ui.contactBtn;
    typeLoop(ui.titles);

    const stats = $("#stats"); stats.replaceChildren();
    d.highlights.forEach((h) => {
      const s = el("div", "stat");
      const b = el("b", null, "0"); b.dataset.value = h.value;
      s.append(b, el("span", null, h.label));
      stats.append(s);
      animateCount(b);
    });

    const chips = $("#strengths"); chips.replaceChildren();
    d.strengths.forEach((s) => chips.append(el("span", "chip", s)));

    const tl = $("#timeline"); tl.replaceChildren();
    d.experience.forEach((j) => {
      const job = el("div", "job reveal");
      const card = el("div", "job-card");
      const head = el("div", "job-head");
      const left = el("div");
      left.append(el("h3", null, j.role), el("div", "company", j.company));
      head.append(left, el("span", "period", j.period));
      const ul = el("ul");
      j.bullets.forEach((b) => ul.append(el("li", null, b)));
      card.append(head, ul);
      job.append(card);
      tl.append(job);
    });

    const sg = $("#skillGrid"); sg.replaceChildren();
    d.skillGroups.forEach((g) => {
      const card = el("div", "skill-card reveal");
      const tags = el("div", "tags");
      g.items.forEach((i) => tags.append(el("span", "tag", i)));
      card.append(el("h3", null, g.name), tags);
      sg.append(card);
    });

    const edu = $("#edu"); edu.replaceChildren();
    d.education.forEach((x) => {
      const it = el("div", "edu-item");
      it.append(el("b", null, x.degree), el("span", null, x.school + (x.period ? ` · ${x.period}` : "")));
      edu.append(it);
    });

    const langs = $("#langs"); langs.replaceChildren();
    d.languages.forEach((x) => {
      const it = el("div", "lang-item");
      const bar = el("div", "lang-bar"); const fill = el("i"); bar.append(fill);
      it.append(el("b", null, x.name), el("span", null, x.level), bar);
      langs.append(it);
      requestAnimationFrame(() => setTimeout(() => (fill.style.width = (ui.langLevels[x.level] || 80) + "%"), 200));
    });

    $("#contactText").textContent = ui.contactText;
    $("#mailLink").href = `mailto:${c.email}`; $("#mailText").textContent = c.email;
    $("#phoneLink").href = `tel:${c.phone.replace(/\s/g, "")}`; $("#phoneText").textContent = c.phone;
    $("#linkedinLink").href = c.linkedin; $("#navLinkedin").href = c.linkedin;
    $("#year").textContent = `© ${new Date().getFullYear()}`;
    document.title = `${c.name} – ${d.title}`;

    observeReveals();
  }

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  function observeReveals() {
    document.querySelectorAll(".reveal:not(.visible)").forEach((n) => io.observe(n));
  }

  /* ---------- events ---------- */
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => { lang = b.dataset.lang; localStorage.setItem("lang", lang); render(); })
  );
  $("#burger").addEventListener("click", () => $("#menu").classList.toggle("open"));
  document.querySelectorAll("#menu a").forEach((a) => a.addEventListener("click", () => $("#menu").classList.remove("open")));
  $("#toTop").addEventListener("click", () => scrollTo({ top: 0 }));

  const sections = [...document.querySelectorAll("section[id]")];
  addEventListener("scroll", () => {
    $("#nav").classList.toggle("scrolled", scrollY > 10);
    $("#toTop").classList.toggle("show", scrollY > 600);
    let current = "";
    sections.forEach((s) => { if (scrollY >= s.offsetTop - 120) current = s.id; });
    document.querySelectorAll("#menu a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }, { passive: true });

  render();
})();
