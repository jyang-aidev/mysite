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
   ANALOG CROSSBAR BACKGROUND
   y = Wx + b computed with current:
   Ohm's law at each crosspoint (I = G * V), Kirchhoff's
   current law down each column (currents add), and the
   bias b as one extra row held at 1.
========================================================= */

const crossCanvas =
  document.getElementById("crossbar");

const crossCtx =
  crossCanvas.getContext("2d");

const CROSS_INPUTS = 6;
const CROSS_OUTPUTS = 6;

const crossHash = n => {

  const s = Math.sin(n * 12.9898) * 43758.5453;

  return s - Math.floor(s);

};

/* rows 0..N-1 hold W, row N holds b */

const crossG = [];

for (let i = 0; i <= CROSS_INPUTS; i++) {

  const row = [];

  for (let j = 0; j < CROSS_OUTPUTS; j++) {

    const g = 0.15 + 0.85 * crossHash(i * 31 + j * 7 + 1);

    row.push(i === CROSS_INPUTS ? g * 0.5 : g);

  }

  crossG.push(row);

}

const crossInput = (i, t) =>
  i === CROSS_INPUTS
    ? 1
    : 0.5 + 0.5 * Math.sin(t * (0.5 + 0.12 * i) + i * 1.7);

const clamp01 = v => Math.min(1, Math.max(0, v));

let crossWidth = 0;
let crossHeight = 0;

function resizeCross() {

  const dpr =
    Math.min(window.devicePixelRatio || 1, 2);

  crossWidth = window.innerWidth;
  crossHeight = window.innerHeight;

  crossCanvas.width = crossWidth * dpr;
  crossCanvas.height = crossHeight * dpr;

  crossCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

function drawCross(t) {

  const N = CROSS_INPUTS;
  const M = CROSS_OUTPUTS;

  const navHeight = 80;
  const availableHeight = crossHeight - navHeight;

  const p = Math.min(
    crossWidth / (M + 3.5),
    availableHeight / (N + 4.8),
    110
  );

  const x0 = (crossWidth - (M - 1) * p) / 2;
  const y0 =
    navHeight +
    (availableHeight - (N + 4) * p) / 2 +
    0.9 * p;

  const colX = j => x0 + j * p;
  const rowY = i => y0 + i * p;
  const outY = rowY(N) + 1.1 * p;
  const meter = 1.2 * p;

  const x = [];

  for (let i = 0; i <= N; i++) x.push(crossInput(i, t));

  /* partial[i][j] = current in column j just below row i */

  const partial = [];

  for (let i = 0; i <= N; i++) {

    partial.push(
      crossG[i].map((g, j) =>
        g * x[i] + (i ? partial[i - 1][j] : 0)
      )
    );

  }

  /* remain[i][j] = conductance still ahead of column j in row i */

  const remain = crossG.map(row =>
    row.map((_, j) =>
      row.slice(j).reduce((a, b) => a + b, 0)
    )
  );

  const columnScale = 3.5;

  const rgb =
    document.body.classList.contains("light")
      ? "17, 17, 17"
      : "255, 255, 255";

  const ctx = crossCtx;

  ctx.clearRect(0, 0, crossWidth, crossHeight);

  ctx.lineCap = "butt";
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(${rgb}, 0.16)`;

  ctx.beginPath();

  for (let i = 0; i <= N; i++) {

    ctx.moveTo(x0 - p, rowY(i));
    ctx.lineTo(colX(M - 1), rowY(i));

  }

  for (let j = 0; j < M; j++) {

    ctx.moveTo(colX(j), rowY(0));
    ctx.lineTo(colX(j), outY);

  }

  ctx.stroke();

  const flow = (x1, y1, x2, y2, mag, s0) => {

    if (mag < 0.02) return;

    const dash = 2 + 8 * mag;

    ctx.setLineDash([dash, 12 - dash]);
    ctx.lineDashOffset = s0 - t * 30;
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = `rgba(${rgb}, ${0.25 + 0.6 * mag})`;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

  };

  for (let i = 0; i <= N; i++) {

    for (let j = 0; j < M; j++) {

      flow(
        colX(j) - p, rowY(i),
        colX(j), rowY(i),
        clamp01(x[i] * remain[i][j] / M),
        j * p
      );

    }

  }

  for (let j = 0; j < M; j++) {

    for (let i = 0; i <= N; i++) {

      flow(
        colX(j), rowY(i),
        colX(j), i === N ? outY : rowY(i + 1),
        clamp01(partial[i][j] / columnScale),
        i * p
      );

    }

  }

  ctx.setLineDash([]);

  for (let i = 0; i <= N; i++) {

    ctx.fillStyle = `rgba(${rgb}, ${0.3 + 0.6 * x[i]})`;

    ctx.beginPath();
    ctx.arc(x0 - p, rowY(i), 3 + 3 * x[i], 0, Math.PI * 2);
    ctx.fill();

    for (let j = 0; j < M; j++) {

      const g = crossG[i][j];

      ctx.fillStyle =
        `rgba(${rgb}, ${0.25 + 0.65 * g * x[i]})`;

      ctx.beginPath();
      ctx.arc(colX(j), rowY(i), 2.5 + 3.5 * g, 0, Math.PI * 2);
      ctx.fill();

    }

  }

  for (let j = 0; j < M; j++) {

    const len = clamp01(partial[N][j] / columnScale) * meter;

    ctx.fillStyle = `rgba(${rgb}, 0.12)`;
    ctx.fillRect(colX(j) - 3, outY, 6, meter);

    ctx.fillStyle = `rgba(${rgb}, 0.6)`;
    ctx.fillRect(colX(j) - 3, outY, 6, len);

    ctx.fillStyle = `rgba(${rgb}, 0.9)`;

    ctx.beginPath();
    ctx.arc(colX(j), outY + len, 4, 0, Math.PI * 2);
    ctx.fill();

  }

  ctx.fillStyle = `rgba(${rgb}, 0.65)`;
  ctx.font = "600 14px ui-monospace, Consolas, monospace";
  ctx.textBaseline = "middle";

  ctx.textAlign = "center";
  ctx.fillText("x", x0 - p, rowY(0) - 0.6 * p);
  ctx.fillText("W", x0 + (M - 1) * p / 2, rowY(0) - 0.6 * p);

  ctx.textAlign = "right";
  ctx.fillText("y", x0 - 0.5 * p, outY + meter / 2);

  ctx.textAlign = "left";
  ctx.fillText("b", colX(M - 1) + 0.6 * p, rowY(N));

}

resizeCross();

const reducedMotion =
  window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

if (reducedMotion) {

  drawCross(4);

  window.addEventListener("resize", () => {

    resizeCross();

    drawCross(4);

  });

} else {

  window.addEventListener("resize", resizeCross);

  let crossTime = 0;
  let crossLast = performance.now();

  const crossFrame = now => {

    crossTime += Math.min(now - crossLast, 50) / 1000;

    crossLast = now;

    drawCross(crossTime);

    requestAnimationFrame(crossFrame);

  };

  requestAnimationFrame(crossFrame);

}
