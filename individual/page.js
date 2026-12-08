"use strict";

const mobile = matchMedia("(max-width: 1023px)");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector(".site-header");
const menuButton = header.querySelector(".site-menu-toggle");
const menu = header.querySelector(".site-nav-panel");
const navLinks = [...menu.querySelectorAll("[data-section]")];
const sections = navLinks.map((link) =>
  document.getElementById(link.dataset.section),
);

function setMenu(open, restoreFocus = false) {
  header.toggleAttribute("data-menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menu.inert = mobile.matches && !open;
  if (restoreFocus) menuButton.focus({ preventScroll: true });
}

function updateNavigation() {
  const marker = header.getBoundingClientRect().bottom + 28;
  const activeSection = sections.findLast((section) => {
    const top =
      section.id === "overview" && !reduceMotion.matches
        ? overview.getBoundingClientRect().top +
          (1 - Number(overview.style.opacity)) * stage.clientHeight
        : section.getBoundingClientRect().top;
    return top <= marker;
  });
  for (const link of navLinks) {
    if (link.dataset.section === activeSection?.id) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

menuButton.addEventListener("click", () => setMenu(menu.inert));
header.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) setMenu(false, mobile.matches && menu.contains(link));
});
document.addEventListener("pointerdown", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.hasAttribute("data-menu-open")) {
    setMenu(false, true);
  }
});
mobile.addEventListener("change", () => setMenu(false));
setMenu(false);

const hero = document.querySelector(".hero-scroll");
const stage = hero.querySelector(".stage");
const copy = stage.querySelector(".copy");
const overview = stage.querySelector(".ready");
const photo = stage.querySelector(".image");
const light = stage.querySelector(".light");
const portal = stage.querySelector(".portal");
const fill = portal.querySelector(".fill");
const rim = portal.querySelector(".rim");

// Points use the pixel coordinates of the card corners in the desert artwork.
const photoCorners = [
  [1738, 944],
  [2359, 994],
  [2359, 1984],
  [1738, 2052],
];
const clamp = (value) => Math.min(1, Math.max(0, value));
const between = (value, start, end) => clamp((value - start) / (end - start));
const mix = (start, end, amount) => start + (end - start) * amount;
const ease = (value) => value * value * (3 - 2 * value);

function rectangle(x, y, width, height) {
  return [
    [x - width / 2, y - height / 2],
    [x + width / 2, y - height / 2],
    [x + width / 2, y + height / 2],
    [x - width / 2, y + height / 2],
  ];
}

// Map the 652 × 1024 overlay to four points in the photograph.
function perspective([first, second, third, fourth]) {
  const [x0, y0] = first;
  const [x1, y1] = second;
  const [x2, y2] = third;
  const [x3, y3] = fourth;
  const dx1 = x1 - x2;
  const dy1 = y1 - y2;
  const dx2 = x3 - x2;
  const dy2 = y3 - y2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy3 = y0 - y1 + y2 - y3;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  const matrix = [
    (x1 - x0 + g * x1) / 652,
    (y1 - y0 + g * y1) / 652,
    0,
    g / 652,
    (x3 - x0 + h * x3) / 1024,
    (y3 - y0 + h * y3) / 1024,
    0,
    h / 1024,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ];
  return `matrix3d(${matrix.join(",")})`;
}

function updateHero() {
  const distance = Math.max(1, hero.offsetHeight - stage.offsetHeight);
  const progress = clamp(-hero.getBoundingClientRect().top / distance);
  const reduced = reduceMotion.matches;
  const transition = reduced
    ? between(progress, 0.3, 0.6)
    : between(progress, 0.76, 0.84);
  const pinned = document.documentElement.hasAttribute("data-motion");
  overview.style.opacity = pinned ? transition : 1;
  overview.inert = pinned && transition < 0.95;
  overview.style.visibility = overview.inert ? "hidden" : "visible";
  copy.inert = pinned && transition > 0.05;
  copy.style.opacity = reduced && pinned ? 1 - transition : 1;
  if (reduced) {
    photo.style.transform = "";
    copy.style.transform = "";
    light.style.opacity = 0;
    fill.style.opacity = 0;
    rim.style.opacity = 0;
    return;
  }

  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const points = photoCorners.map(([x, y]) => [
    photo.offsetLeft + (x * photo.offsetWidth) / 4096,
    photo.offsetTop + (y * photo.offsetHeight) / 2640,
  ]);
  const [centerX, centerY] = [0, 1].map(
    (axis) => points.reduce((sum, point) => sum + point[axis], 0) / 4,
  );
  const zoom = 1 + 0.18 * ease(between(progress, 0, 0.7));
  photo.style.transformOrigin = `${centerX - photo.offsetLeft}px ${centerY - photo.offsetTop}px`;
  photo.style.transform = `scale(${zoom})`;
  const screenHeight = Math.max(height, (1024 * width) / 652) * 1.2;
  const full = rectangle(
    width / 2,
    height / 2,
    (screenHeight * 652) / 1024,
    screenHeight,
  );
  const cardHeight =
    ((points[3][1] - points[0][1] + points[2][1] - points[1][1]) / 2) *
    1.06 *
    zoom;
  const upright = rectangle(
    centerX,
    centerY,
    (cardHeight * 652) / 1024,
    cardHeight,
  );
  const straighten = ease(between(progress, 0, 0.45));
  const expand = between(progress, 0.5, 0.82) ** 3;
  const corners = points.map((point, index) =>
    point.map((coordinate, axis) => {
      const zoomed = mix(axis === 0 ? centerX : centerY, coordinate, zoom);
      return mix(
        mix(zoomed, upright[index][axis], straighten),
        full[index][axis],
        expand,
      );
    }),
  );

  const transform = perspective(corners);
  light.style.transform = transform;
  portal.style.transform = transform;
  light.style.opacity = 1 - between(progress, 0.15, 0.4);
  rim.style.opacity = between(progress, 0.1, 0.4);
  fill.style.opacity = between(progress, 0.35, 0.62);
  copy.style.transform = `translateY(${-12 * between(progress, 0.2, 0.8)}%)`;
}

let framePending = false;
function scheduleUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => {
    framePending = false;
    updateHero();
    updateNavigation();
  });
}

function scrollToOverview() {
  window.scrollTo({
    top: hero.offsetTop + hero.offsetHeight - stage.offsetHeight,
    behavior: reduceMotion.matches ? "instant" : "smooth",
  });
}

for (const link of document.querySelectorAll('a[href="#overview"]')) {
  link.addEventListener("click", (event) => {
    if (
      reduceMotion.matches ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (location.hash !== "#overview") history.pushState(null, "", "#overview");
    scrollToOverview();
  });
}
window.addEventListener("popstate", () => {
  if (location.hash === "#overview" && !reduceMotion.matches)
    scrollToOverview();
});

function setMotion() {
  document.documentElement.toggleAttribute(
    "data-motion",
    !reduceMotion.matches,
  );
  scheduleUpdate();
}

setMotion();
reduceMotion.addEventListener("change", setMotion);
document.documentElement.setAttribute("data-enhanced", "");
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
if (location.hash === "#overview" && !reduceMotion.matches) {
  window.addEventListener("load", scrollToOverview, { once: true });
}

for (const track of document.querySelectorAll("[data-mobile-slider]")) {
  const controls = document.querySelector(
    `.slider-controls:has([aria-controls="${track.id}"])`,
  );
  const slides = [...(track.querySelector(".serve-track") || track).children];
  const [previous, next] = controls.querySelectorAll(".slider-arrow");
  const dots = [...controls.querySelectorAll(".slider-dot")];
  const label = controls.getAttribute("aria-label").replace(/ navigation$/, "");
  let active = 0;

  function positions() {
    const start = track.getBoundingClientRect().left;
    const maximum = track.scrollWidth - track.clientWidth;
    return slides.map((slide) =>
      Math.min(
        maximum,
        slide.getBoundingClientRect().left - start + track.scrollLeft,
      ),
    );
  }

  function updateSlider() {
    if (!mobile.matches) return;
    const offsets = positions();
    active = offsets.reduce(
      (closest, offset, index) =>
        Math.abs(offset - track.scrollLeft) <
        Math.abs(offsets[closest] - track.scrollLeft)
          ? index
          : closest,
      0,
    );
    previous.disabled = active === 0;
    next.disabled = active === slides.length - 1;
    dots.forEach((dot, index) =>
      dot.setAttribute("aria-current", String(index === active)),
    );
  }

  function goTo(index) {
    const destination = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({
      left: positions()[destination],
      behavior: reduceMotion.matches ? "instant" : "smooth",
    });
  }

  function setSliderLayout() {
    track.tabIndex = mobile.matches ? 0 : -1;
    if (mobile.matches) {
      track.setAttribute("aria-label", label);
      track.setAttribute("aria-roledescription", "carousel");
    } else {
      track.removeAttribute("aria-label");
      track.removeAttribute("aria-roledescription");
    }
    updateSlider();
  }

  previous.addEventListener("click", () => goTo(active - 1));
  next.addEventListener("click", () => goTo(active + 1));
  dots.forEach((dot, index) =>
    dot.addEventListener("click", () => goTo(index)),
  );
  track.addEventListener("scroll", updateSlider, { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.target !== track || !mobile.matches) return;
    const destination = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: slides.length - 1,
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    goTo(destination);
  });
  new ResizeObserver(setSliderLayout).observe(track);
  mobile.addEventListener("change", setSliderLayout);
  setSliderLayout();
}

for (const card of document.querySelectorAll(".card-flip, .fan-mobile-flip")) {
  const front = card.querySelector(".card-flip-front, .fan-mobile-front");
  const back = card.querySelector(".card-flip-back, .fan-mobile-back");
  const label = card.getAttribute("aria-label");
  card.addEventListener("click", () => {
    const flipped = card.getAttribute("aria-pressed") !== "true";
    card.setAttribute("aria-pressed", String(flipped));
    card.setAttribute(
      "aria-label",
      flipped ? "Flip back to the card front" : label,
    );
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  });
}

const build = document.querySelector(".build");
const featureObserver = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      build.classList.add("is-in");
      featureObserver.disconnect();
    }
  },
  { threshold: 0.12 },
);
featureObserver.observe(build);

const footer = document.querySelector(".site-footer");
const newsletter = footer.querySelector("form");
newsletter.addEventListener("submit", (event) => {
  event.preventDefault();
  footer.querySelector("#footer-form-status").textContent =
    "Newsletter subscriptions are unavailable. Your email has not been sent.";
});
for (const input of newsletter.elements) input.disabled = false;
footer.addEventListener("click", (event) => {
  const item = event.target.closest("[data-footer-page]");
  if (!item) return;
  event.preventDefault();
  footer.querySelector(".footer-page-status").textContent =
    `${item.dataset.footerPage} is coming soon.`;
});
