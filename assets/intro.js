/* InteractUp cinematic brand intro. Standalone: shares the site's bundled GSAP, touches nothing else. */
import { n as gsap } from "./gsap-BZVPcu9T.js";

const root = document.documentElement;
const el = document.getElementById("iu-intro");
const REVEAL_AT = 3.05;           // seconds on the intro clock when the reveal begins
const FAILSAFE_MS = 7000;

function finish() {
  if (finish.done) return; finish.done = true;
  try { gsap.globalTimeline.paused(false); } catch (e) {}
  root.classList.remove("iu-intro");
  window.removeEventListener("wheel", block, true);
  window.removeEventListener("touchmove", block, true);
  window.removeEventListener("keydown", keyBlock, true);
  el && el.remove();
  window.dispatchEvent(new Event("interactup:intro-complete"));
}
function block(e) { e.preventDefault(); e.stopImmediatePropagation(); }
function keyBlock(e) {
  if (e.key === "Escape" || e.key === "Enter") { skip(); return; }
  if ([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) block(e);
}

let skip = () => {};

function run() {
  if (!el || !root.classList.contains("iu-intro")) return;
  window.scrollTo(0, 0);
  window.addEventListener("wheel", block, { capture: true, passive: false });
  window.addEventListener("touchmove", block, { capture: true, passive: false });
  window.addEventListener("keydown", keyBlock, true);
  setTimeout(finish, FAILSAFE_MS);

  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  const logo = $(".iu-logo"), glow = $(".iu-glow"), ring = $(".iu-ring circle");
  const pA = $("#iu-bubA"), pB = $("#iu-bubB");
  const letters = $$(".iu-l"), dots = $$(".iu-dot");
  const vw = Math.min(innerWidth, 900);

  // Energy comet + trail (follows the bubble outlines as they are traced)
  const comet = $$(".iu-comet circle");
  const place = (path, p) => {
    const len = path.getTotalLength();
    const m = path.ownerSVGElement.getScreenCTM();
    const host = el.getBoundingClientRect();
    comet.forEach((c, i) => {
      const q = Math.max(0, Math.min(1, p - i * 0.018));
      const pt = path.getPointAtLength(q * len);
      c.style.opacity = p <= 0 || p >= 1.02 ? 0 : (1 - i / comet.length) * (i === 0 ? 1 : 0.7);
      c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y);
    });
  };

  // Ambient particles drifting upward (the "Up" in InteractUp)
  const colors = ["#ea580c", "#141311", "#c2410c", "#ea580c"];
  const sparks = Array.from({ length: vw < 600 ? 14 : 22 }, (_, i) => {
    const s = document.createElement("i"); s.className = "iu-spark";
    const sz = 2 + Math.random() * 4; s.style.width = s.style.height = sz + "px";
    s.style.background = colors[i % 4]; s.style.boxShadow = `0 0 ${sz * 3}px ${colors[i % 4]}`;
    $(".iu-stage").appendChild(s); return s;
  });

  gsap.set(pA, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(pB, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(ring, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.8, rotation: -90, transformOrigin: "50% 50%" });
  gsap.set(dots, { scale: 0 });
  gsap.set(letters, { yPercent: 150, filter: "blur(10px)", skewX: -14 });
  gsap.set("#iu-pbase", { scaleX: 0, transformOrigin: "50% 50%" });
  gsap.set("#iu-pstem", { scaleY: 0, transformOrigin: "50% 100%" });
  gsap.set("#iu-pcap", { y: -26, opacity: 0 });
  gsap.set("#iu-pmic", { scale: 0, rotation: -60, transformOrigin: "50% 50%" });
  gsap.set(".iu-skip", { opacity: 0 });
  gsap.set(logo, { visibility: "visible" });
  sparks.forEach((s) => { s.style.transform = `translate(${(Math.random() - 0.5) * vw * 0.9}px, ${120 + Math.random() * 200}px)`; });

  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
  tl.time(0);

  // STAGE 1 — ignition: glow blooms, orbit ring draws
  tl.to(glow, { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" }, 0)
    .fromTo(glow, { scale: 0.4 }, { scale: 1, duration: 1.4, ease: "power2.out" }, 0)
    .to(ring, { strokeDashoffset: 0, rotation: 270, duration: 1.3, ease: "power2.inOut" }, 0.1)
    .to(".iu-skip", { opacity: 1, duration: 0.4 }, 0.6)
    .to(sparks, { opacity: () => 0.4 + Math.random() * 0.6, y: () => -(80 + Math.random() * 260), duration: () => 1.6 + Math.random() * 1.4,
      ease: "power1.out", stagger: { each: 0.05 } }, 0.2)
    .to(sparks, { opacity: 0, duration: 0.5, stagger: 0.03 }, 2.2);

  // STAGE 2 — the conversation is drawn: a light-comet traces each speech bubble
  const cp = { p: 0 };
  tl.to(pB, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut" }, 0.2)
    .to(cp, { p: 1.02, duration: 0.85, ease: "power2.inOut", onUpdate: () => place(pB, cp.p) }, 0.2)
    .add(() => { cp.p = 0; }, 1.05)
    .to(pA, { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, 0.5)
    .to(cp, { p: 1.02, duration: 1.0, ease: "power2.inOut", onUpdate: () => place(pA, cp.p) }, 0.5)
    .to("#iu-fillB", { fillOpacity: 0.95, duration: 0.5, ease: "power2.out" }, 1.15)
    .to("#iu-fillA", { fillOpacity: 1, duration: 0.5, ease: "power2.out" }, 1.3);

  // STAGE 3 — the "typing" dots pop in, then pulse like someone about to speak
  tl.to(dots, { scale: 1, duration: 0.45, ease: "back.out(3)", stagger: 0.1 }, 1.35)
    .to(dots, { y: -7, duration: 0.2, ease: "sine.inOut", stagger: 0.07, yoyo: true, repeat: 1 }, 1.95);

  // STAGE 4 — the podium "I" is built: base, column, cap, then the microphone ignites
  tl.to("#iu-pbase", { scaleX: 1, duration: 0.35, ease: "power3.out" }, 1.45)
    .to("#iu-pstem", { scaleY: 1, duration: 0.4, ease: "power3.out" }, 1.6)
    .to("#iu-pcap", { y: 0, opacity: 1, duration: 0.35, ease: "bounce.out" }, 1.85)
    .to("#iu-pmic", { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(3)" }, 2.0);

  // STAGE 5 — wordmark rises out of masks, letter by letter; "UP" lands with weight
  const nter = letters.filter((l) => !l.classList.contains("up"));
  const up = letters.filter((l) => l.classList.contains("up"));
  tl.to(nter, { yPercent: 0, filter: "blur(0px)", skewX: 0, duration: 0.62, ease: "power4.out", stagger: 0.055 }, 1.95)
    .to(up, { yPercent: 0, filter: "blur(0px)", skewX: 0, duration: 0.55, ease: "expo.out", stagger: 0.09 }, 2.3)
    .fromTo(up, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "power4.out", stagger: 0.09, transformOrigin: "50% 100%" }, 2.3);

  // STAGE 6 — payoff: light sweep across the finished mark + a confident settle
  tl.fromTo(".iu-sweep", { x: "-120%", opacity: 0 },
      { x: () => el.querySelector(".iu-logo").offsetWidth * 4.2 + "px", opacity: 1, duration: 0.7, ease: "power2.inOut" }, 2.35)
    .to(".iu-sweep", { opacity: 0, duration: 0.15 }, 2.95)
    .fromTo(logo, { scale: 1 }, { scale: 1.045, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, 2.55)
    .to(glow, { scale: 1.25, duration: 0.5, ease: "power2.out" }, 2.5);

  // STAGE 7 — reveal: logo surges toward camera, the stage splits along a lime seam to expose the site
  tl.addLabel("reveal", REVEAL_AT)
    .to(logo, { scale: 1.22, opacity: 0, duration: 0.4, ease: "power2.in" }, REVEAL_AT)
    .to(".iu-skip, .iu-glow, .iu-spark", { opacity: 0, duration: 0.2 }, REVEAL_AT)
    .set(".iu-seam", { opacity: 1 }, REVEAL_AT + 0.1)
    .to(".iu-seam", { scaleX: 1, duration: 0.25, ease: "expo.out" }, REVEAL_AT + 0.1)
    .add(() => gsap.globalTimeline.paused(false), REVEAL_AT + 0.3)   // site hero animations begin as the curtain opens
    .to(".iu-panel.top", { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, REVEAL_AT + 0.35)
    .to(".iu-panel.bot", { yPercent: 100, duration: 0.75, ease: "power4.inOut" }, REVEAL_AT + 0.35)
    .to(".iu-seam", { opacity: 0, duration: 0.3 }, REVEAL_AT + 0.55)
    .add(finish, REVEAL_AT + 1.1);

  // Drive the intro on our own clock (independent of the paused global timeline)
  let last = performance.now(), t = 0, speed = 1;
  const tick = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt * speed;
    tl.time(Math.min(t, tl.duration()));
    if (finish.done || t >= tl.duration()) gsap.ticker.remove(tick);
  };
  // Hold the site's own GSAP animations (hero entrance etc.) until the reveal so they play on screen.
  // (Paused only after every initial state above has been applied.)
  gsap.globalTimeline.paused(true);
  tl.time(0);
  gsap.ticker.add(tick);

  skip = () => { if (t < REVEAL_AT - 0.1) { t = REVEAL_AT - 0.1; } speed = 1.6; };
  el.addEventListener("click", skip);
  el.querySelector(".iu-skip").addEventListener("click", (e) => { e.stopPropagation(); skip(); });

  // Remember so it never replays on in-site navigation / reload in this session
  try { sessionStorage.setItem("iu-intro-seen", "1"); } catch (e) {}
}

try { run(); } catch (err) { console.error("[intro]", err); finish(); }
