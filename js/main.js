/*
  Jai Mega Developers website script.
  Editable content lives in /content/*.json and is changed from the admin panel (www.jmdrealtors.com/admin):
    settings.json  phone, email, social links, brochure, videos
    listings.json  projects and listings
    gallery.json   gallery photos
    reviews.json   client reviews
    team.json      team members
  The values below are only fallbacks, used if a content file can't be loaded.
*/
const SITE = {
  phone: "+91 80900 57777",
  email: "support@jmdrealtors.com",
  brochure: "assets/brochure/jmd-nature-farms-brochure.pdf",
  tour: { video: "https://youtu.be/cIo1s_HKS2k" },
  heroVideo: "",
  website: "www.jmdrealtors.com",
  social: {
    facebook: "https://www.facebook.com/jjmdgroups/",
    instagram: "https://www.instagram.com/jmdgroup10/",
    youtube: "https://www.youtube.com/@jmdreality",
    linkedin: ""
  }
};
let LISTINGS = [];

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const digits = s => String(s || "").replace(/\D/g, "");
const loadJSON = path => fetch(path, { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).catch(() => null);
const youtubeId = url => {
  const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : (/^[\w-]{11}$/.test(url || "") ? url : "");
};

const ICONS = {
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  leaf: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z"/><path d="M5 19l7-7"/></svg>'
};
const SOCIAL_ICONS = {
  facebook: ["Facebook", '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>'],
  instagram: ["Instagram", '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'],
  youtube: ["YouTube", '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM10 15V9l5.2 3z"/></svg>'],
  linkedin: ["LinkedIn", '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4z"/></svg>']
};
const socialLinksHTML = () => Object.entries(SITE.social || {}).filter(([key, url]) => url && SOCIAL_ICONS[key]).map(([key, url]) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${SOCIAL_ICONS[key][0]}">${SOCIAL_ICONS[key][1]}</a>`).join("");

/* ---------- Header: solid after scrolling (runs at once) ---------- */
const header = $(".site-header");
// Pages without a photo at the top (e.g. the policy pages) mark the header data-solid
const onScroll = () => header.classList.toggle("is-solid", header.hasAttribute("data-solid") || window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
$$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

/* ---------- Load content, then build the page ---------- */
(async function init() {
  const [settings, listings, gallery, reviews, team] = await Promise.all([
    loadJSON("content/settings.json"),
    $("[data-slides], [data-all], #project") ? loadJSON("content/listings.json") : null,
    $("[data-gallery]") ? loadJSON("content/gallery.json") : null,
    $("[data-reviews]") ? loadJSON("content/reviews.json") : null,
    $("[data-team]") ? loadJSON("content/team.json") : null
  ]);
  if (settings) Object.assign(SITE, settings, { social: { ...SITE.social, ...(settings.social || {}) } });
  SITE.whatsapp = digits(SITE.phone);
  SITE.tel = "+" + digits(SITE.phone);
  LISTINGS = (listings?.listings || []).filter(p => p && p.name);

  buildMenu();
  renderListings();
  renderGallery(gallery?.photos || []);
  renderReviews(reviews?.reviews || []);
  renderTeam(team?.members || []);
  setupVideos();
  setupCarousels();
  setupForms();
  setupLightbox();
  applySettings();
  setupReveal();
})();

/* ---------- Side menu (one menu for every page: edit the links here) ---------- */
const MENU = {
  primary: [
    { label: "Who we are", sub: "about" },
    { label: "Our projects", sub: "projects" },
    { label: "Location", href: "index.html#location" },
    { label: "Contact us", href: "index.html#contact" }
  ],
  subs: {
    about: { title: "Who we are", links: [
      ["About us", "about.html"], ["Our story", "about.html#story"], ["Our team", "about.html#team"],
      ["Why invest in Lucknow", "about.html#why-lucknow"], ["Gallery", "gallery.html"], ["Reviews", "index.html#reviews"] ] },
    projects: { title: "Our projects", links: [
      ["JMD Nature Farms", "index.html#nature-farms"], ["Featured projects", "index.html#projects"],
      ["All current listings", "listings.html"], ["Video tour", "index.html#tour"] ] }
  },
  secondary: [
    ["Lifestyle", "index.html#lifestyle"], ["How we help", "index.html#services"],
    ["Download brochure", "index.html#brochure"], ["Careers", "careers.html"], ["Book a site visit", "index.html#contact"] ]
};
const ARROW = '<svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M0 7h38M32 1l6 6-6 6"/></svg>';

function buildMenu() {
  // If this page has the section (e.g. #contact), link to it here instead of loading another page
  const thisPage = location.pathname.split("/").pop() || "index.html";
  const menuHref = href => {
    const [page, hash] = href.split("#");
    return hash && (page === thisPage || document.getElementById(hash)) ? `#${hash}` : href;
  };
  const menu = $(".menu");
  const menuBtn = $(".menu-btn");
  if (!menu || !menuBtn) return;
  menu.innerHTML = `
    <div class="menu__scrim" data-close></div>
    <nav class="menu__panel" aria-label="Main menu">
      <div class="menu__top"><button class="menu__close" data-close aria-label="Close menu"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><path d="M4 4l16 16M20 4L4 20"/></svg></button></div>
      <div class="menu__primary">
        <ul class="menu__list" data-view="main">
          ${MENU.primary.map(i => i.sub
            ? `<li><button class="menu__item" data-open-sub="${i.sub}" aria-expanded="false">${i.label}${ARROW}</button></li>`
            : `<li><a class="menu__item" href="${menuHref(i.href)}">${i.label}</a></li>`).join("")}
        </ul>
        ${Object.entries(MENU.subs).map(([key, s]) => `
        <div class="menu__sub" data-view="${key}" hidden>
          <button class="menu__back" data-back><svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M40 7H2M8 1L2 7l6 6"/></svg>Back</button>
          <p class="menu__sub-title">${s.title}</p>
          <ul class="menu__list">${s.links.map(([l, h]) => `<li><a class="menu__item" href="${menuHref(h)}">${l}</a></li>`).join("")}</ul>
        </div>`).join("")}
      </div>
      <div class="menu__secondary">
        <ul class="menu__list">${MENU.secondary.map(([l, h]) => `<li><a class="menu__item" href="${menuHref(h)}">${l}</a></li>`).join("")}</ul>
        <div class="menu__contact">
          <a data-phone href="tel:${SITE.tel}">${esc(SITE.phone)}</a>
          <span>1/D-7, Vardan Khand, Gomti Nagar, Lucknow</span>
          <div class="socials"></div>
        </div>
      </div>
    </nav>`;

  const showMenuView = key => {
    $$(".menu__primary [data-view]", menu).forEach(v => v.hidden = v.dataset.view !== key);
    $$("[data-open-sub]", menu).forEach(b => b.setAttribute("aria-expanded", b.dataset.openSub === key));
    const focusEl = key === "main" ? $(".menu__list .menu__item", menu) : $(`[data-view="${key}"] .menu__back`, menu);
    focusEl?.focus();
  };
  const setMenu = open => {
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-hidden", !open);
    if (open) { showMenuView("main"); $(".menu__close", menu).focus(); }
    else menuBtn.focus({ preventScroll: true });
  };
  menuBtn.addEventListener("click", () => setMenu(true));
  menu.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return setMenu(false);
    const sub = e.target.closest("[data-open-sub]");
    if (sub) return showMenuView(sub.dataset.openSub);
    if (e.target.closest("[data-back]")) return showMenuView("main");
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });
}

/* ---------- Project slides (home), cards (listings), property dropdown ---------- */
function cardHTML(p) {
  return `
  <article class="card reveal" data-type="${esc(p.type)}">
    <div class="card__img"><img src="${esc(p.image)}" alt="${esc(p.name)}, ${esc(p.place)}" loading="lazy"></div>
    <div class="card__body">
      <h3>${esc(p.name)}</h3>
      <p class="card__place">${ICONS.pin}${esc(p.place)}</p>
      <p class="card__desc">${esc(p.text)}</p>
      <div class="card__facts">${(p.facts || []).map(f => `<span>${ICONS.leaf}${esc(f)}</span>`).join("")}</div>
      <div class="card__foot">
        <span class="card__price">Price on request</span>
        <a href="#contact" class="btn btn--sm" data-book="${esc(p.name)}">Book a visit</a>
      </div>
    </div>
  </article>`;
}

function renderListings() {
  const slidesEl = $("[data-slides]");
  if (slidesEl) {
    slidesEl.innerHTML = LISTINGS.filter(p => p.featured).map(p => `
      <article class="slide">
        <img src="${esc(p.banner || p.image)}" alt="${esc(p.name)}, ${esc(p.place)}" loading="lazy">
        <div class="slide__text">
          <h3>${esc(p.name)}</h3>
          <p class="slide__place">${ICONS.pin}${esc(p.place)}</p>
          <p class="slide__desc">${esc(p.text)}</p>
          <div class="slide__actions">
            <a href="#contact" class="btn btn--light" data-book="${esc(p.name)}">Book a site visit</a>
            <a href="listings.html" class="btn btn--line-light">View details</a>
          </div>
          ${p.rera ? `<p class="slide__rera">UP RERA Reg. No. ${esc(p.rera)}</p>` : ""}
        </div>
      </article>`).join("");
  }

  const allGrid = $("[data-all]");
  if (allGrid) {
    allGrid.innerHTML = LISTINGS.map(cardHTML).join("");
    $$(".filters button").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".filters button").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const f = btn.dataset.filter;
        $$(".card", allGrid).forEach(c => { c.hidden = f !== "all" && c.dataset.type !== f; });
      });
    });
  }

  const projectSelect = $("#project");
  if (projectSelect) LISTINGS.forEach(p => projectSelect.insertAdjacentHTML("beforeend", `<option>${esc(p.name)}</option>`));
}

/* ---------- Gallery, reviews, team ---------- */
function renderGallery(photos) {
  const grid = $("[data-gallery]");
  if (!grid) return;
  grid.innerHTML = photos.filter(p => p && p.image).map(p => `
    <button class="gallery__item reveal" data-full="${esc(p.image)}"><img src="${esc(p.thumb || p.image)}" alt="${esc(p.alt || "Photo from Jai Mega Developers")}" loading="lazy" width="640" height="427"></button>`).join("");
}

function renderReviews(reviews) {
  const box = $("[data-reviews]");
  if (!box) return;
  const initials = n => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  box.innerHTML = reviews.filter(r => r && r.text).map(r => `
    <figure class="review reveal"><div class="review__stars" aria-label="5 out of 5">★★★★★</div>
      <blockquote>"${esc(r.text)}"</blockquote>
      <figcaption class="review__who"><span class="avatar">${esc(initials(r.name))}</span><div><strong>${esc(r.name)}</strong><small>${esc(r.role)}</small></div></figcaption>
    </figure>`).join("");
}

function renderTeam(members) {
  const box = $("[data-team]");
  if (!box) return;
  box.innerHTML = members.filter(m => m && m.name).map(m => `
    <figure class="member reveal"><div class="member__img"><img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy"></div>
      <figcaption><strong>${esc(m.name)}</strong><span>${esc(m.role)}</span></figcaption></figure>`).join("");
}

/* ---------- Hero video (optional) and the YouTube tour ---------- */
function setupVideos() {
  const heroMedia = $("[data-hero-media]");
  if (heroMedia && SITE.heroVideo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const poster = $("img", heroMedia);
    const v = document.createElement("video");
    Object.assign(v, { src: SITE.heroVideo, autoplay: true, muted: true, loop: true, playsInline: true, poster: poster.src });
    v.addEventListener("canplay", () => poster.replaceWith(v), { once: true });
    v.load();
  }
  // Video tour: link, cover picture and wording come from settings ("tour"); anything left empty keeps the page's own
  const tour = SITE.tour || {};
  const tourId = youtubeId(tour.video || SITE.tourVideo);
  $$("[data-youtube]").forEach(box => {
    if (tourId && tourId !== box.dataset.youtube) {
      box.dataset.youtube = tourId;
      // A new film without its own cover picture uses YouTube's thumbnail
      if (!tour.cover) {
        const img = $("img", box);
        if (img) {
          // Try the HD thumbnail; YouTube answers with a tiny grey 120px image when a film has none
          const fallback = () => { img.onload = img.onerror = null; img.src = `https://i.ytimg.com/vi/${tourId}/hqdefault.jpg`; };
          img.onerror = fallback;
          img.onload = () => { if (img.naturalWidth <= 120) fallback(); else img.onload = null; };
          img.loading = "eager";
          img.src = `https://i.ytimg.com/vi/${tourId}/maxresdefault.jpg`;
        }
      }
    }
    if (tour.cover) { const img = $("img", box); if (img) img.src = tour.cover; }
    if (tour.name) {
      box.dataset.title = tour.name;
      const img = $("img", box); if (img) img.alt = tour.name;
      $(".video__play", box)?.setAttribute("aria-label", `Play the ${tour.name}`);
    }
  });
  $$("[data-tour-text]").forEach(el => { if (tour.text) el.textContent = tour.text; });
  $$("[data-tour-label]").forEach(el => { el.hidden = !tour.label && tour.label !== undefined; if (tour.label) el.textContent = tour.label; });

  // Swap the cover for YouTube only when played
  $$("[data-youtube]").forEach(box => {
    const id = box.dataset.youtube;
    box.addEventListener("click", () => {
      if ($("iframe", box)) return;
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
        title="${esc(box.dataset.title || "Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      box.style.cursor = "default";
    });
  });
}

/* ---------- Carousels: arrows + dots ---------- */
function setupCarousels() {
  $$("[data-carousel]").forEach(car => {
    const track = $(".track", car);
    const prev = $("[data-prev]", car);
    const next = $("[data-next]", car);
    const dotsEl = $(".dots", car);
    const items = () => [...track.children];
    const step = () => (items()[0]?.getBoundingClientRect().width || track.clientWidth) + 24;

    if (dotsEl) {
      dotsEl.innerHTML = items().map((_, i) => `<button aria-label="Go to slide ${i + 1}"></button>`).join("");
      $$("button", dotsEl).forEach((d, i) => d.addEventListener("click", () => track.scrollTo({ left: i * step() })));
    }
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 4;
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max;
      if (dotsEl) {
        const i = Math.round(track.scrollLeft / step());
        $$("button", dotsEl).forEach((d, j) => d.classList.toggle("is-active", j === i));
      }
    };
    prev?.addEventListener("click", () => track.scrollBy({ left: -step() }));
    next?.addEventListener("click", () => track.scrollBy({ left: step() }));
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    window.addEventListener("resize", update);
    update();

    // Gentle autoplay for the project carousel; pauses while hovered or touched
    if (car.hasAttribute("data-autoplay")) {
      let paused = false;
      car.addEventListener("mouseenter", () => paused = true);
      car.addEventListener("mouseleave", () => paused = false);
      car.addEventListener("touchstart", () => paused = true, { passive: true });
      setInterval(() => {
        if (paused || document.hidden) return;
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
        atEnd ? track.scrollTo({ left: 0 }) : track.scrollBy({ left: step() });
      }, 6000);
    }
  });
}

/* ---------- Forms: booking (WhatsApp + email), brochure (download + WhatsApp + email), careers (email to HR) ---------- */

// Emails a lead to the contact email in the admin settings (support@ by default), in the background,
// so JMD hears about every enquiry even if the visitor never presses Send in WhatsApp.
// Uses FormSubmit (formsubmit.co): the first lead sends a one-time confirmation email to that inbox.
function emailLead(form, subject, fields) {
  if (!SITE.email) return;
  const trap = form.querySelector('[name="_honey"]');
  if (trap && trap.value) return; // filled in by a spam bot, not a person
  fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SITE.email)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ _subject: subject, _template: "table", ...fields, Page: location.href.split("#")[0] }),
    keepalive: true
  }).catch(() => {});
}

function setupForms() {
  const projectSelect = $("#project");
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-book]");
    if (b && projectSelect) {
      projectSelect.value = b.dataset.book;
      const v = $("#want-viewing");
      if (v) v.checked = true;
    }
    const c = e.target.closest("[data-consult]");
    if (c) { const r = $("#want-consult"); if (r) r.checked = true; }
  });

  const form = $("#booking-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = new FormData(form);
      const lines = [
        `Hello Jai Mega Developers, I would like to book a ${d.get("want")}.`,
        `Name: ${d.get("name")}`,
        `Phone: ${d.get("phone")}`,
        `Property: ${d.get("project")}`,
        d.get("date") ? `Preferred date: ${d.get("date")}` : "",
        d.get("message") ? `Note: ${d.get("message")}` : ""
      ].filter(Boolean);
      window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
      emailLead(form, `New ${d.get("want")} request from the website`, {
        Request: d.get("want"),
        Name: d.get("name"),
        Phone: d.get("phone"),
        Property: d.get("project"),
        "Preferred date": d.get("date") || "Not given",
        Note: d.get("message") || "None"
      });
    });
  }

  const brochureForm = $("#brochure-form");
  if (brochureForm) {
    // Check once, when the page loads, that the brochure PDF is on the site,
    // so the download can start the moment the visitor submits (browsers only allow it then)
    let hasPdf = null; // null: still checking
    if (SITE.brochure) {
      fetch(SITE.brochure, { method: "HEAD", cache: "no-store" })
        .then(r => { hasPdf = r.ok; })
        .catch(() => { hasPdf = false; });
    } else {
      hasPdf = false;
    }

    brochureForm.addEventListener("submit", e => {
      e.preventDefault();
      const d = new FormData(brochureForm);
      const name = String(d.get("name")).trim();
      const msg = [
        "Hello Jai Mega Developers, I'd like the JMD Nature Farms brochure.",
        `Name: ${name}`,
        `Phone: ${d.get("phone")}`,
        `(Sent from ${SITE.website})`
      ].join("\n");

      // 1. Download the PDF straight away (if the check is still running, try anyway)
      const download = hasPdf !== false && Boolean(SITE.brochure);
      if (download) {
        const a = Object.assign(document.createElement("a"), { href: SITE.brochure, download: "JMD-Nature-Farms-Brochure.pdf" });
        document.body.appendChild(a); a.click(); a.remove();
      }
      // 2. Then open WhatsApp with the request; the team sends the brochure there if there is no PDF
      window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      // 3. Email the lead to JMD
      emailLead(brochureForm, "New brochure download from the website", {
        Request: "JMD Nature Farms brochure",
        Name: name,
        Phone: d.get("phone"),
        "Brochure downloaded": download ? "Yes" : "No PDF on the site; send it on WhatsApp"
      });

      const done = $(".brochure__done", brochureForm);
      done.textContent = download
        ? `Thank you, ${name}. Your brochure is downloading.`
        : `Thank you, ${name}. We'll send the brochure to you on WhatsApp.`;
      done.hidden = false;
      brochureForm.reset();
    });
  }

  const careersForm = $("#careers-form");
  if (careersForm) {
    const cv = $("#c-cv", careersForm);
    const drop = $(".upload", careersForm);
    const cvText = $("[data-upload-text]", careersForm);
    const cvError = $(".upload__error", careersForm);
    const MAX_MB = 5;
    const checkCv = () => {
      const f = cv.files[0];
      let err = "";
      if (f && !/\.(pdf|docx?)$/i.test(f.name)) err = "Please upload your CV as a PDF or Word file.";
      else if (f && f.size > MAX_MB * 1024 * 1024) err = `Your file is over ${MAX_MB} MB. Please upload a smaller version.`;
      cv.setCustomValidity(err);
      cvError.textContent = err; cvError.hidden = !err;
      drop.classList.toggle("has-file", !!f && !err);
      cvText.textContent = f ? f.name : "Choose a file, or drop it here";
      return !err;
    };
    cv.addEventListener("change", checkCv);
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, () => drop.classList.add("is-over")));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, () => drop.classList.remove("is-over")));

    careersForm.addEventListener("submit", e => {
      if (!checkCv()) { e.preventDefault(); cv.reportValidity(); return; }
      const btn = $("button[type=submit]", careersForm);
      btn.textContent = "Sending…"; btn.disabled = true;
    });
    // FormSubmit sends people back here with ?sent=1 after a successful application
    if (new URLSearchParams(location.search).has("sent")) $(".form__sent", careersForm).hidden = false;
    // If the visitor comes back with the browser's Back button, re-enable the button
    window.addEventListener("pageshow", () => {
      const btn = $("button[type=submit]", careersForm);
      btn.textContent = "Send application"; btn.disabled = false;
    });
  }
}

/* ---------- Gallery lightbox ---------- */
function setupLightbox() {
  const galleryItems = $$("[data-gallery] [data-full]");
  const lightbox = $(".lightbox");
  if (!galleryItems.length || !lightbox) return;
  const lbImg = $("img", lightbox);
  const lbCount = $(".lightbox__count", lightbox);
  let current = 0, opener = null;
  const show = i => {
    current = (i + galleryItems.length) % galleryItems.length;
    const item = galleryItems[current];
    lbImg.src = item.dataset.full;
    lbImg.alt = $("img", item).alt;
    lbCount.textContent = `${current + 1} / ${galleryItems.length}`;
    new Image().src = galleryItems[(current + 1) % galleryItems.length].dataset.full; // preload the next one
  };
  const open = i => { opener = galleryItems[i]; show(i); lightbox.hidden = false; document.body.classList.add("lightbox-open"); $(".lightbox__close", lightbox).focus(); };
  const close = () => { lightbox.hidden = true; document.body.classList.remove("lightbox-open"); opener?.focus(); };
  galleryItems.forEach((item, i) => item.addEventListener("click", () => open(i)));
  $(".lightbox__close", lightbox).addEventListener("click", close);
  $(".lightbox__nav--prev", lightbox).addEventListener("click", () => show(current - 1));
  $(".lightbox__nav--next", lightbox).addEventListener("click", () => show(current + 1));
  lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
  document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  let touchX = null; // swipe on phones
  lightbox.addEventListener("touchstart", e => touchX = e.touches[0].clientX, { passive: true });
  lightbox.addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
}

/* ---------- Phone, WhatsApp, email and social links from settings ---------- */
function applySettings() {
  $$(".socials").forEach(el => el.innerHTML = socialLinksHTML());
  $$("[data-wa]").forEach(a => {
    const text = a.dataset.waText || "Hello, I'd like to know more about JMD Nature Farms.";
    a.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
    const label = $("[data-phone-label]", a);
    if (label) label.textContent = SITE.phone;
  });
  $$("[data-phone]").forEach(a => {
    a.href = `tel:${SITE.tel}`;
    if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", `Call ${SITE.phone}`);
    const label = $("[data-phone-label]", a) || (a.children.length ? null : a);
    if (label) label.textContent = SITE.phone;
  });
  $$("[data-email]").forEach(a => {
    const query = (a.getAttribute("href") || "").split("?")[1]; // keep a subject line, if the link has one
    a.href = `mailto:${SITE.email}${query ? `?${query}` : ""}`;
    a.textContent = SITE.email;
  });
}

/* ---------- Reveal on scroll ---------- */
function setupReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(el => io.observe(el));
}
