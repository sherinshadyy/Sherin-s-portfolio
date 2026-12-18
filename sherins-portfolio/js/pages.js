/* ==========================================================================
   PAGES — builds every page of the diary as HTML from content.js
   ========================================================================== */
(function () {
  const P = window.PORTFOLIO;

  /* ---------- tiny helpers ---------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // deterministic pseudo-random so the ransom letters look the same every visit
  function rng(seed) {
    let s = 0;
    for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  /* Magazine-cutout / ransom-note lettering */
  function ransom(text, { seed = text, size = "", cls = "" } = {}) {
    const r = rng(seed);
    const words = String(text).split(" ");
    const html = words
      .map((w) => {
        const letters = [...w]
          .map((ch) => {
            const v = Math.floor(r() * 9);
            const rot = (r() * 14 - 7).toFixed(1);
            const y = (r() * 6 - 3).toFixed(1);
            const sc = (0.88 + r() * 0.3).toFixed(2);
            const a = (r() * 8).toFixed(0), b = (r() * 8).toFixed(0), c = (r() * 8).toFixed(0), d = (r() * 8).toFixed(0);
            return `<span class="rl r${v}" style="--rot:${rot}deg;--y:${y}%;--sc:${sc};--a:${a}%;--b:${b}%;--c:${c}%;--d:${d}%">${esc(ch)}</span>`;
          })
          .join("");
        return `<span class="rw">${letters}</span>`;
      })
      .join(" ");
    return `<span class="ransom ${size} ${cls}" role="text" aria-label="${esc(text)}">${html}</span>`;
  }

  /* SVG doodles */
  const D = {
    heart: `<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33C8 24 2 17 3 10 4 4 11 1 16 5c2 1.5 3 3 4 5 1-2 2-3.5 4-5 5-4 12-1 13 5 1 7-5 14-17 23z" /></svg>`,
    star: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z"/></svg>`,
    sparkle: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20C12 18 18 12 20 0z"/></svg>`,
    cap: `<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M32 4L2 16l30 12 30-12z"/><path d="M14 22v12c0 5 8 9 18 9s18-4 18-9V22L32 30z"/><path d="M58 17v16" stroke-width="3" stroke="currentColor" fill="none"/><circle cx="58" cy="35" r="3"/></svg>`,
    arrow: `<svg viewBox="0 0 120 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M4 30C30 6 70 4 108 18"/><path d="M96 8l13 10-15 6"/></svg>`,
    circle: `<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M30 12C80 0 170 4 190 30c14 24-40 44-100 44S2 60 8 36C12 20 50 10 100 8"/></svg>`,
    underline: `<svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 9c40-6 80-6 120-2 25 2 50 3 74-3"/><path d="M20 13c50-4 110-4 160 0"/></svg>`,
    clip: `<svg viewBox="0 0 30 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M10 20v42a8 8 0 0016 0V12a10 10 0 00-20 0v52a14 14 0 0028 0V24"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0110 0v3h1a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2zm2 0h6V7a3 3 0 00-6 0z"/></svg>`,
    check: `<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M6 22l9 10L35 6"/></svg>`,
    flower: `<svg viewBox="0 0 40 40" aria-hidden="true"><g><circle cx="20" cy="9" r="7"/><circle cx="31" cy="17" r="7"/><circle cx="27" cy="30" r="7"/><circle cx="13" cy="30" r="7"/><circle cx="9" cy="17" r="7"/></g><circle cx="20" cy="20" r="5" fill="#ffe14d"/></svg>`,
  };
  const doodle = (name, cls = "", style = "") => `<span class="doodle d-${name} ${cls}" style="${style}">${D[name]}</span>`;

  /* Image with a labelled fallback placeholder (also used if the file is missing) */
  function photo(src, alt, label, path, cls = "") {
    const ph = `<div class="ph ${cls}" role="img" aria-label="${esc(label)}"><strong>${esc(label)}</strong><small>Upload: ${esc(path)}</small></div>`;
    if (!src) return ph;
    return `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" data-ph-label="${esc(label)}" data-ph-path="${esc(path)}">`;
  }

  const tape = (cls = "") => `<span class="tape ${cls}" aria-hidden="true"></span>`;

  /* ---------- page wrapper ---------- */
  function page(inner, { bg = "lined", cls = "", label = "" } = {}) {
    return { html: `<div class="page bg-${bg} ${cls}"><div class="page-inner">${inner}</div></div>`, label };
  }

  /* ---------- chapters (start page indexes are set below) ---------- */
  const chapters = [
    { n: 1, title: "The Girl Behind the Screen" },
    { n: 2, title: "Once Upon a Degree" },
    { n: 3, title: "The Plot So Far" },
    { n: 4, title: "Things I've Made" },
    { n: 5, title: "My Little Toolbox" },
    { n: 6, title: "My Passions" },
    { n: 7, title: "Let's Keep in Touch" },
  ];

  const chapterHead = (n, title, seed) =>
    `<header class="ch-head"><span class="ch-num">Chapter ${n}</span>${ransom(title, { seed: seed || title, size: "r-lg" })}</header>`;

  /* ======================================================================
     BUILD
     ====================================================================== */
  function buildPages() {
    const pages = [];
    const add = (p) => (pages.push(p), pages.length - 1);
    const C = P.contact;

    /* ---- p0: inside cover ---- */
    add(page(`
      <div class="inside-cover">
        <div class="belongs">
          <p class="hand big">This book belongs to:</p>
          <p class="sign">${esc(P.owner.name)}</p>
          <span class="sig-line"></span>
        </div>
        <div class="note sticky pink tilt-l">
          ${tape("t-top")}
          <p class="hand">If found, please return to its owner…</p>
          <p class="hand red">…or just hire her ♡</p>
        </div>
        <div class="howto">
          <p class="typed">HOW TO READ THIS BOOK</p>
          <ul class="hand">
            <li>Use the arrows below the book</li>
            <li>Click the folded page corners</li>
            <li>Swipe on your phone</li>
            <li>Or jump around with the <b>Index</b></li>
          </ul>
        </div>
        ${doodle("heart", "red", "right:12%;bottom:10%;width:2.4em;transform:rotate(-12deg)")}
        ${doodle("sparkle", "pink", "left:8%;top:6%;width:1.6em")}
        ${doodle("star", "ink", "right:10%;top:30%;width:1.3em;transform:rotate(14deg)")}
      </div>`, { bg: "pinkpaper", label: "Inside cover" }));

    /* ---- p1: index (filled after chapter pages are known) ---- */
    const indexAt = add(null);

    /* ---- Chapter 1 ---- */
    chapters[0].start = add(page(`
      ${chapterHead(1, "The Girl Behind the Screen", "girl")}
      <div class="diary-entry">
        <p class="date hand red">Dear diary,</p>
        <h2 class="hello">Hi, I'm <span class="hl">${esc(P.owner.name)}</span></h2>
        <p class="role-tag">${ransom(P.owner.title, { seed: "webdev", size: "r-sm" })}</p>
        <p>Welcome to my little book! I'm a web developer, a brand-new Computer Science graduate, and the girl behind <b>${esc(P.business.name)}</b> — where I design and build websites and Shopify stores for brands.</p>
        <p>Flip through and you'll find where I studied, the websites I've made, and the things I love building with.</p>
        <p class="hand red sm-note">Go ahead, peek. I left it open on purpose ♡</p>
      </div>
      ${doodle("heart", "pink", "right:7%;top:20%;width:1.8em;transform:rotate(16deg)")}
    `, { bg: "lined", label: "Chapter 1" }));

    add(page(`
      <figure class="polaroid big tilt-r grad-pola">
        ${tape("t-top")}${tape("t-corner")}
        <div class="pola-img">${photo(P.images.graduation, "Sherin at her Nile University graduation, kissing her diploma", "PHOTO PLACEHOLDER 1 — Graduation photo", "images/about/graduation.jpg")}</div>
        <figcaption class="hand">The beginning of a new chapter.</figcaption>
      </figure>
      <p class="scribble red" style="left:6%;bottom:9%">class of 2026!!</p>
      ${doodle("arrow", "red", "left:34%;bottom:12%;width:5em;transform:rotate(-30deg) scaleX(-1)")}
      ${doodle("star", "yellow", "right:8%;bottom:8%;width:2em;transform:rotate(-10deg)")}
      ${doodle("sparkle", "pink", "left:8%;top:6%;width:1.5em")}
    `, { bg: "grid", label: "Chapter 1" }));

    /* ---- Chapter 2 ---- */
    chapters[1].start = add(page(`
      ${chapterHead(2, "Once Upon a Degree", "degree")}
      <div class="edu-card">
        ${doodle("cap", "ink cap-doodle", "")}
        <p class="typed">SCHOOL</p>
        <h3 class="edu-school">${esc(P.education.school)}</h3>
        <p class="typed">DEGREE</p>
        <p class="edu-degree">${esc(P.education.degree)}</p>
        <p class="typed">YEARS</p>
        <p class="edu-years">${ransom(P.education.years, { seed: "years", size: "r-md" })}</p>
      </div>
      <div class="note sticky yellow tilt-r edu-note">
        ${tape("t-top")}
        <p class="hand">Four years, one degree, and officially a <b>Computer Science graduate</b>.</p>
      </div>
    `, { bg: "lined", label: "Chapter 2" }));


    /* ---- Chapter 3 ---- */
    chapters[2].start = add(page(`
      ${chapterHead(3, "The Plot So Far", "plot")}
      <p><b>${esc(P.business.name)}</b> is my own freelance web development business. It's where I work with clients to bring their brands online — and every website in the next chapter was made through it.</p>
      <p class="typed small-head">WHAT I DO THERE</p>
      <ul class="check-list">
        <li>Website design &amp; development</li>
        <li>Shopify store creation</li>
        <li>Website customization</li>
        <li>Client projects, start to finish</li>
        <li>Digital experiences for different brands</li>
      </ul>
      <p class="hand red sm-note">my business, my baby ♡</p>
    `, { bg: "lined", label: "Chapter 3" }));

    add(page(`
      <figure class="polaroid wide tilt-l elevate-pola">
        ${tape("t-top")}
        <div class="pola-img">${photo(P.images.elevateBusiness, "The Elevate logo in gold script", "PHOTO PLACEHOLDER 2 — Elevate.egp business photo", "images/about/elevate-business.jpg")}</div>
        <figcaption class="hand">where it all happens</figcaption>
      </figure>
      <div class="biz-card tilt-r">
        <span class="staple s1"></span><span class="staple s2"></span>
        <p class="biz-name">${esc(P.business.name)}</p>
        <p class="biz-sub">Websites &amp; Shopify stores</p>
        <p class="biz-line">${esc(C.instagramHandle)}</p>
        <a class="btn btn-pink" href="${esc(P.business.url)}" target="_blank" rel="noopener">See Elevate's packages ↗</a>
        <p class="biz-url">${esc(P.business.urlLabel)}</p>
      </div>
      ${doodle("arrow", "red", "left:10%;bottom:20%;width:4.5em;transform:rotate(18deg)")}
      <p class="scribble red" style="left:6%;bottom:9%">packages in here!</p>
    `, { bg: "dots", label: "Chapter 3" }));

    /* ---- Chapter 4: projects (one page, cards open the websites) ---- */
    chapters[3].start = add(null); // filled below once the page exists

    /* ---- Chapter 5: skills ---- */
    chapters[4].start = add(page(`
      ${chapterHead(5, "My Little Toolbox", "toolbox")}
      <section class="skill-block">
        <h3 class="skill-h"><span class="label-tape">Web Development</span></h3>
        <ul class="label-maker">${P.skills.web.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </section>
      <section class="skill-block lined-note tilt-l">
        ${tape("t-top")}
        <h3 class="skill-h hand red">Design &amp; User Experience</h3>
        <ul class="hand-list">${P.skills.design.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </section>
    `, { bg: "grid", label: "Chapter 5" }));

    add(page(`
      <section class="skill-block">
        <h3 class="skill-h">${ransom("Shopify", { seed: "shop", size: "r-md" })} <span class="hand red">my specialty ♡</span></h3>
        <ul class="sticker-cloud">${P.skills.specialty.map((s, k) => `<li class="sc${k % 5}">${esc(s)}</li>`).join("")}</ul>
      </section>
      <p class="hand red spec-note">websites &amp; Shopify stores, start to finish ♡</p>
    `, { bg: "lined", label: "Chapter 5" }));

    /* ---- Chapter 6 + 7 ---- */
    chapters[5].start = add(page(`
      ${chapterHead(6, "My Passions", "passion")}
      <div class="quiz" data-quiz>
        <p class="quiz-tag">${ransom("POP QUIZ", { seed: "quiz", size: "r-sm" })}</p>
        <p class="quiz-q">What's my passion?</p>
        <ol class="quiz-opts">
          <li><button type="button" class="quiz-opt" data-opt="A"><span class="opt-l">A.</span> Web Development<span class="opt-mark">${D.check}</span></button></li>
          <li><button type="button" class="quiz-opt" data-opt="B"><span class="opt-l">B.</span> Web Development<span class="opt-mark">${D.check}</span></button></li>
          <li><button type="button" class="quiz-opt" data-opt="C"><span class="opt-l">C.</span> Obviously, Web Development.<span class="opt-mark">${D.check}</span></button></li>
        </ol>
        <div class="quiz-result" aria-live="polite" hidden>
          <p class="quiz-stamp">ALL OF THE ABOVE</p>
          <p class="hand red quiz-note">You picked <b data-picked>A</b>… and you're right. Trick question — every answer is web development.</p>
          <button type="button" class="btn btn-ghost quiz-reset">Take it again ↺</button>
        </div>
        <p class="hand quiz-hint">(choose wisely)</p>
      </div>
    `, { bg: "pinkpaper", label: "Chapter 6" }));

    chapters[6].start = add(page(`
      ${chapterHead(7, "Let's Keep in Touch", "touch")}
      <p class="goodbye hand">Well, that's the end of my little book. But maybe this is where our story starts.</p>
      <p class="hand red sign-off">xoxo, Sherin</p>
      <ul class="contact-list">
        <li><a href="mailto:${esc(C.email)}" class="c-link c-mail"><span class="c-k">Email</span><span class="c-v">${esc(C.email)}</span></a></li>
        <li><a href="${esc(C.instagramUrl)}" target="_blank" rel="noopener" class="c-link c-ig"><span class="c-k">Instagram</span><span class="c-v">${esc(C.instagramHandle)}</span></a></li>
        <li><a href="${esc(C.tiktokUrl)}" target="_blank" rel="noopener" class="c-link c-tt"><span class="c-k">TikTok</span><span class="c-v">${esc(C.tiktokHandle)}</span></a></li>
      </ul>
      <p class="pkg-line">Looking for a website? See <a href="${esc(P.business.url)}" target="_blank" rel="noopener">Elevate's packages ↗</a></p>
      ${doodle("heart", "red", "right:8%;top:16%;width:2.2em;transform:rotate(14deg)")}
    `, { bg: "lined", cls: "last-page", label: "Chapter 7" }));

    /* ---- fill index pages ---- */
    pages[indexAt] = page(`
      <header class="ch-head">${ransom("Index", { seed: "index", size: "r-xl" })}</header>
      <ol class="toc">
        ${chapters.map((c) => `<li><button type="button" class="toc-link" data-goto="${c.start}"><span class="toc-n">${c.n}</span><span class="toc-t">${esc(c.title)}</span><span class="toc-dots"></span><span class="toc-p">p.${c.start + 1}</span></button></li>`).join("")}
      </ol>
      <p class="hand red toc-note">skip to chapter 4 for the good stuff ;)</p>
      ${doodle("arrow", "red", "right:6%;bottom:4%;width:4em;transform:rotate(30deg)")}
    `, { bg: "lined", label: "Index" });

    pages[chapters[3].start] = page(`
      ${chapterHead(4, "Things I've Made", "made")}
      <p class="lead-in">Seven websites, all designed and built through <b>${esc(P.business.name)}</b>. Tap a brand to visit its website.</p>
      <div class="proj-grid">
        ${P.projects.map((pr, i) => miniCard(pr, i)).join("")}
        <div class="mini-note hand">7 sites, 1 girl ♡</div>
      </div>
      <p class="unpub-note"><span class="stamp-sm">UNPUBLISHED</span> <span>FEHE &amp; Flash are unpublished Shopify stores made for my portfolio — type <b>${esc(P.storePassword)}</b> as the store password.</span></p>
    `, { bg: "dots", cls: "projects-page", label: "Chapter 4" });

    return { pages, chapters };
  }

  /* ---------- project cards (each a different look) — tap opens the website ---------- */
  function miniCard(pr, i) {
    const styles = ["mc-polaroid", "mc-ticket", "mc-torn", "mc-sticker", "mc-tape", "mc-secret", "mc-secret2"];
    const st = styles[i % styles.length];
    const thumb = `<span class="mc-thumb">${photo(pr.image, pr.imageAlt, pr.placeholder, pr.image || `images/projects/${pr.id}.jpg`)}</span>`;
    const name = `<span class="mc-name">${esc(pr.name)}</span>`;
    const tag = pr.unpublished ? `<span class="mc-unpub">unpublished · pw: ${esc(P.storePassword)}</span>` : "";
    if (pr.url) {
      return `<a class="mini-card ${st}" href="${esc(pr.url)}" target="_blank" rel="noopener" aria-label="Open the ${esc(pr.name)} website (opens in a new tab)">
        ${thumb}${name}${tag}<span class="mc-cta">Open link ↗</span></a>`;
    }
    return `<div class="mini-card ${st} no-link">${thumb}${name}${tag}<span class="mc-cta soon-cta">Link coming soon</span></div>`;
  }

  /* ---------- covers ---------- */
  function coverHTML() {
    return `<div class="cover">
      <div class="cover-glitter" aria-hidden="true"></div>
      <div class="cover-title">
        ${ransom("Sherin's", { seed: "sherins", size: "r-cover" })}
        ${ransom("Portfolio", { seed: "portfolio9", size: "r-cover" })}
      </div>
      <p class="cover-note n1 hand">PRIVATE!! keep out*</p>
      <p class="cover-note n2 hand">*unless you're hiring ♡</p>
      <p class="cover-note n3 hand">web dev diary</p>
      <span class="cover-sticker cs1">${D.heart}</span>
      <span class="cover-sticker cs2">${D.star}</span>
      <span class="cover-sticker cs3">${D.sparkle}</span>
      <span class="cover-sticker cs4">${D.flower}</span>
      <span class="cover-label">S.S.</span>
      <button type="button" class="cover-open" data-open-book>Click to open ♡</button>
    </div>`;
  }

  function backCoverHTML() {
    return `<div class="cover back-cover">
      <div class="cover-glitter" aria-hidden="true"></div>
      <p class="hand back-xo">xoxo</p>
      ${ransom("The End", { seed: "theend", size: "r-lg" })}
      <button type="button" class="btn btn-ghost-light" data-restart>Read it again ↺</button>
      <span class="cover-sticker cs1">${D.heart}</span>
      <span class="cover-sticker cs3">${D.sparkle}</span>
    </div>`;
  }

  window.BookPages = { buildPages, coverHTML, backCoverHTML, ransom };
})();
