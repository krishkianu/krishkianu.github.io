/* =========================================================
   Engagement invite — edit the details here
   ========================================================= */
const EVENT = {
  title: "Krishna & Anushka — Engagement",
  start: "2027-01-04T12:00:00+05:30", // 4 Jan 2027, 12:00 PM IST
  durationHours: 4,
  hosts: "With love from both families",
};

/* =========================================================
   3D ring (Three.js)
   ========================================================= */
const Ring = (() => {
  const canvas = document.getElementById("gl");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
  camera.position.set(0, 0, 6);

  // studio environment painted on a canvas: soft-boxes on a warm dark backdrop
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 1024; envCanvas.height = 512;
  const g = envCanvas.getContext("2d");
  const bg = g.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, "#8a6a4a"); bg.addColorStop(0.45, "#3a2820"); bg.addColorStop(0.55, "#2a1c16"); bg.addColorStop(1, "#6a4c32");
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  const blob = (x, y, rx, ry, c) => {
    const r = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    r.addColorStop(0, c); r.addColorStop(1, "rgba(0,0,0,0)");
    g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y);
    g.fillStyle = r; g.fillRect(x - rx * 3, y - ry * 3, rx * 6, ry * 6); g.restore();
  };
  blob(200, 150, 200, 90, "rgba(255,250,235,1)");
  blob(512, 256, 300, 30, "rgba(255,236,200,.9)");
  blob(620, 120, 220, 50, "rgba(255,240,210,.95)");
  blob(880, 300, 90, 140, "rgba(255,225,180,.8)");
  blob(420, 380, 160, 40, "rgba(255,200,150,.5)");
  blob(60, 330, 60, 120, "rgba(255,255,255,.7)");
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.encoding = THREE.sRGBEncoding;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTex).texture;

  // the stone gets its own crisp, cool environment so it reads as white fire, not bronze
  const ice = document.createElement("canvas");
  ice.width = 512; ice.height = 256;
  const ig = ice.getContext("2d");
  const ib = ig.createLinearGradient(0, 0, 0, 256);
  ib.addColorStop(0, "#c9d3e6"); ib.addColorStop(0.5, "#3c4252"); ib.addColorStop(1, "#8d97ab");
  ig.fillStyle = ib; ig.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 70; i++) {
    ig.fillStyle = ["#ffffff", "#dfe9ff", "#fff3d6", "#cfe0ff"][i % 4];
    ig.fillRect(Math.random() * 512, Math.random() * 256, 8 + Math.random() * 50, 4 + Math.random() * 24);
  }
  const iceTex = new THREE.CanvasTexture(ice);
  iceTex.mapping = THREE.EquirectangularReflectionMapping;
  iceTex.encoding = THREE.sRGBEncoding;
  const iceEnv = pmrem.fromEquirectangular(iceTex).texture;

  const gold = new THREE.MeshStandardMaterial({ color: 0xffcf7a, metalness: 1, roughness: 0.14, envMapIntensity: 1.8 });
  const diamondMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0, flatShading: true, envMap: iceEnv, envMapIntensity: 2.4 });

  const ring = new THREE.Group();

  // band: a lathe of a rounded "comfort fit" cross-section
  const prof = [];
  const R = 0.94, a = 0.065, b = 0.13, n = 4;
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    prof.push(new THREE.Vector2(R + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)));
  }
  const band = new THREE.Mesh(new THREE.LatheGeometry(prof, 160), gold);
  band.rotation.x = Math.PI / 2; // hole faces the camera
  ring.add(band);

  // head: setting + prongs + brilliant-cut stone
  const head = new THREE.Group();
  head.position.y = R + a;
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.07, 0.2, 24), gold);
  seat.position.y = 0.06;
  head.add(seat);
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI / 4 + (i * Math.PI) / 2;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.36, 8), gold);
    prong.position.set(Math.cos(ang) * 0.2, 0.3, Math.sin(ang) * 0.2);
    prong.rotation.set(Math.sin(ang) * 0.25, 0, -Math.cos(ang) * 0.25);
    head.add(prong);
  }
  const stoneProfile = [
    [0.001, -0.3], [0.3, 0], [0.3, 0.03], [0.21, 0.15], [0.001, 0.15],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const stone = new THREE.Mesh(new THREE.LatheGeometry(stoneProfile, 10), diamondMat);
  stone.position.y = 0.42;
  head.add(stone);
  ring.add(head);

  // sparkle sprite on the stone
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sg = sc.getContext("2d");
  const rg = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.15, "rgba(255,245,220,.8)"); rg.addColorStop(1, "rgba(255,240,200,0)");
  sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  sg.fillStyle = "rgba(255,255,255,.95)";
  sg.beginPath();
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    sg.moveTo(64, 64);
    sg.lineTo(64 + Math.cos(ang - 0.03) * 64, 64 + Math.sin(ang - 0.03) * 64);
    sg.lineTo(64 + Math.cos(ang + 0.03) * 64, 64 + Math.sin(ang + 0.03) * 64);
  }
  sg.fill();
  const sparkleMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const sparkles = [0, 1, 2].map((i) => {
    const s = new THREE.Sprite(sparkleMat.clone());
    s.userData.phase = i * 2.1;
    s.userData.off = new THREE.Vector3((i - 1) * 0.12, 0.08 * (i % 2), 0.2);
    head.add(s);
    return s;
  });
  scene.add(ring);

  // gold dust
  const N = 420;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 2] = -Math.random() * 6 + 1.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dc = document.createElement("canvas");
  dc.width = dc.height = 32;
  const dg = dc.getContext("2d");
  const dgr = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
  dgr.addColorStop(0, "rgba(255,236,190,1)"); dgr.addColorStop(1, "rgba(255,236,190,0)");
  dg.fillStyle = dgr; dg.fillRect(0, 0, 32, 32);
  const dustMat = new THREE.PointsMaterial({ size: 0.06, map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xe8c58a });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // state driven by the scroll timelines
  const S = { x: 0, y: -4, z: 0, scale: 1, tilt: 0.35, spin: 0.5, face: 0, dust: 1, glow: 0 };
  let fit = 1, spinAngle = 0, running = true, last = performance.now();

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    fit = Math.min(1, (visH * camera.aspect * 0.78) / 2.1);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;

    spinAngle = (spinAngle + dt * S.spin) % (Math.PI * 2);
    const target = spinAngle > Math.PI ? Math.PI * 2 : 0;
    ring.rotation.y = spinAngle + (target - spinAngle) * S.face;
    ring.rotation.x = (S.tilt + Math.sin(t * 0.7) * 0.06) * (1 - S.face);
    ring.rotation.z = Math.sin(t * 0.5) * 0.04 * (1 - S.face);
    ring.position.set(S.x, S.y + Math.sin(t * 1.1) * 0.04 * (1 - S.face), S.z);
    ring.scale.setScalar(S.scale * fit);

    sparkles.forEach((s) => {
      const p = (Math.sin(t * 2.3 + s.userData.phase) + 1) / 2;
      const k = Math.pow(p, 8) * (0.3 + S.glow * 0.3);
      s.position.copy(s.userData.off).setY(0.42 + s.userData.off.y);
      s.scale.setScalar(0.05 + k);
      s.material.rotation = t * 0.6 + s.userData.phase;
      s.material.opacity = Math.min(1, k * 1.4);
    });

    dust.rotation.y = t * 0.02;
    dust.position.y = ((t * 0.08) % 2) - 1;
    dustMat.opacity = S.dust;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);

  return {
    state: S,
    setRunning(on) {
      if (on === running) return;
      running = on;
      canvas.style.visibility = on ? "visible" : "hidden";
      if (on) { last = performance.now(); requestAnimationFrame(frame); }
    },
  };
})();

/* =========================================================
   Helpers
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const PALETTE = ["#d9b26f", "#f6e2b0", "#f3dcd6", "#e79aab", "#ffffff", "#a8748a"];

function burst(big = true) {
  if (!window.confetti) return;
  const base = { colors: PALETTE, disableForReducedMotion: true, zIndex: 50 };
  confetti({ ...base, particleCount: big ? 140 : 70, spread: 90, startVelocity: 48, origin: { x: 0.5, y: 0.55 }, scalar: 0.9 });
  if (big) {
    setTimeout(() => confetti({ ...base, particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } }), 180);
    setTimeout(() => confetti({ ...base, particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } }), 180);
  }
}

function makePetals() {
  const box = $(".petals");
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("i");
    p.className = "petal";
    const s = 0.6 + Math.random() * 0.8;
    p.style.left = `${Math.random() * 100}%`;
    p.style.width = `${12 * s}px`;
    p.style.height = `${16 * s}px`;
    p.style.animationDuration = `${7 + Math.random() * 7}s`;
    p.style.animationDelay = `${-Math.random() * 12}s`;
    p.style.setProperty("--dx", `${(Math.random() - 0.5) * 140}px`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
    box.appendChild(p);
  }
}

/* =========================================================
   Scroll choreography (GSAP + ScrollTrigger)
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function intro() {
  gsap.from(".intro-eyebrow", { opacity: 0, y: 10, duration: 1.2, ease: "power2.out", delay: 0.2 });
  gsap.from(".intro-title .w", { opacity: 0, y: 26, filter: "blur(8px)", duration: 1.2, stagger: 0.12, ease: "power3.out", delay: 0.4 });
  gsap.from(".scroll-hint", { opacity: 0, duration: 1, delay: 1.6 });
}

function buildScroll() {
  const S = Ring.state;
  const pin = (trigger, length) => ({ trigger, start: "top top", end: `+=${length}`, pin: true, scrub: 1, anticipatePin: 1 });

  // intro fades as the ring rises
  gsap.to("#intro .stage > *", {
    opacity: 0, y: -40, stagger: 0.05, ease: "none",
    scrollTrigger: { trigger: "#intro", start: "top top", end: "bottom top", scrub: true },
  });

  // ---- ring ----
  const tlRing = gsap.timeline({ scrollTrigger: pin("#ring", "240%") });
  tlRing
    .fromTo(S, { y: -4, scale: 0.7, spin: 0.5 }, { y: 0.35, scale: 1, spin: 1.6, duration: 3, ease: "power2.out" })
    .fromTo(".rl1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 }, 1.6)
    .to(".rl1", { opacity: 0, y: -30, duration: 1 }, 3.2)
    .fromTo(".rl2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 }, 3.6)
    .to(S, { tilt: -0.2, spin: 0.6, duration: 2 }, 3.6)
    .to(".rl2", { opacity: 0, y: -30, duration: 1 }, 5.2)
    .fromTo(".rl3", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 }, 5.6)
    .to(S, { glow: 1, duration: 1.5 }, 5.6)
    .to(".rl3", { opacity: 0, y: -30, duration: 1 }, 7.4);

  // ---- clues + fly through ----
  const tlStory = gsap.timeline({
    scrollTrigger: {
      ...pin("#story", "520%"),
      onLeave: () => Ring.setRunning(false),
      onEnterBack: () => Ring.setRunning(true),
    },
  });
  gsap.set(".sil-k", { xPercent: -170 });
  gsap.set(".sil-a", { xPercent: 140 });
  tlStory
    .to(S, { y: 3.4, scale: 0.5, spin: 0.9, duration: 1.6, ease: "power2.in" }, 0)
    .to(".story-eyebrow", { opacity: 1, duration: 1 }, 0.5)
    // him
    .to(".sil-k", { xPercent: -64, duration: 2.2, ease: "power2.out" }, 1)
    .fromTo(".clue-k", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1 }, 1.8)
    // her
    .to(".sil-a", { xPercent: 34, duration: 2.2, ease: "power2.out" }, 3)
    .fromTo(".clue-a", { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 1 }, 3.8)
    .to([".clue-k", ".clue-a", ".story-eyebrow"], { opacity: 0, duration: 1 }, 5.6)
    // who?
    .fromTo(".who", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1 }, 6.2)
    .to(".sil-k", { xPercent: -56, duration: 2 }, 6.4)
    .to(".sil-a", { xPercent: 8, duration: 2 }, 6.4)
    .to(".who", { opacity: 0, duration: 1 }, 8.2)
    // the ring descends over them
    .fromTo(S, { y: 3.4 }, { y: 0.95, scale: 0.55, tilt: 0.3, spin: 2.2, glow: 0.6, duration: 2, ease: "power2.out", immediateRender: false }, 8.4)
    .fromTo(".question", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 9.4)
    .to(".sils", { opacity: 0, y: 60, duration: 1.5 }, 10.4)
    .to(".question", { opacity: 0, duration: 1 }, 11.4)
    .to(S, { y: 0, scale: 1, spin: 0.2, face: 1, tilt: 0, glow: 1, duration: 2, ease: "power2.inOut" }, 11.4)
    // through the ring
    .to(S, { z: 6.8, dust: 0, duration: 3, ease: "power3.in" }, 13.4)
    .fromTo(".flash", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(80% at 50% 50%)", duration: 1.4, ease: "power2.in" }, 15);

  // ---- reveal ----
  gsap.set(".toon", { xPercent: -50 });
  let burstDone = false;
  const tlReveal = gsap.timeline({ scrollTrigger: pin("#reveal", "320%") });
  tlReveal
    .fromTo(".halo", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 2 }, 0)
    .fromTo(".toon", { yPercent: 35, scale: 0.75, opacity: 0, filter: "blur(16px) drop-shadow(0 12px 20px rgba(120,70,80,.25))" },
      { yPercent: 0, scale: 1, opacity: 1, filter: "blur(0px) drop-shadow(0 12px 20px rgba(120,70,80,.25))", duration: 2.4, ease: "power3.out" }, 0)
    .to(".heart", { scale: 1, y: -10, duration: 0.8, ease: "back.out(3)" }, 2.6)
    .call(() => {
      if (tlReveal.scrollTrigger.direction === 1 && !burstDone) { burstDone = true; burst(true); }
    }, null, 2.9)
    .to(".nm-k", { clipPath: "inset(-20% 0% -20% 0)", duration: 1.6, ease: "power1.inOut" }, 3.4)
    .to(".amp", { opacity: 1, scale: 1, duration: 0.8, ease: "back.out(3)" }, 4.9)
    .to(".nm-a", { clipPath: "inset(-20% 0% -20% 0)", duration: 1.6, ease: "power1.inOut" }, 5.4)
    .fromTo(".tag", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1 }, 7)
    .to({}, { duration: 1.2 });

  // ---- moments: polaroids settle in ----
  $$(".card").forEach((card, i) => {
    const dir = i % 2 ? 1 : -1;
    gsap.fromTo(card,
      { y: 80, rotate: dir * 14, opacity: 0 },
      { y: 0, rotate: dir * -3, opacity: 1, ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 95%", end: "top 55%", scrub: 1 } });
  });

  // ---- date ----
  let dateBurst = false;
  const tlDate = gsap.timeline({ scrollTrigger: pin("#date", "240%") });
  tlDate
    .fromTo(".date-eyebrow", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1 }, 0)
    .fromTo(".save", { opacity: 0, y: 30, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4 }, 0.6)
    .fromTo(".cal", { opacity: 0, rotateX: -100, y: -40 }, { opacity: 1, rotateX: 0, y: 0, duration: 2, ease: "back.out(1.2)" }, 2)
    .fromTo(".cal-day", { scale: 2.4, opacity: 0, filter: "blur(10px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.4, ease: "power3.out" }, 3.4)
    .fromTo(".cal-dow", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 4.4)
    .call(() => {
      if (tlDate.scrollTrigger.direction === 1 && !dateBurst) { dateBurst = true; burst(false); }
    }, null, 4.6)
    .fromTo(".time", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1 }, 5)
    .to({}, { duration: 1 });

  // details fade-up
  gsap.from(".details > *", {
    opacity: 0, y: 30, stagger: 0.12, duration: 0.9, ease: "power2.out",
    scrollTrigger: { trigger: ".details", start: "top 75%" },
  });
}

function buildStatic() {
  document.body.classList.add("static");
  Ring.setRunning(false);
}

/* =========================================================
   Countdown & calendar
   ========================================================= */
function setupDetails() {
  const start = new Date(EVENT.start);
  const end = new Date(start.getTime() + EVENT.durationHours * 3600e3);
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

  $("#hosts").textContent = EVENT.hosts;

  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const details = "Join us as Krishna & Anushka get engaged!";

  $("#gcalBtn").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: EVENT.title, dates: `${fmt(start)}/${fmt(end)}`, details,
  });

  $("#icsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//krishna-anushka//invite//EN", "BEGIN:VEVENT",
      `UID:krishna-anushka-${fmt(start)}@invite`, `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:${EVENT.title}`, `DESCRIPTION:${details}`,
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
document.body.classList.add("loading");
window.scrollTo(0, 0);
makePetals();
setupDetails();

const ready = Promise.all([
  document.fonts ? document.fonts.ready : Promise.resolve(),
  new Promise((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", r))),
]);

ready.then(() => {
  $("#loader").classList.add("done");
  document.body.classList.remove("loading");
  $$(".nm, .foot-names, .save em").forEach((el) => el.classList.add("shine"));

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => { intro(); buildScroll(); });
  mm.add("(prefers-reduced-motion: reduce)", buildStatic);
  ScrollTrigger.refresh();
});
