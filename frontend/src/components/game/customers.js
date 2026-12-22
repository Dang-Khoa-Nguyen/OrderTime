// The four pixel customers: their pixel art (16x20 grids of colour letters) and their voice settings.

// ===== Pixel art =====
// The body is shared. 't' is the top, 'c' the collar and 's' skin showing at the neck.
const BODY = ["...tttcsscttt...", "..tttttccttttt..", ...Array(5).fill(".tttttttttttttt.")];

// Each head is 13 rows. The letters are looked up in the person's colors:
// h hair, s skin, n nose and shade, e eyes, g glasses, m mouth, t top, c collar.
export const CUSTOMERS = [
  {
    id: "arthur", name: "Arthur", role: "Old man", sex: "m", pitch: 0.6, rate: 0.9,
    colors: { h: "#C9C4BE", s: "#E8B490", n: "#CF9470", e: "#241510", m: "#8E3B32", t: "#3F6B57", c: "#F3ECE6" },
    head: [
      "................", "................", ".....hhhhhh.....", "....hhhhhhhh....", "...hhsssssshh...",
      "...hssssssssh...", "...hssessessh...", "...hssessessh...", "...ssssnnssss...", "...sshhhhhhss...",
      "....sssmmsss....", ".....ssssss.....", "......ssss......",
    ],
  },
  {
    id: "sophie", name: "Sophie", role: "Young lady", sex: "f", pitch: 1.25, rate: 1.05,
    colors: { h: "#7A3E1D", s: "#F2C6A4", n: "#DDA27D", e: "#241510", m: "#B2403A", t: "#E8A62F", c: "#FFF3D6" },
    head: [
      "................", "....hhhhhhhh....", "...hhhhhhhhhh...", "..hhhhhhhhhhhh..", "..hhhsssssshhh..",
      "..hhsssssssshh..", "..hhssessesshh..", "..hhssessesshh..", "..hhsssnnssshh..", "..hhsssssssshh..",
      "..hhsssmmssshh..", "..hhhsssssshhh..", "..hhh.ssss.hhh..",
    ],
  },
  {
    id: "rose", name: "Rose", role: "Old lady", sex: "f", pitch: 1.0, rate: 0.85,
    colors: { h: "#B9A9C9", s: "#B97F5C", n: "#9A6445", e: "#241510", g: "#DCE8EC", m: "#7D2A2F", t: "#A8456B", c: "#F6D5DF" },
    head: [
      "......hhhh......", "......hhhh......", "....hhhhhhhh....", "...hhhhhhhhhh...", "...hhsssssshh...",
      "...hssssssssh...", "...hgggssgggh...", "...hgegssgegh...", "...sgggnngggs...", "...ssssssssss...",
      "....sssmmsss....", ".....ssssss.....", "......ssss......",
    ],
  },
  {
    id: "leo", name: "Leo", role: "Young man", sex: "m", pitch: 0.85, rate: 1.1,
    colors: { h: "#1F1A1C", s: "#8A5A3C", n: "#6E442B", e: "#120B08", m: "#5B1F1E", t: "#3E74A8", c: "#D8E6F2" },
    head: [
      "....hh.hh.hh....", "...hhhhhhhhhh...", "..hhhhhhhhhhhh..", "..hhhhhhhhhhhh..", "..hhhsssssshhh..",
      "..hhsssssssshh..", "...hssessessh...", "...hssessessh...", "...ssssnnssss...", "...ssssssssss...",
      "....sssmmsss....", ".....ssssss.....", "......ssss......",
    ],
  },
];

// ===== Drawing =====
// Turns a customer into a list of {d, fill} shapes, one per colour, for an SVG that is 16 wide and 20 tall.
// With mouthOpen, two mouth pixels are drawn on the chin row so the customer looks like they are talking.
export function buildLayers(customer, mouthOpen = false) {
  const rows = [...customer.head, ...BODY];
  if (mouthOpen) rows[11] = rows[11].slice(0, 7) + "mm" + rows[11].slice(9);

  const paths = {};
  rows.forEach((row, y) => {
    row.split("").forEach((letter, x) => {
      if (letter === "." || !customer.colors[letter]) return;
      paths[letter] = (paths[letter] || "") + `M${x} ${y}h1v1h-1z`;
    });
  });
  return Object.keys(paths).map((letter) => ({ d: paths[letter], fill: customer.colors[letter] }));
}

// ===== Choosing a customer =====
// Picks a customer at random, never the one with the id in `previousId`, so nobody comes twice in a row.
export const randomCustomer = (previousId) => {
  const others = CUSTOMERS.filter((c) => c.id !== previousId);
  return others[Math.floor(Math.random() * others.length)];
};
