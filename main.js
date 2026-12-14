/* =========================================================
   Engagement invite — edit the details here
   ========================================================= */
const INVITE = {
  groom: "Krishna",
  bride: "Anushka",
  monogram: ["K", "A"],
  groomParents: "S/O Shri. [Father's name] &\nSmt. [Mother's name]",
  brideParents: "D/O Shri. [Father's name] &\nSmt. [Mother's name]",
  start: "2027-01-04T12:00:00+05:30", // 4 Jan 2027, 12:00 PM IST
  durationHours: 4,
  dateLine: "4th January 2027, Monday",
  timeLine: "12:00 PM onwards",
  venue: ["[Venue name]", "[Address, City]"],
  mapsUrl: "", // a Google Maps link shows the Directions button
  invitees: ["[Family elder]", "[Family elder]", "[Family elder]"], // empty list hides the block
  music: "", // e.g. "assets/music.mp3" plays after the doors open
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   Drawn scenery (SVG)
   ========================================================= */
const f1 = (n) => +n.toFixed(1);

// lotus-petal fan above the gate
function lotusFan(svg) {
  const cx = 200, cy = 300;
  let out = "";
  for (let ring = 11; ring >= 0; ring--) {
    const r = 44 + ring * 28;
    const n = Math.max(5, Math.round((Math.PI * r) / 26));
    const len = 36, wid = ((Math.PI * r) / n) * 0.62;
    const t = ring / 11;
    const fill = `hsl(${12 - t * 4} ${68 + t * 10}% ${86 - t * 9}%)`;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + ((i + 0.5) / n) * Math.PI;
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      const deg = (a * 180) / Math.PI + 90;
      out += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(deg)})">` +
        `<path d="M0 ${-len * 0.12}C${f1(wid)} ${-len * 0.1} ${f1(wid * 0.62)} ${-len} 0 ${-len * 1.12}C${f1(-wid * 0.62)} ${-len} ${f1(-wid)} ${-len * 0.1} 0 ${-len * 0.12}Z" fill="${fill}" stroke="#c97a68" stroke-width="1.1"/>` +
        `<path d="M0 ${-len * 0.3}V${-len * 0.85}" stroke="#e0907c" stroke-width=".7"/></g>`;
    }
  }
  out += `<circle cx="200" cy="300" r="40" fill="#9cc2ad" stroke="#f7eddc" stroke-width="4"/>`;
  for (let i = 0; i < 8; i++) {
    out += `<ellipse cx="200" cy="284" rx="4" ry="11" fill="#e0b860" transform="rotate(${-90 + i * 22.5 + 11} 200 300)"/>`;
  }
  out += `<circle cx="200" cy="300" r="9" fill="#f3dc9a" stroke="#a77b3a" stroke-width="1.5"/>`;
  svg.innerHTML = out;
}

let uid = 0;

// cream scalloped arch across the top of a section, with hanging jasmine
function archTop() {
  const id = "fl" + ++uid;
  const P = [[34, 150], [42, 122], [58, 98], [80, 80], [108, 67], [140, 59], [172, 55], [200, 40]];
  const pts = [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [400 - x, y])];
  let edge = "M34 232L34 150";
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), k = len * 0.34;
    edge += `Q${f1((x0 + x1) / 2 + (dy / len) * k)} ${f1((y0 + y1) / 2 - (dx / len) * k)} ${x1} ${y1}`;
  }
  edge += "L366 232";

  let vines = "";
  const strand = (x, y, L, dir) => {
    const sway = dir * 7;
    vines += `<path d="M${x} ${y}q${sway} ${L * 0.5} 0 ${L}" fill="none" stroke="#5f8a66" stroke-width="1"/>`;
    for (let s = 8; s < L; s += 8) {
      const t = s / L, px = x + sway * 2 * t * (1 - t), py = y + s;
      const side = (s / 8) % 2 ? 1 : -1;
      vines += `<ellipse cx="${f1(px + side * 3.4)}" cy="${f1(py)}" rx="3.6" ry="1.5" fill="#6f9b78" transform="rotate(${side * 35} ${f1(px + side * 3.4)} ${f1(py)})"/>`;
      if (s % 16 === 0) vines += `<circle cx="${f1(px - side * 2.6)}" cy="${f1(py + 2)}" r="2.3" fill="#fffaf0"/><circle cx="${f1(px - side * 2.6)}" cy="${f1(py + 2)}" r=".8" fill="#e8a33d"/>`;
    }
    vines += `<circle cx="${f1(x)}" cy="${f1(y + L + 1)}" r="2.6" fill="#ee9fa3"/>`;
  };
  [[42, 122, 74], [58, 98, 96], [80, 80, 58], [108, 67, 34]].forEach(([x, y, L]) => {
    strand(x, y, L, 1);
    strand(400 - x, y, L, -1);
  });

  return `<svg viewBox="0 0 400 232" preserveAspectRatio="xMidYMin meet">
    <defs><pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill="#f6ecda"/>
      <g transform="translate(9 9)" fill="#ec9f95"><circle cy="-2.5" r="1.8"/><circle cy="2.5" r="1.8"/><circle cx="-2.5" r="1.8"/><circle cx="2.5" r="1.8"/><circle r="1.1" fill="#d9a441"/></g>
      <path d="M0 0q3 1.5 2 4.5M18 18q-3-1.5-2-4.5M18 0q-1.5 3-4.5 2M0 18q1.5-3 4.5-2" fill="none" stroke="#8fb59b" stroke-width="1"/>
    </pattern></defs>
    <path d="M0 0H400V232H0Z${edge}Z" fill="url(#${id})" fill-rule="evenodd"/>
    <path d="${edge}" fill="none" stroke="#c9a35a" stroke-width="2.4"/>
    <path d="${edge}" fill="none" stroke="#8fb59b" stroke-width="1" transform="translate(0 -5)" opacity=".8"/>
    ${vines}
  </svg>`;
}

// balustrade terrace with a chhatri and garden
function terrace(night) {
  const gap = night ? "#4d1a35" : "#d3e6ee";
  let g = "";
  const bush = (x, y, r, c) => (g += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`);
  const greens = night ? ["#2f5a3f", "#3e6e4c", "#4f8259"] : ["#6c9e6c", "#86b27e", "#a4c895"];
  // trees + hedges behind the rail
  [[352, 92, 26], [378, 110, 24], [330, 116, 22], [300, 132, 18], [366, 70, 20]].forEach(([x, y, r], i) => bush(x, y, r, greens[i % 3]));
  for (let x = 120; x < 420; x += 22) bush(x, 152 - ((x * 7) % 9), 16 + ((x * 3) % 7), greens[(x / 22) % 3 | 0]);
  for (let x = -6; x < 130; x += 20) bush(x, 156, 14, greens[(x / 20 + 3) % 3 | 0]);
  if (night) for (let i = 0; i < 26; i++) g += `<circle cx="${(i * 53) % 400}" cy="${118 + ((i * 37) % 40)}" r="1.8" fill="${i % 3 ? "#fffaf0" : "#ee9fa3"}"/>`;

  // chhatri
  g += `<rect x="22" y="148" width="96" height="12" fill="#eadbc0"/>
    <rect x="30" y="106" width="80" height="42" fill="#f2e6cf"/>
    <path d="M38 148V122q0-9 8-11q8 2 8 11V148ZM62 148V122q0-9 8-11q8 2 8 11V148ZM86 148V122q0-9 8-11q8 2 8 11V148Z" fill="${gap}"/>
    <path d="M18 106L30 96H110L122 106Z" fill="#eadbc0"/>
    <path d="M36 96C36 60 104 60 104 96Z" fill="${night ? "#c98f86" : "#d9a090"}"/>
    <path d="M70 62c-6-6-2-12 0-16c2 4 6 10 0 16Z" fill="#d9b26f"/>`;

  // balustrade
  g += `<rect x="0" y="160" width="400" height="7" fill="#f3e9d6"/><rect x="0" y="194" width="400" height="7" fill="#ecdfc6"/>`;
  for (let x = 6; x < 400; x += 10.5) {
    g += `<path d="M${f1(x - 2.4)} 167h4.8c0 3-2 4-2 6c3.4 3 3.4 9 1.2 14h.8v7h-5.6v-7h.8c-2.2-5-2.2-11 1.2-14c0-2-2-3-2-6Z" fill="#efe3cc"/>`;
  }
  for (let x = 0; x <= 400; x += 100) g += `<rect x="${x - 7}" y="150" width="14" height="51" fill="#f6eddc"/><rect x="${x - 9}" y="148" width="18" height="5" fill="#e6d5b6"/>`;

  // marble floor
  g += `<rect x="0" y="201" width="400" height="31" fill="url(#fl${night ? "n" : "d"})"/>`;
  if (night) {
    for (let i = 0; i < 40; i++) g += `<ellipse cx="${(i * 71) % 400}" cy="${206 + ((i * 13) % 24)}" rx="2.2" ry="1.3" fill="${i % 2 ? "#ee9fa3" : "#f8c6c0"}"/>`;
  } else {
    const lotus = (x, y) => {
      g += `<ellipse cx="${x}" cy="${y + 5}" rx="13" ry="3.5" fill="#6c9e6c"/>`;
      [-40, 0, 40].forEach((r) => (g += `<ellipse cx="${x}" cy="${y - 4}" rx="3.6" ry="8" fill="#f2a6b0" stroke="#d97f8d" stroke-width=".6" transform="rotate(${r} ${x} ${y + 2})"/>`));
    };
    [26, 96, 168, 244, 318, 382].forEach((x, i) => lotus(x, 214 + (i % 2) * 6));
  }

  return `<svg viewBox="0 0 400 232" preserveAspectRatio="xMidYMax meet">
    <defs>
      <linearGradient id="fld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8db88b"/><stop offset="1" stop-color="#5f8f62"/></linearGradient>
      <linearGradient id="fln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecdb"/><stop offset="1" stop-color="#e6d3b4"/></linearGradient>
    </defs>${g}</svg>`;
}

// pedestal urn heaped with flowers
function urn(seed) {
  let fl = "";
  const rnd = (i) => ((Math.sin(i * 91.7 + seed * 13.3) + 1) / 2);
  for (let i = 0; i < 46; i++) {
    const a = rnd(i) * Math.PI, rr = 6 + rnd(i + 50) * 30;
    const x = 50 + Math.cos(a) * rr * 1.25, y = 48 - Math.sin(a) * rr * 0.95;
    const c = ["#fffaf0", "#f2a6b0", "#ee8a98", "#fbe3e0", "#6f9b78"][i % 5];
    fl += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3.4 + rnd(i + 9) * 3)}" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 100 130">
    <ellipse cx="50" cy="48" rx="42" ry="10" fill="#3e6e4c"/>${fl}
    <path d="M16 48h68c0 22-14 34-34 34s-34-12-34-34Z" fill="#e7d0a0" stroke="#a77b3a" stroke-width="1.5"/>
    <path d="M22 58h56" stroke="#a77b3a" stroke-width="1.2"/>
    <path d="M40 82h20l4 14H36Z" fill="#d9bd85"/>
    <rect x="28" y="96" width="44" height="8" fill="#f0e3c8"/><rect x="32" y="104" width="36" height="20" fill="#f6eddc"/><rect x="26" y="122" width="48" height="8" fill="#e6d5b6"/>
  </svg>`;
}

function drawScenery() {
  lotusFan($("#lotus"));
  $$(".arch-top").forEach((el) => (el.innerHTML = archTop()));
  $(".terrace-day").innerHTML = terrace(false);
  $(".terrace-night").innerHTML = terrace(true);
  $(".urn-l").innerHTML = urn(1);
  $(".urn-r").innerHTML = urn(2);
}

/* =========================================================
   Content from INVITE
   ========================================================= */
function fillContent() {
  const lines = (s) => s.split("\n").map((t) => t.trim());
  const setLines = (el, s) => el.replaceChildren(...lines(s).flatMap((t, i) => (i ? [document.createElement("br"), t] : [t])));
  $("#groomName").textContent = $("#footG").textContent = INVITE.groom;
  $("#brideName").textContent = $("#footB").textContent = INVITE.bride;
  $("#monoG").textContent = INVITE.monogram[0];
  $("#monoB").textContent = INVITE.monogram[1];
  setLines($("#groomParents"), INVITE.groomParents);
  setLines($("#brideParents"), INVITE.brideParents);
  $(".couple").alt = `Illustration of ${INVITE.groom} and ${INVITE.bride}`;

  const mk = (t) => {
    const p = document.createElement("p");
    p.className = "line";
    p.dataset.text = t;
    return p;
  };
  $("#dateLine").dataset.text = INVITE.dateLine;
  $("#timeLine").dataset.text = INVITE.timeLine;
  $("#venueLines").replaceChildren(...INVITE.venue.map(mk));
  if (INVITE.invitees.length) {
    $("#inviteeLines").replaceChildren(...INVITE.invitees.map(mk));
  } else {
    $("#inviteeBlk").remove();
  }
  if (INVITE.mapsUrl) Object.assign($("#mapBtn"), { href: INVITE.mapsUrl, hidden: false });
}

/* =========================================================
   Typing (details)
   ========================================================= */
function typeAll(instant) {
  const els = $$(".info [data-text]");
  if (instant) return els.forEach((el) => (el.textContent = el.dataset.text));
  let i = 0;
  (function next() {
    const el = els[i++];
    if (!el) return;
    const txt = el.dataset.text;
    let n = 0;
    el.classList.add("typing");
    const iv = setInterval(() => {
      el.textContent = txt.slice(0, ++n);
      if (n >= txt.length) {
        clearInterval(iv);
        el.classList.remove("typing");
        setTimeout(next, 140);
      }
    }, 34);
  })();
}

/* =========================================================
   Petals
   ========================================================= */
const PETALS = ["#f2a6b0", "#fbe3e0", "#ee8a98", "#fffaf0", "#d9b26f"];
function petals(big) {
  if (!window.confetti || reduced) return;
  const base = { colors: PETALS, shapes: ["circle"], scalar: 1.1, gravity: 0.55, drift: 0.3, ticks: 320, disableForReducedMotion: true };
  confetti({ ...base, particleCount: big ? 120 : 60, spread: 110, startVelocity: big ? 38 : 26, origin: { x: 0.5, y: 0.3 } });
}

/* =========================================================
   Music
   ========================================================= */
let audio = null;
function startMusic() {
  if (!INVITE.music) return;
  audio = new Audio(INVITE.music);
  audio.loop = true;
  audio.play().catch(() => {});
  const btn = $("#musicBtn");
  btn.hidden = false;
  btn.addEventListener("click", () => {
    if (audio.paused) { audio.play(); btn.classList.remove("off"); btn.setAttribute("aria-label", "Pause music"); }
    else { audio.pause(); btn.classList.add("off"); btn.setAttribute("aria-label", "Play music"); }
  });
}

/* =========================================================
   1. Opening the gate
   ========================================================= */
function openGate() {
  const btn = $("#openBtn");
  btn.disabled = true;
  startMusic();

  const done = () => {
    $("#gate").classList.add("gone");
    document.body.classList.remove("locked");
    ScrollTrigger.refresh();
    invocation();
    petals(true);
  };

  if (reduced) {
    gsap.to("#gate", { opacity: 0, duration: 0.6, onComplete: done });
    return;
  }

  const stage = $("#gateStage");
  const door = $(".doorway").getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const ox = door.left + door.width / 2 - sr.left;
  const oy = door.top + door.height * 0.55 - sr.top;

  gsap.timeline({ onComplete: done })
    .to(".gate-ui", { opacity: 0, y: 10, duration: 0.4 })
    .to(".leaf-l", { rotationY: 84, transformPerspective: 700, duration: 2.2, ease: "power2.inOut" }, 0.2)
    .to(".leaf-r", { rotationY: -84, transformPerspective: 700, duration: 2.2, ease: "power2.inOut" }, 0.2)
    .to(".sun", { opacity: 1, scale: 1.5, duration: 2, ease: "power1.in" }, 0.5)
    .to(stage, { scale: 3.4, transformOrigin: `${ox}px ${oy}px`, duration: 1.7, ease: "power2.in" }, 1.5)
    .to(".whiteout", { opacity: 1, duration: 0.7, ease: "power1.in" }, 2.5)
    .to("#gate", { opacity: 0, duration: 0.7 }, 3.2);
}

/* =========================================================
   2. Invocation plays once the gate opens
   ========================================================= */
function invocation() {
  if (reduced) return;
  gsap.timeline({ delay: 0.2 })
    .fromTo(".sl", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.5, stagger: 1.3, ease: "none" })
    .fromTo(".shree", { opacity: 0, scale: 0.5, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "back.out(1.6)" }, "-=.2")
    .fromTo(".namah", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "none" }, "-=.2")
    .fromTo(".hint", { opacity: 0 }, { opacity: 0.7, duration: 0.8 });
}

/* =========================================================
   3 & 4. Scroll scenes
   ========================================================= */
function buildScroll() {
  gsap.set([".mono", ".couple"], { xPercent: -50, x: 0 });
  gsap.set([".sl", ".namah"], { clipPath: "inset(0 100% 0 0)" });
  gsap.set([".shree", ".hint"], { opacity: 0 });
  gsap.set(".iv", { opacity: 0, y: 16 });

  // couple rises and the monogram draws as the section scrolls in
  gsap.timeline({ scrollTrigger: { trigger: "#couple", start: "top 85%", end: "top top", scrub: 1 } })
    .from(".couple", { yPercent: 30, opacity: 0, ease: "power2.out" }, 0)
    .from(".urn", { y: 60, opacity: 0, ease: "power2.out" }, 0.1)
    .to(".mono-ring circle", { strokeDashoffset: 0, ease: "none", stagger: 0.15 }, 0.2)
    .from(".mono span", { opacity: 0, scale: 1.35, filter: "blur(12px)", stagger: 0.2 }, 0.35);

  // pinned: monogram gives way to the invitation
  let burst = false;
  gsap.timeline({ scrollTrigger: { trigger: "#couple", start: "top top", end: "+=230%", scrub: 1, pin: true } })
    .to({}, { duration: 0.6 })
    .to(".mono", { opacity: 0, scale: 0.82, y: -40, duration: 1 })
    .to(".iv-pre, .iv-event, .iv-cer", { opacity: 1, y: 0, stagger: 0.35, duration: 0.8 }, "-=.3")
    .to("#groomName, #groomParents", { opacity: 1, y: 0, stagger: 0.3, duration: 0.8 })
    .to(".iv-amp", { opacity: 1, y: 0, duration: 0.6 })
    .to("#brideName, #brideParents", { opacity: 1, y: 0, stagger: 0.3, duration: 0.8 })
    .call(() => { if (!burst) { burst = true; petals(false); } })
    .to({}, { duration: 0.8 });

  ScrollTrigger.create({ trigger: "#details", start: "top 60%", once: true, onEnter: () => typeAll(false) });

  gsap.from(".countdown .cd, .actions .btn", {
    opacity: 0, y: 18, stagger: 0.08, duration: 0.7,
    scrollTrigger: { trigger: ".countdown", start: "top 88%" },
  });
}

function buildStatic() {
  $(".mono").style.display = "none";
  typeAll(true);
}

/* =========================================================
   Countdown & calendar
   ========================================================= */
function setupDetails() {
  const start = new Date(INVITE.start);
  const end = new Date(start.getTime() + INVITE.durationHours * 3600e3);
  const els = Object.fromEntries($$(".cd b").map((b) => [b.dataset.u, b]));
  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const ms = start - Date.now();
    if (ms <= 0) {
      $("#countdown").hidden = true;
      const done = $(".cd-done");
      done.hidden = false;
      if (Date.now() > end) done.textContent = "Thank you for celebrating with us 💛";
      return;
    }
    const v = {
      d: Math.floor(ms / 864e5),
      h: Math.floor(ms / 36e5) % 24,
      m: Math.floor(ms / 6e4) % 60,
      s: Math.floor(ms / 1e3) % 60,
    };
    for (const k in v) {
      const txt = pad(v[k]);
      if (els[k].textContent !== txt) {
        els[k].textContent = txt;
        els[k].classList.remove("tick");
        void els[k].offsetWidth;
        els[k].classList.add("tick");
      }
    }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  const title = `${INVITE.groom} & ${INVITE.bride} — Engagement`;
  const location = INVITE.venue.join(", ");
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const details = `Join us for the engagement ceremony of ${INVITE.groom} & ${INVITE.bride}.`;

  $("#gcalBtn").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: title, dates: `${fmt(start)}/${fmt(end)}`, details, location,
  });

  $("#icsBtn").addEventListener("click", () => {
    const esc = (s) => s.replace(/[,;\\]/g, (c) => "\\" + c);
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//krishna-anushka//invite//EN", "BEGIN:VEVENT",
      `UID:krishna-anushka-${fmt(start)}@invite`, `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(details)}`, `LOCATION:${esc(location)}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "krishna-anushka-engagement.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}

/* =========================================================
   Boot
   ========================================================= */
history.scrollRestoration = "manual";
window.scrollTo(0, 0);
drawScenery();
fillContent();
setupDetails();
gsap.registerPlugin(ScrollTrigger);

if (reduced) buildStatic();
else buildScroll();

const ready = document.fonts ? document.fonts.ready : Promise.resolve();
ready.then(() => {
  $$(".mono span, .iv-event, .shree, .foot-names").forEach((el) => el.classList.add("shine"));
  ScrollTrigger.refresh();
});
$("#openBtn").addEventListener("click", openGate);
