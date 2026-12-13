import { range } from "./util.js";
export const cards = [
  ["αβ", 2, 3, 0],
  ["αγ", 1, 0, 3],
  ["αδ", 1, 2, 0],
  ["γδ", 2, 0, 5],
  ["βγ", 0, 1, 1],
  ["βδ", 1, 2, 0],
];
export function initial(seed = 1) {
  return {
    seed,
    turn: 1,
    enemy: 24,
    integrity: 12,
    escalation: 1,
    spent: [],
    passives: [],
  };
}
export function choices(s) {
  const out = [["Reclaim", "No card"]];
  for (const i of range(6)) {
    const c = "Card " + (i + 1);
    out.push(["Reclaim", c]);
    if (s.spent.includes(i)) continue;
    out.push(["Play", c, "Finish"]);
    for (const j of range(6))
      if (i !== j && !s.spent.includes(j) && cards[i][1] + cards[j][1] <= 3)
        out.push(["Play", c, "Card " + (j + 1)]);
  }
  return out;
}
export function resolve(s, [mode, ...picks]) {
  if (mode === "Reclaim") {
    s.escalation++;
    s.spent = [];
  }
  let tags = "",
    block = 0;
  s.passives = [];
  for (const p of picks.filter((x) => x.startsWith("Card"))) {
    const i = +p.slice(5) - 1,
      [glyph, , damage, guard] = cards[i];
    tags += glyph;
    s.enemy -= damage;
    block += guard + Number(i === 5);
    s.spent.push(i);
  }
  const attack = tags.split("α").length > 2,
    defend = tags.split("γ").length > 2,
    cancel = defend && tags.includes("δ");
  if (attack) {
    const dmg = tags.includes("β") ? 7 : 3;
    s.enemy -= dmg;
    s.passives.push("Damage +" + dmg);
  }
  if (defend) {
    block += 3;
    s.passives.push("Block +3");
  }
  if (cancel) s.passives.push("No escalation");
  if (s.enemy <= 0) {
    s.result = "Victory";
    return;
  }
  const pattern = s.turn % 3,
    base = 3 + Number(s.escalation >= 4) + Number(s.escalation >= 8);
  if (!pattern) s.enemy += 2;
  s.integrity -= Math.max(0, base + [-1, 0, 2][pattern] - block);
  if (s.integrity <= 0) {
    s.result = "Defeat";
    return;
  }
  if (!cancel) s.escalation++;
  if (s.escalation >= 12) s.result = "Defeat";
  else s.turn++;
}
