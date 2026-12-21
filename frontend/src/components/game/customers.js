// The four pixel customers, drawn from code as 32x32 grids, and their animation frames.
const N = 32;
const OUTLINE = "#2b1d1a";
const MOUTH_DARK = "#5b1f24";
const TONGUE = "#e0707a";
const TEETH = "#ffffff";

// ===== Drawing helpers =====
// Creates an empty 32x32 grid of pixel colours.
const blank = () => Array.from({ length: N }, () => Array(N).fill(null));

// Fills a rectangle of pixels, ignoring any that fall outside the grid.
const rect = (g, x, y, w, h, c) => {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++)
      if (j >= 0 && j < N && i >= 0 && i < N) g[j][i] = c;
};
// Colours a single pixel.
const px = (g, x, y, c) => rect(g, x, y, 1, 1, c);
// Draws the outline of a rectangle.
const box = (g, x, y, w, h, c) => {
  rect(g, x, y, w, 1, c);
  rect(g, x, y + h - 1, w, 1, c);
  rect(g, x, y, 1, h, c);
  rect(g, x + w - 1, y, 1, h, c);
};

// ===== Shared body parts =====
// Draws the shoulders and torso in the given colour.
const body = (g, c) => {
  rect(g, 5, 25, 22, 7, c);
  px(g, 5, 25, null);
  px(g, 26, 25, null);
};

// Draws the head, ears and neck using the skin colours.
const head = (g, s) => {
  rect(g, 10, 7, 12, 15, s.skin);
  rect(g, 9, 9, 14, 11, s.skin);
  rect(g, 11, 22, 10, 1, s.skin);
  px(g, 8, 13, s.skin);
  px(g, 8, 14, s.skin);
  px(g, 23, 13, s.skin);
  px(g, 23, 14, s.skin);
  rect(g, 13, 23, 6, 2, s.shade);
};

// eyesOpen: 1 | 0, mouth: 0 closed | 1 half | 2 open
// Draws brows, eyes, nose, blush and mouth for one animation frame.
const face = (g, s, eyesOpen, mouth) => {
  rect(g, 11, 11, 3, 1, s.brow);
  rect(g, 18, 11, 3, 1, s.brow);
  if (eyesOpen) {
    rect(g, 12, 13, 2, 2, s.eye);
    px(g, 12, 13, "#fff");
    rect(g, 18, 13, 2, 2, s.eye);
    px(g, 18, 13, "#fff");
  } else {
    rect(g, 12, 14, 2, 1, s.eye);
    rect(g, 18, 14, 2, 1, s.eye);
  }
  px(g, 16, 15, s.shade);
  rect(g, 15, 16, 2, 1, s.shade);
  if (s.blush) {
    rect(g, 10, 17, 2, 1, s.blush);
    rect(g, 20, 17, 2, 1, s.blush);
  }
  if (mouth === 0) {
    rect(g, 14, 19, 4, 1, s.lip);
  } else if (mouth === 1) {
    rect(g, 14, 19, 4, 2, MOUTH_DARK);
    rect(g, 15, 20, 2, 1, TONGUE);
  } else {
    rect(g, 14, 18, 4, 3, MOUTH_DARK);
    rect(g, 14, 18, 4, 1, TEETH);
    rect(g, 15, 20, 2, 1, TONGUE);
    px(g, 13, 19, MOUTH_DARK);
    px(g, 18, 19, MOUTH_DARK);
  }
};

// ===== Characters =====
export const CUSTOMERS = [
  {
    id: "arthur", name: "Arthur", role: "Old man", sex: "m", pitch: 0.7, rate: 0.85,
    palette: { skin: "#f2c7a5", shade: "#d49c78", brow: "#ececec", eye: "#2b1d1a", lip: "#8c4a3a" },
    // Draws the old man for one frame.
    draw: (g, s, e, m) => {
      const hair = "#cfcfcf", glasses = "#5a3a1e", gold = "#e0b04a";
      body(g, "#8a5a3b");
      rect(g, 13, 25, 6, 7, "#f4f1e8");
      rect(g, 15, 25, 2, 7, "#8e2b3a");
      [28, 30].forEach((y) => { px(g, 11, y, gold); px(g, 20, y, gold); });
      head(g, s);
      rect(g, 9, 10, 2, 7, hair);
      rect(g, 21, 10, 2, 7, hair);
      px(g, 11, 9, hair);
      px(g, 20, 9, hair);
      px(g, 13, 8, "#fbe2cf");
      px(g, 14, 8, "#fbe2cf");
      rect(g, 14, 9, 5, 1, s.shade);
      face(g, s, e, m);
      rect(g, 10, 11, 4, 1, s.brow);
      rect(g, 18, 11, 4, 1, s.brow);
      box(g, 11, 12, 4, 4, glasses);
      box(g, 17, 12, 4, 4, glasses);
      rect(g, 15, 13, 2, 1, glasses);
      rect(g, 12, 18, 8, 1, "#dadada");
    },
  },
  {
    id: "sophie", name: "Sophie", role: "Young lady", sex: "f", pitch: 1.25, rate: 1.05,
    palette: { skin: "#ffd8bd", shade: "#e8ae8c", brow: "#3b2219", eye: "#2b1d1a", lip: "#c2475a", blush: "#f6a3a6" },
    // Draws the young lady for one frame.
    draw: (g, s, e, m) => {
      const hair = "#3b2219", highlight = "#6a3b2a";
      rect(g, 8, 5, 16, 22, hair);
      rect(g, 10, 4, 12, 1, hair);
      body(g, "#f2b632");
      rect(g, 5, 28, 22, 1, "#dc9a1c");
      rect(g, 5, 30, 22, 1, "#dc9a1c");
      rect(g, 13, 25, 6, 1, s.skin);
      rect(g, 14, 26, 4, 1, s.skin);
      rect(g, 7, 24, 3, 6, hair);
      rect(g, 22, 24, 3, 6, hair);
      head(g, s);
      [[8, 13], [8, 14], [23, 13], [23, 14]].forEach(([x, y]) => px(g, x, y, hair));
      rect(g, 10, 6, 12, 3, hair);
      rect(g, 10, 9, 5, 1, hair);
      rect(g, 9, 9, 1, 9, hair);
      rect(g, 22, 9, 1, 9, hair);
      rect(g, 12, 7, 3, 1, highlight);
      px(g, 18, 6, highlight);
      px(g, 9, 18, "#f2c14e");
      px(g, 22, 18, "#f2c14e");
      face(g, s, e, m);
      px(g, 11, 13, s.eye);
      px(g, 20, 13, s.eye);
    },
  },
  {
    id: "rose", name: "Rose", role: "Old lady", sex: "f", pitch: 1.15, rate: 0.85,
    palette: { skin: "#f3c9ab", shade: "#d8a081", brow: "#cfc8dc", eye: "#2b1d1a", lip: "#b9566a", blush: "#f2b0b3" },
    // Draws the old lady for one frame.
    draw: (g, s, e, m) => {
      const hair = "#ece8f4", curl = "#c4bbd8", glasses = "#b56b6b";
      body(g, "#8f7ac8");
      rect(g, 13, 25, 6, 2, "#fbf7ef");
      rect(g, 14, 27, 4, 1, "#fbf7ef");
      for (let x = 11; x <= 20; x += 2) px(g, x, 28, "#fffdf5");
      px(g, 16, 30, "#f2c14e");
      head(g, s);
      rect(g, 12, 2, 8, 4, hair);
      px(g, 12, 2, null);
      px(g, 19, 2, null);
      rect(g, 10, 5, 12, 1, hair);
      rect(g, 9, 6, 14, 4, hair);
      rect(g, 8, 9, 3, 7, hair);
      rect(g, 21, 9, 3, 7, hair);
      for (let y = 2; y < 16; y++)
        for (let x = 8; x < 24; x++)
          if (g[y][x] === hair && (x + 2 * y) % 5 === 0) g[y][x] = curl;
      face(g, s, e, m);
      box(g, 11, 12, 4, 4, glasses);
      box(g, 17, 12, 4, 4, glasses);
      [[11, 12], [14, 12], [11, 15], [14, 15], [17, 12], [20, 12], [17, 15], [20, 15]]
        .forEach(([x, y]) => px(g, x, y, s.skin));
      rect(g, 15, 13, 2, 1, glasses);
      px(g, 13, 20, s.shade);
      px(g, 18, 20, s.shade);
    },
  },
  {
    id: "leo", name: "Leo", role: "Young man", sex: "m", pitch: 0.95, rate: 1.05,
    palette: { skin: "#c98d63", shade: "#a96f48", brow: "#1f1a17", eye: "#1f1a17", lip: "#7a3b2e" },
    // Draws the young man for one frame.
    draw: (g, s, e, m) => {
      const hair = "#1f1a17", hood = "#23867a";
      body(g, "#2a9d8f");
      rect(g, 9, 23, 14, 3, hood);
      rect(g, 10, 29, 12, 1, hood);
      rect(g, 14, 26, 1, 3, "#f4f1e8");
      rect(g, 17, 26, 1, 3, "#f4f1e8");
      head(g, s);
      rect(g, 9, 5, 14, 4, hair);
      [[10, 4], [12, 3], [13, 4], [16, 3], [17, 4], [19, 3], [20, 4]].forEach(([x, y]) => px(g, x, y, hair));
      rect(g, 9, 9, 2, 3, hair);
      rect(g, 21, 9, 2, 3, hair);
      rect(g, 11, 9, 5, 1, hair);
      px(g, 11, 10, hair);
      px(g, 13, 6, "#3a322d");
      px(g, 17, 6, "#3a322d");
      face(g, s, e, m);
    },
  },
];

// [eyesOpen, mouth, bob]
export const IDLE_FRAMES = [[1, 0, 0], [1, 0, 1], [0, 0, 0]];
export const IDLE_SEQUENCE = [0, 0, 1, 1, 0, 0, 1, 1, 0, 2];
export const TALK_FRAMES = [[1, 0, 0], [1, 1, 0], [1, 2, 1], [1, 1, 0]];

// ===== Frame building =====
// Draws one frame of a customer onto a small canvas and adds a dark outline.
// bob moves the whole figure down by that many pixels.
export function buildFrame(customer, [eyesOpen, mouth, bob]) {
  const g = blank();
  customer.draw(g, customer.palette, eyesOpen, mouth);

  const edge = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (!g[y][x] && (g[y][x + 1] || g[y][x - 1] || g[y + 1]?.[x] || g[y - 1]?.[x])) edge.push([x, y]);
  edge.forEach(([x, y]) => { g[y][x] = OUTLINE; });

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const color = g[y - bob]?.[x];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  return canvas;
}

// Picks one of the customers at random.
export const randomCustomer = () => CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
