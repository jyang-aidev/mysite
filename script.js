/* =========================================================
   MOBILE MENU
========================================================= */

const menuToggle =
  document.getElementById("menuToggle");

const navLinks =
  document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {

  navLinks.classList.toggle("open");

});


/* Close menu after clicking a link */

document
  .querySelectorAll(".nav-links a")
  .forEach(link => {

    link.addEventListener("click", () => {

      navLinks.classList.remove("open");

    });

  });


/* =========================================================
   DARK / LIGHT MODE
========================================================= */

const themeToggle =
  document.getElementById("themeToggle");

const savedTheme =
  localStorage.getItem("theme");

if (savedTheme === "light") {

  document.body.classList.add("light");

  themeToggle.textContent = "☀";

}

themeToggle.addEventListener("click", () => {

  document.body.classList.toggle("light");

  const isLight =
    document.body.classList.contains("light");

  localStorage.setItem(
    "theme",
    isLight ? "light" : "dark"
  );

  themeToggle.textContent =
    isLight ? "☀" : "☾";

});


/* =========================================================
   CURRENT YEAR
========================================================= */

document.getElementById("year")
  .textContent =
  new Date().getFullYear();


/* =========================================================
   SIMPLE SCROLL REVEAL
========================================================= */

const observer =
  new IntersectionObserver(

    entries => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add(
            "visible"
          );

        }

      });

    },

    {
      threshold: 0.12
    }

  );


document
  .querySelectorAll(
    ".section, .project-card, .timeline-item, .highlight"
  )
  .forEach(element => {

    element.classList.add("reveal");

    observer.observe(element);

  });


/* =========================================================
   PROJECT CARD INTERACTION
========================================================= */

document
  .querySelectorAll(".project-card")
  .forEach(card => {

    card.addEventListener(
      "mousemove",
      event => {

        const rect =
          card.getBoundingClientRect();

        const x =
          event.clientX - rect.left;

        const y =
          event.clientY - rect.top;

        const rotateX =
          ((y / rect.height) - 0.5) * -3;

        const rotateY =
          ((x / rect.width) - 0.5) * 3;

        card.style.transform =
          `perspective(800px)
           rotateX(${rotateX}deg)
           rotateY(${rotateY}deg)
           translateY(-6px)`;

      }
    );

    card.addEventListener(
      "mouseleave",
      () => {

        card.style.transform = "";

      }
    );

  });

/* =========================================================
   FALCON 9 FIRST-STAGE RETURN BACKGROUND
   A simplified side view of one mission, looping:
   liftoff, stage separation, flip, boostback burn, grid-fin
   descent, entry burn, landing burn, and touchdown.

   The motion follows Newton's third law: every burn pushes
   gas one way and the rocket the other way. Altitude and
   speed readouts are illustrative, not real telemetry.
========================================================= */

const bgCanvas = document.getElementById("backdrop");
const bgCtx = bgCanvas.getContext("2d");

/* timeline in seconds */

const T_LIFTOFF = 1.5;
const T_MECO = 7;
const T_SEP = 7.5;
const T_FLIP1 = 7.8;
const T_BOOST = 9.3;
const T_FLIP2 = 10.6;
const T_APEX = 11;
const T_FINS = 12.3;
const T_LAND = 24;
const T_CYCLE = 27;

const TAU_ENTRY = [0.3, 0.42];
const TAU_LANDING_BURN = 0.65;
const T_LEGS = 22.4;

const PHASES = [
  [0, "READY FOR LAUNCH"],
  [T_LIFTOFF, "LIFTOFF"],
  [4.5, "ASCENT"],
  [T_MECO, "MAIN ENGINE CUTOFF"],
  [T_SEP, "STAGE SEPARATION"],
  [T_FLIP1, "FLIP MANEUVER"],
  [T_BOOST, "BOOSTBACK BURN"],
  [T_FLIP2, "FLIP TO ENGINES-FIRST"],
  [T_FINS, "GRID FINS DEPLOY"],
  [14.9, "ENTRY BURN"],
  [16.6, "FALLING BACK TO EARTH"],
  [19.45, "LANDING BURN"],
  [T_LEGS, "LEGS DEPLOY"],
  [T_LAND, "TOUCHDOWN"]
];

const bgClamp = v => Math.min(1, Math.max(0, v));
const bgLerp = (a, b, u) => a + (b - a) * u;
const bgSmooth = u => bgClamp(u) * bgClamp(u) * (3 - 2 * bgClamp(u));

/* cubic Bezier path, sampled so position follows arc length */

function bgPath(p0, p1, p2, p3) {

  const pts = [];
  const cum = [0];

  for (let i = 0; i <= 60; i++) {

    const u = i / 60;
    const v = 1 - u;

    pts.push({
      x: v * v * v * p0.x + 3 * v * v * u * p1.x +
         3 * v * u * u * p2.x + u * u * u * p3.x,
      y: v * v * v * p0.y + 3 * v * v * u * p1.y +
         3 * v * u * u * p2.y + u * u * u * p3.y
    });

    if (i) {
      cum.push(
        cum[i - 1] +
        Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
      );
    }

  }

  return { pts, cum };

}

function bgPathAt(path, f) {

  const target = bgClamp(f) * path.cum[60];

  let i = 1;

  while (i < 60 && path.cum[i] < target) i++;

  const a = path.pts[i - 1];
  const b = path.pts[i];
  const u =
    (target - path.cum[i - 1]) /
    ((path.cum[i] - path.cum[i - 1]) || 1);

  return {
    x: bgLerp(a.x, b.x, u),
    y: bgLerp(a.y, b.y, u),
    angle: Math.atan2(b.y - a.y, b.x - a.x)
  };

}

let bgW = 0;
let bgH = 0;
let bg = null;

function resizeBg() {

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  bgW = window.innerWidth;
  bgH = window.innerHeight;

  bgCanvas.width = bgW * dpr;
  bgCanvas.height = bgH * dpr;

  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  /* layout */

  const gY = bgH * 0.9;
  const yA = Math.max(110, bgH * 0.14);
  const dh = gY - yA;
  const L = Math.min(80, Math.max(44, bgH * 0.09));
  const PX = bgW * 0.22;
  const LX = bgW * 0.62;

  const start = { x: PX, y: gY - 0.6 * L };
  const sep = { x: PX + 0.3 * bgW, y: gY - 0.78 * dh };
  const apex = { x: sep.x + 0.14 * bgW, y: yA };
  const end = { x: LX, y: gY - 0.62 * L };

  bg = {
    gY, dh, L, PX, LX, apex,

    a1: bgPath(
      start,
      { x: PX + 0.01 * bgW, y: gY - 0.4 * dh },
      { x: PX + 0.14 * bgW, y: gY - 0.62 * dh },
      sep
    ),

    a2: bgPath(
      sep,
      { x: sep.x + 0.07 * bgW, y: sep.y - 0.08 * dh },
      { x: apex.x - 0.06 * bgW, y: apex.y },
      apex
    ),

    a3: bgPath(
      apex,
      { x: apex.x + 0.05 * bgW, y: apex.y + 0.04 * dh },
      { x: LX, y: gY - 0.55 * dh },
      end
    )
  };

}

/* where the first stage is, how it points, what it is doing */

function bgRocket(t) {

  const D = T_LAND - T_APEX;

  let p;
  let flame = 0;
  let tau = -1;

  if (t < T_LIFTOFF) {

    p = bgPathAt(bg.a1, 0);

    flame = bgClamp((t - (T_LIFTOFF - 0.4)) / 0.4);

  } else if (t < T_SEP) {

    const u = (t - T_LIFTOFF) / (T_SEP - T_LIFTOFF);

    p = bgPathAt(bg.a1, Math.pow(u, 1.8));

    flame = t < T_MECO ? 1 : 1 - bgSmooth((t - T_MECO) / 0.2);

  } else if (t < T_APEX) {

    const u = (t - T_SEP) / (T_APEX - T_SEP);

    p = bgPathAt(bg.a2, 1 - Math.pow(1 - u, 1.7));

    if (t > T_BOOST && t < T_FLIP2 - 0.1) {
      flame = 0.5 * Math.sin(Math.PI * (t - T_BOOST) / (T_FLIP2 - 0.1 - T_BOOST));
    }

  } else {

    tau = bgClamp((t - T_APEX) / D);

    let s;

    if (tau < TAU_LANDING_BURN) {

      const u = tau / TAU_LANDING_BURN;

      s = 1.12 * u * u - 0.4 * u * u * u;

    } else {

      const u = (tau - TAU_LANDING_BURN) / (1 - TAU_LANDING_BURN);

      s = 0.72 + 0.28 * (1 - (1 - u) * (1 - u));

      flame = t < T_LAND ? 0.9 - 0.45 * u : 0;

    }

    p = bgPathAt(bg.a3, s);

    if (tau > TAU_ENTRY[0] && tau < TAU_ENTRY[1]) {
      flame = 0.55 * Math.sin(
        Math.PI * (tau - TAU_ENTRY[0]) / (TAU_ENTRY[1] - TAU_ENTRY[0])
      );
    }

  }

  /* attitude: along the path going up, flipped around to point
     engines-first (nose opposite to the motion) coming down */

  const sepAngle = bgPathAt(bg.a1, 1).angle;
  const boostAngle = sepAngle + Math.PI;
  const retro = p.angle + Math.PI;

  let angle;

  if (t < T_FLIP1) {

    angle = p.angle;

  } else if (t < T_BOOST) {

    angle = sepAngle + Math.PI * bgSmooth((t - T_FLIP1) / (T_BOOST - T_FLIP1));

  } else if (t < T_FLIP2) {

    angle = boostAngle;

  } else {

    const turn =
      (((retro - boostAngle) % (2 * Math.PI)) + 2 * Math.PI) %
      (2 * Math.PI);

    angle = boostAngle + turn * bgSmooth((t - T_FLIP2) / 1.6);

  }

  return {
    x: p.x,
    y: p.y,
    angle,
    flame,
    stack: t < T_SEP,
    fins: bgSmooth((t - T_FINS) / 0.8),
    legs: bgSmooth((t - T_LEGS) / 0.9),
    tau
  };

}

/* illustrative speed in m/s */

function bgSpeed(t) {

  if (t < T_LIFTOFF || t >= T_LAND) return 0;

  if (t < T_SEP) {
    return 2300 * Math.pow((t - T_LIFTOFF) / (T_SEP - T_LIFTOFF), 0.8);
  }

  if (t < T_APEX) {
    return bgLerp(2300, 900, bgSmooth((t - T_SEP) / (T_APEX - T_SEP)));
  }

  const tau = (t - T_APEX) / (T_LAND - T_APEX);

  const keys = [[0, 900], [0.3, 1500], [0.42, 600], [0.65, 200], [1, 0]];

  for (let i = 1; i < keys.length; i++) {

    if (tau <= keys[i][0]) {

      return bgLerp(
        keys[i - 1][1],
        keys[i][1],
        bgSmooth((tau - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))
      );

    }

  }

  return 0;

}

function bgDrawRocket(ctx, r, t, rgb, fill, alpha) {

  const L = bg.L;
  const w = L * 0.11;

  ctx.save();

  ctx.translate(r.x, r.y);
  ctx.rotate(r.angle);

  if (r.flame > 0.02) {

    const len = L * (0.3 + 0.9 * r.flame) * (0.85 + 0.15 * Math.sin(t * 45));
    const x0 = -L / 2 - 0.07 * L;

    ctx.fillStyle = `rgba(${rgb}, ${0.5 * alpha})`;

    ctx.beginPath();
    ctx.moveTo(x0, -w * 0.5);
    ctx.lineTo(x0 - len, 0);
    ctx.lineTo(x0, w * 0.5);
    ctx.fill();

    ctx.fillStyle = `rgba(${rgb}, ${0.8 * alpha})`;

    ctx.beginPath();
    ctx.moveTo(x0, -w * 0.25);
    ctx.lineTo(x0 - len * 0.55, 0);
    ctx.lineTo(x0, w * 0.25);
    ctx.fill();

  }

  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.strokeStyle = `rgba(${rgb}, ${0.8 * alpha})`;
  ctx.fillStyle = `rgba(${fill}, 0.9)`;

  ctx.beginPath();
  ctx.rect(-L / 2, -w / 2, L, w);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-L / 2, -w * 0.35);
  ctx.lineTo(-L / 2 - 0.07 * L, -w * 0.5);
  ctx.lineTo(-L / 2 - 0.07 * L, w * 0.5);
  ctx.lineTo(-L / 2, w * 0.35);
  ctx.stroke();

  if (r.stack) {

    const x1 = L / 2 + 0.03 * L;
    const x2 = x1 + 0.5 * L;

    ctx.beginPath();
    ctx.rect(x1, -w * 0.45, x2 - x1, w * 0.9);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, -w * 0.45);
    ctx.quadraticCurveTo(x2 + 0.15 * L, -w * 0.4, x2 + 0.24 * L, 0);
    ctx.quadraticCurveTo(x2 + 0.15 * L, w * 0.4, x2, w * 0.45);
    ctx.fill();
    ctx.stroke();

  }

  if (r.fins > 0.02) {

    const f = r.fins * w * 0.9;
    const x = L / 2 - 0.07 * L;

    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x, -w / 2);
    ctx.lineTo(x, -w / 2 - f);
    ctx.moveTo(x, w / 2);
    ctx.lineTo(x, w / 2 + f);
    ctx.stroke();

  }

  if (r.legs > 0.02) {

    const out = 0.28 * L * r.legs;
    const back = 0.12 * L * r.legs;

    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-L / 2 + 0.08 * L, -w / 2);
    ctx.lineTo(-L / 2 - back, -w / 2 - out);
    ctx.moveTo(-L / 2 + 0.08 * L, w / 2);
    ctx.lineTo(-L / 2 - back, w / 2 + out);
    ctx.stroke();

  }

  ctx.restore();

}

function bgDust(ctx, x, age, rgb, alpha) {

  if (age < 0 || age > 2) return;

  const k = 1 - age / 2;

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = `rgba(${rgb}, ${0.45 * k * alpha})`;

  ctx.beginPath();
  ctx.ellipse(
    x, bg.gY,
    bg.L * (0.6 + 1.6 * age),
    3 + 7 * age,
    0, 0, Math.PI * 2
  );
  ctx.stroke();

}

function drawBg(t) {

  const g = bg;
  const m = t % T_CYCLE;
  const ctx = bgCtx;

  const rgb =
    document.body.classList.contains("light")
      ? "17, 17, 17"
      : "255, 255, 255";

  const fill =
    document.body.classList.contains("light")
      ? "247, 247, 247"
      : "10, 10, 10";

  const alpha =
    bgSmooth(m / 0.8) * (1 - bgSmooth((m - (T_CYCLE - 1.5)) / 1.5));

  ctx.clearRect(0, 0, bgW, bgH);

  /* ground, pads, labels */

  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${rgb}, 0.18)`;

  ctx.beginPath();
  ctx.moveTo(0, g.gY);
  ctx.lineTo(bgW, g.gY);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${rgb}, 0.4)`;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(g.PX - g.L * 0.7, g.gY);
  ctx.lineTo(g.PX + g.L * 0.7, g.gY);
  ctx.stroke();

  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.ellipse(g.LX, g.gY, g.L * 0.9, 5, 0, 0, Math.PI * 2);
  ctx.moveTo(g.LX - g.L * 0.45, g.gY - 3);
  ctx.lineTo(g.LX + g.L * 0.45, g.gY + 3);
  ctx.moveTo(g.LX - g.L * 0.45, g.gY + 3);
  ctx.lineTo(g.LX + g.L * 0.45, g.gY - 3);
  ctx.stroke();

  ctx.fillStyle = `rgba(${rgb}, 0.45)`;
  ctx.font = "600 11px ui-monospace, Consolas, monospace";
  ctx.textBaseline = "top";
  ctx.textAlign = "center";

  ctx.fillText("LAUNCH PAD", g.PX, g.gY + 14);
  ctx.fillText("LANDING ZONE", g.LX, g.gY + 14);

  /* path flown so far */

  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = `rgba(${rgb}, ${0.3 * alpha})`;

  ctx.beginPath();

  for (let s = T_LIFTOFF; s < m; s += 0.15) {

    const q = bgRocket(s);

    if (s === T_LIFTOFF) ctx.moveTo(q.x, q.y);
    else ctx.lineTo(q.x, q.y);

  }

  const r = bgRocket(m);

  ctx.lineTo(r.x, r.y);
  ctx.stroke();
  ctx.setLineDash([]);

  /* dust at liftoff and touchdown */

  bgDust(ctx, g.PX, m - T_LIFTOFF, rgb, alpha);
  bgDust(ctx, g.LX, m - T_LAND, rgb, alpha);

  /* second stage flies on and fades */

  if (m > T_SEP && m < T_SEP + 4.2) {

    const d = m - T_SEP;
    const a = bgPathAt(g.a1, 1);
    const dx = Math.cos(a.angle);
    const dy = Math.sin(a.angle);
    const off = 0.95 * g.L + bgW * (0.08 * d + 0.03 * d * d);

    bgDrawRocket(
      ctx,
      {
        x: a.x + dx * off,
        y: a.y + dy * off,
        angle: a.angle,
        flame: 0.7,
        stack: false,
        fins: 0,
        legs: 0
      },
      m, rgb, fill, alpha * (1 - d / 4.2) * 0.8
    );

  }

  bgDrawRocket(ctx, r, m, rgb, fill, alpha);

  /* readout beside the rocket */

  let phase = PHASES[0][1];

  for (const [pt, name] of PHASES) if (m >= pt) phase = name;

  const hFrac = bgClamp((g.gY - 0.62 * g.L - r.y) / g.dh);
  const alt = 100 * Math.pow(hFrac, 2.9);

  const altText =
    alt >= 10 ? `${Math.round(alt)} km`
    : alt >= 1 ? `${alt.toFixed(1)} km`
    : `${Math.round(alt * 1000)} m`;

  const onLeft = r.x > bgW * 0.55;
  const tx = r.x + (onLeft ? -1 : 1) * (g.L * 0.5 + 24);

  ctx.textAlign = onLeft ? "right" : "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = `rgba(${rgb}, ${0.75 * alpha})`;
  ctx.font = "600 12px ui-monospace, Consolas, monospace";
  ctx.fillText(phase, tx, r.y - 2);

  ctx.fillStyle = `rgba(${rgb}, ${0.5 * alpha})`;
  ctx.font = "500 11px ui-monospace, Consolas, monospace";
  ctx.fillText(
    `ALT ${altText} · ${Math.round(bgSpeed(m))} m/s`,
    tx, r.y + 14
  );

}

resizeBg();

const reducedMotion =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reducedMotion) {

  drawBg(18);

  window.addEventListener("resize", () => {

    resizeBg();

    drawBg(18);

  });

} else {

  window.addEventListener("resize", resizeBg);

  let bgTime = 0;
  let bgLast = performance.now();

  const bgFrame = now => {

    bgTime += Math.min(now - bgLast, 50) / 1000;

    bgLast = now;

    drawBg(bgTime);

    requestAnimationFrame(bgFrame);

  };

  requestAnimationFrame(bgFrame);

}
