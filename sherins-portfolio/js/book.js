/* ==========================================================================
   BOOK ENGINE — 3D leaves, page turning, spread (desktop) / single (mobile)
   ========================================================================== */
(function () {
  const FLIP_MS = 900;
  const FAST_MS = 420;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  class Book {
    constructor(el, opts) {
      this.el = el;
      this.opts = opts; // { getFaces(): {faces[], labels[]}, onChange(state) }
      this.f = 0; // number of flipped leaves
      this.busy = false;
      this.mode = null;
      this.leaves = [];
    }

    /* ----- sizing & mode ----- */
    measure() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const spread = vw >= 900 && vw / vh > 1.05;
      const chrome = vw < 600 ? 128 : 150; // space for top bar + controls
      let pw, ph;
      if (spread) {
        ph = Math.min(vh - chrome, 780);
        pw = ph * 0.72;
        if (pw * 2 > vw - 70) { pw = (vw - 70) / 2; ph = pw / 0.72; }
      } else {
        pw = Math.min(vw - 28, 560);
        ph = Math.min(vh - chrome, pw * 1.85);
        if (ph < pw * 1.15) ph = pw * 1.15;
      }
      pw = Math.floor(pw); ph = Math.floor(ph);
      const fs = Math.max(13, Math.min(16.5, pw * 0.033));
      return { mode: spread ? "spread" : "single", pw, ph, fs };
    }

    /* ----- (re)build all leaves, keeping the reader on the same page ----- */
    render(keepPage = true) {
      const m = this.measure();
      const curPage = keepPage && this.mode ? this.currentFaceIndex() : null;
      const modeChanged = m.mode !== this.mode;
      this.mode = m.mode;
      this.el.style.setProperty("--pw", m.pw + "px");
      this.el.style.setProperty("--ph", m.ph + "px");
      this.el.style.setProperty("--fs", m.fs.toFixed(2) + "px");
      this.el.dataset.mode = m.mode;

      const { faces, labels } = this.opts.getFaces();
      this.faces = faces;
      this.labels = labels;

      // group faces into leaves
      let groups = [];
      if (m.mode === "spread") {
        const list = faces.slice();
        // faces = [cover, ...pages, backCover]; need even count
        if (list.length % 2) list.splice(list.length - 1, 0, { html: `<div class="page bg-lined"><div class="page-inner"></div></div>`, blank: true });
        this.faceList = list;
        for (let i = 0; i < list.length; i += 2) groups.push([list[i], list[i + 1], i, i + 1]);
      } else {
        this.faceList = faces;
        faces.forEach((fc, i) => groups.push([fc, { html: `<div class="page bg-paperback"></div>` }, i, -1]));
      }

      const html = groups
        .map(([a, b, ia, ib], k) => `
          <div class="leaf" data-leaf="${k}">
            <div class="face front ${m.mode === "spread" ? "is-right" : "is-right"} ${ia === 0 ? "is-cover" : ""}" data-face="${ia}">${a.html}${ia > 0 ? `<button class="corner corner-next" type="button" aria-label="Next page" tabindex="-1"></button>` : ""}<span class="shade"></span></div>
            <div class="face back is-left ${ib === this.faceList.length - 1 ? "is-backcover" : ""}" data-face="${ib}">${b.html}${ib > 0 ? `<button class="corner corner-prev" type="button" aria-label="Previous page" tabindex="-1"></button>` : ""}<span class="shade"></span></div>
          </div>`)
        .join("");
      this.el.querySelector(".leaves").innerHTML = html;
      this.leaves = [...this.el.querySelectorAll(".leaf")];

      // restore position
      if (curPage != null) this.f = this.leafForFace(curPage);
      this.f = Math.max(0, Math.min(this.f, this.maxF()));
      this.applyAll(true);
      this.update();
      return modeChanged;
    }

    maxF() { return this.leaves.length; }

    leafForFace(fi) {
      if (this.mode === "spread") return fi === 0 ? 0 : Math.ceil(fi / 2);
      return fi;
    }

    /* face index the reader is looking at (left page on desktop) */
    currentFaceIndex() {
      if (this.mode === "spread") return this.f === 0 ? 0 : 2 * this.f - 1;
      return this.f;
    }

    visibleFaces() {
      if (this.mode === "spread") {
        const v = [];
        if (this.f > 0) v.push(2 * this.f - 1);
        if (this.f < this.leaves.length) v.push(2 * this.f);
        return v;
      }
      return [this.f];
    }

    /* ----- leaf transforms & stacking ----- */
    zFor(i, flipped) { return flipped ? i + 1 : this.leaves.length - i; }

    applyAll(instant) {
      this.leaves.forEach((lf, i) => {
        const flipped = i < this.f;
        if (instant) lf.classList.add("no-anim");
        lf.classList.toggle("flipped", flipped);
        lf.style.zIndex = this.zFor(i, flipped);
        lf.classList.toggle("gone", this.mode === "single" && flipped);
        if (instant) { void lf.offsetWidth; lf.classList.remove("no-anim"); }
      });
      this.el.classList.toggle("closed", this.f === 0);
      this.el.classList.toggle("at-end", this.f === this.leaves.length);
      if (instant) {
        this.el.classList.add("no-anim");
        void this.el.offsetWidth;
        this.el.classList.remove("no-anim");
      }
    }

    flipLeaf(i, forward, fast) {
      return new Promise((res) => {
        const lf = this.leaves[i];
        if (!lf) return res();
        const dur = reduceMotion ? 1 : fast ? FAST_MS : FLIP_MS;
        lf.style.setProperty("--dur", dur + "ms");
        lf.classList.remove("gone");
        lf.style.zIndex = this.leaves.length + 20;
        lf.classList.add("turning", forward ? "turn-fwd" : "turn-back");
        void lf.offsetWidth;
        lf.classList.toggle("flipped", forward);
        setTimeout(() => {
          lf.classList.remove("turning", "turn-fwd", "turn-back");
          lf.style.zIndex = this.zFor(i, forward);
          if (this.mode === "single" && forward) lf.classList.add("gone");
          res();
        }, dur + 30);
      });
    }

    /* ----- navigation ----- */
    async goToLeaf(target) {
      target = Math.max(0, Math.min(target, this.maxF()));
      if (this.busy || target === this.f) return;
      this.busy = true;
      const forward = target > this.f;
      const steps = Math.abs(target - this.f);
      const fast = steps > 1;
      const from = this.f;
      this.f = target;
      this.el.classList.toggle("closed", target === 0);
      this.el.classList.toggle("at-end", target === this.leaves.length);
      this.update(); // counters/inert update immediately
      const jobs = [];
      for (let s = 0; s < steps; s++) {
        const i = forward ? from + s : from - 1 - s;
        jobs.push(new Promise((r) => setTimeout(() => this.flipLeaf(i, forward, fast).then(r), s * (reduceMotion ? 0 : 70))));
      }
      await Promise.all(jobs);
      this.busy = false;
      this.update();
    }

    next() { return this.goToLeaf(this.f + 1); }
    prev() { return this.goToLeaf(this.f - 1); }
    goToFace(fi) { return this.goToLeaf(this.leafForFace(fi)); }
    jumpToFace(fi) { this.f = this.leafForFace(fi); this.applyAll(true); this.update(); }

    /* ----- accessibility + UI sync ----- */
    update() {
      const vis = new Set(this.visibleFaces());
      this.el.querySelectorAll(".face").forEach((fc) => {
        const idx = +fc.dataset.face;
        const on = vis.has(idx) && idx >= 0;
        fc.inert = !on;
        fc.setAttribute("aria-hidden", on ? "false" : "true");
        fc.querySelectorAll(".corner").forEach((c) => (c.tabIndex = on ? 0 : -1));
      });
      this.opts.onChange && this.opts.onChange(this.state());
    }

    state() {
      const total = this.faceList.length;
      return {
        mode: this.mode,
        f: this.f,
        max: this.maxF(),
        visible: this.visibleFaces().filter((i) => i >= 0 && i < total),
        lastFace: total - 1,
      };
    }
  }

  window.Book = Book;
})();
