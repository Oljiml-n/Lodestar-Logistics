/* iso-scene.js
 * A tiny isometric engine that draws boxes as SVG, plus the container-yard scene.
 * Usage:  import { mountIsoScene } from "./iso-scene.js";
 *         mountIsoScene(document.querySelector(".iso"));
 */

/* ---------- 1. The engine ---------- */
/* s = scale. x/y/z are grid units; w/d/h = width/depth/height. */
function createEngine(s) {
  const items = [];                      // each item: [sortKey, svgString]
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;   // bounds, used for the viewBox

  /* project a 3D grid point onto the 2D screen */
  function P(x, y, z) {
    const a = (x - y) * 0.866 * s;
    const b = (x + y) * 0.5 * s - z * s;
    if (a < x0) x0 = a;
    if (a > x1) x1 = a;
    if (b < y0) y0 = b;
    if (b > y1) y1 = b;
    return [a.toFixed(1), b.toFixed(1)];
  }

  function polygon(points, cls) {
    const pts = points.map(p => P(p[0], p[1], p[2]).join(",")).join(" ");
    return `<polygon class="${cls}" points="${pts}"/>`;
  }

  function line(a, b, cls) {
    const p = P(a[0], a[1], a[2]);
    const q = P(b[0], b[1], b[2]);
    return `<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  }

  const api = {
    /* a box with left, right and top faces; rib=1 adds container ribbing.
       c is a colour prefix: "w" white, "g" grey, "o" orange */
    box(x, y, z, w, d, h, c = "w", rib = 0) {
      let svg =
        polygon([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c + "l") +
        polygon([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c + "r") +
        polygon([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c + "t");
      if (rib) {
        const k = Math.max(3, Math.round(w * 3));
        for (let i = 1; i < k; i++) {
          svg += line(
            [x + (w * i) / k, y + d, z + h * 0.07],
            [x + (w * i) / k, y + d, z + h * 0.93],
            "iso-rib"
          );
        }
      }
      items.push([x + w + y + d + z * 0.01, svg]);   // sort key: things further back draw first
      return api;
    },

    /* a rail line at position x, running from y=a to y=b, with sleepers */
    rail(x, a, b) {
      const svg =
        line([x, a, 0], [x, b, 0], "iso-tie") +
        line([x - 0.38, a, 0], [x - 0.38, b, 0], "iso-rail") +
        line([x + 0.38, a, 0], [x + 0.38, b, 0], "iso-rail");
      items.push([-999, svg]);                       // always at the very back
      return api;
    },

    forklift(x, y) {
      return api
        .box(x, y, 0.25, 1.5, 1, 0.5, "o")
        .box(x + 0.1, y + 0.1, 0.75, 0.8, 0.8, 0.8, "o")
        .box(x + 1.5, y + 0.15, 0, 0.12, 0.12, 1.9, "g")
        .box(x + 1.5, y + 0.73, 0, 0.12, 0.12, 1.9, "g")
        .box(x + 1.62, y + 0.2, 0.1, 0.9, 0.1, 0.06, "g")
        .box(x + 1.62, y + 0.7, 0.1, 0.9, 0.1, 0.06, "g")
        .box(x + 0.15, y + 1, 0, 0.45, 0.15, 0.45, "g")
        .box(x + 1, y + 1, 0, 0.45, 0.15, 0.45, "g");
    },

    /* sort back-to-front, wrap each piece in <g class="iso-b"> so it can animate in,
       and size the viewBox to fit everything */
    svg() {
      const pad = s * 0.6;
      items.sort((a, b) => a[0] - b[0]);
      const groups = items
        .map((e, i) => `<g class="iso-b" style="--i:${i}">${e[1]}</g>`)
        .join("");
      const vb = [
        (x0 - pad).toFixed(0),
        (y0 - pad).toFixed(0),
        (x1 - x0 + 2 * pad).toFixed(0),
        (y1 - y0 + 2 * pad).toFixed(0),
      ].join(" ");
      return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${groups}</svg>`;
    },
  };
  return api;
}

/* ---------- 2. A scene: the container yard ---------- */
function container(m, x, y, z, c) {
  return m.box(x, y, z, 2.7, 1.1, 1.1, c || "w", 1);
}

export function buildYard() {
  const m = createEngine(15);
  let seed = 7;
  /* seeded random, so the layout is the same every time */
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let gx = 0; gx < 5; gx++) {
    for (let gy = 0; gy < 6; gy++) {
      if (gx === 2 || rand() < 0.16) continue;       // gx 2 is the aisle for the rail
      const n = 1 + Math.floor(rand() * 3);          // stack height 1-3
      for (let k = 0; k < n; k++) {
        const orange = rand() < 0.05 && k === n - 1;
        container(m, gx * 3.2 + (gx > 2 ? 1.6 : 0), gy * 1.3, k * 1.1, orange ? "o" : "w");
      }
    }
  }

  m.rail(10, -1.5, 9.5);
  for (let j = 0; j < 6; j++) {
    m.box(9.55, j * 1.55, 0.15, 0.9, 1.4, 0.4, j === 0 ? "o" : "g");   // wagons
  }
  m.box(19, 0, 0, 7, 8, 1.4, "w");                    // warehouse block
  m.box(19, 0, 1.4, 7, 8, 0.1, "g");
  m.forklift(15.5, 7.2);

  return m.svg();
}

/* ---------- 3. Mounting + scroll-in animation ---------- */
/* wrapper = element with class "iso" that contains a ".iso-scene" element */
export function mountIsoScene(wrapper, build = buildYard) {
  const scene = wrapper.querySelector(".iso-scene");
  if (!scene) return;

  wrapper.classList.add("iso-ready");   // CSS only hides pieces once JS is running
  scene.innerHTML = build();

  const play = () => wrapper.classList.add("iso-in");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          play();
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(wrapper);
  } else {
    play();
  }
}