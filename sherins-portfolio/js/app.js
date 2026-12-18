/* ==========================================================================
   APP — wires the book, controls, index menu and quiz together
   ========================================================================== */
(function () {
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const built = window.BookPages.buildPages();
  let firstOpenDone = false;

  const bookEl = $("#book");
  const book = new window.Book(bookEl, {
    getFaces() {
      const faces = [{ html: window.BookPages.coverHTML() }]
        .concat(built.pages)
        .concat([{ html: window.BookPages.backCoverHTML() }]);
      return { faces, labels: faces.map((f) => f.label || "") };
    },
    onChange: syncUI,
  });

  /* faces: 0 = cover, 1..n = pages[0..n-1], n+1 = back cover */
  const faceOfPage = (pi) => pi + 1;
  const pageCount = () => built.pages.length;

  /* ---------------- UI sync ---------------- */
  function syncUI(st) {
    const n = pageCount();
    const counter = $("#page-counter");
    const pagesVisible = st.visible.filter((i) => i >= 1 && i <= n);
    let text;
    if (st.f === 0) text = "Cover";
    else if (st.f === st.max) text = "Back cover";
    else if (pagesVisible.length === 2) text = `Pages ${pagesVisible[0]}–${pagesVisible[1]} of ${n}`;
    else if (pagesVisible.length === 1) text = `Page ${pagesVisible[0]} of ${n}`;
    else text = "The end";
    counter.textContent = text;

    $("#btn-prev").disabled = st.f === 0;
    $("#btn-next").disabled = st.f === st.max;
    document.body.classList.toggle("is-closed", st.f === 0);

    // page numbers inside pages
    $$(".face").forEach((fc) => {
      const idx = +fc.dataset.face;
      const pg = fc.querySelector(".page");
      if (pg && idx >= 1 && idx <= n && !pg.querySelector(".page-num")) {
        pg.insertAdjacentHTML("beforeend", `<span class="page-num" aria-hidden="true">${idx}</span>`);
      }
    });

    // highlight current chapter in the menu
    const cur = pagesVisible[0] ? pagesVisible[0] - 1 : -1;
    let active = -1;
    built.chapters.forEach((c, k) => { if (cur >= c.start) active = k; });
    $$("#chapter-menu [data-goto]").forEach((b, k) => b.classList.toggle("active", k === active));
  }

  /* ---------------- opening ---------------- */
  function openBook({ skip = false } = {}) {
    if (book.f !== 0 || book.busy) return;
    if (!skip && !firstOpenDone) window.FlipSound.play();
    firstOpenDone = true;
    if (skip) {
      book.jumpToFace(1);
      focusVisible();
    } else {
      book.next().then(focusVisible);
    }
  }

  function focusVisible() {
    // move keyboard focus somewhere sensible after a turn (without scrolling)
    const st = book.state();
    const fc = bookEl.querySelector(`.face[data-face="${st.visible[0]}"]`);
    if (fc && document.activeElement && bookEl.contains(document.activeElement) && document.activeElement.closest(".face[inert]")) {
      fc.setAttribute("tabindex", "-1");
      fc.focus({ preventScroll: true });
    }
  }

  function goToPage(pi) {
    if (book.f === 0 && !firstOpenDone) { firstOpenDone = true; window.FlipSound.play(); }
    return book.goToFace(faceOfPage(pi)).then(focusVisible);
  }

  /* ---------------- chapter menu ---------------- */
  function buildMenu() {
    $("#chapter-menu .menu-list").innerHTML =
      `<li><button type="button" data-goto="1"><span class="mn">★</span> Index</button></li>` +
      built.chapters
        .map((c) => `<li><button type="button" data-goto="${c.start}"><span class="mn">${c.n}</span> ${c.title}</button></li>`)
        .join("");
  }
  const menu = $("#chapter-menu");
  const menuBtn = $("#btn-menu");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) menu.querySelector("button")?.focus();
  }
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* ---------------- delegated clicks ---------------- */
  document.addEventListener("click", (e) => {
    const t = e.target;

    if (t.closest("[data-open-book]") || (t.closest(".face.is-cover") && book.f === 0)) { openBook(); return; }
    if (t.closest("#btn-skip")) { openBook({ skip: true }); return; }
    if (t.closest("[data-restart]")) { book.goToLeaf(0); return; }

    const corner = t.closest(".corner");
    if (corner) { corner.classList.contains("corner-next") ? book.next() : book.prev(); return; }

    const go = t.closest("[data-goto]");
    if (go) { setMenu(false); goToPage(+go.dataset.goto); return; }

    // quiz
    const opt = t.closest(".quiz-opt");
    if (opt) {
      const quiz = opt.closest("[data-quiz]");
      quiz.querySelectorAll(".quiz-opt").forEach((b) => b.classList.remove("picked"));
      opt.classList.add("picked");
      quiz.classList.remove("revealed");
      void quiz.offsetWidth;
      quiz.classList.add("revealed");
      quiz.querySelector("[data-picked]").textContent = opt.dataset.opt;
      quiz.querySelector(".quiz-result").hidden = false;
      quiz.querySelectorAll(".quiz-opt").forEach((b) => b.setAttribute("aria-pressed", b === opt ? "true" : "false"));
      return;
    }
    if (t.closest(".quiz-reset")) {
      const quiz = t.closest("[data-quiz]");
      quiz.classList.remove("revealed");
      quiz.querySelectorAll(".quiz-opt").forEach((b) => { b.classList.remove("picked"); b.removeAttribute("aria-pressed"); });
      quiz.querySelector(".quiz-result").hidden = true;
      quiz.querySelector(".quiz-opt").focus();
    }
  });

  // broken/missing images → labelled placeholder
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.dataset.phLabel) return;
    const d = document.createElement("div");
    d.className = "ph " + img.className;
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", img.dataset.phLabel);
    d.innerHTML = `<strong></strong><small></small>`;
    d.querySelector("strong").textContent = img.dataset.phLabel;
    d.querySelector("small").textContent = "Upload: " + img.dataset.phPath;
    img.replaceWith(d);
  }, true);

  /* ---------------- controls ---------------- */
  $("#btn-prev").addEventListener("click", () => book.prev().then(focusVisible));
  $("#btn-next").addEventListener("click", () => (book.f === 0 ? openBook() : book.next().then(focusVisible)));

  const muteBtn = $("#btn-mute");
  function syncMute() {
    const m = window.FlipSound.isMuted();
    muteBtn.setAttribute("aria-pressed", m ? "true" : "false");
    muteBtn.setAttribute("aria-label", m ? "Unmute page sound" : "Mute page sound");
    muteBtn.querySelector(".mute-on").hidden = m;
    muteBtn.querySelector(".mute-off").hidden = !m;
    muteBtn.querySelector(".mute-txt").textContent = m ? "Sound off" : "Sound on";
  }
  muteBtn.addEventListener("click", () => { window.FlipSound.setMuted(!window.FlipSound.isMuted()); syncMute(); });
  syncMute();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); return; }
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); book.f === 0 ? openBook() : book.next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); book.prev(); }
  });

  /* swipe (mobile + tablets) */
  let sx = 0, sy = 0, st = 0, tracking = false;
  const stage = $("#stage");
  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || e.target.closest("input, textarea")) { tracking = false; return; }
    tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 900) {
      if (dx < 0) (book.f === 0 ? openBook() : book.next());
      else book.prev();
    }
  }, { passive: true });

  /* resize → re-layout (debounced) */
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (!book.busy) book.render(true); }, 150);
  });

  /* ---------------- go ---------------- */
  buildMenu();
  book.render(false);
  document.body.classList.add("ready");
})();
