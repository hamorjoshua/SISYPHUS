import { cards } from "./rules.js";
import {
  board,
  caption,
  icon,
  option,
  pick,
  row,
  sum,
  track,
} from "./pieces.js";
export const objective = "Defeat the target before escalation hits 12.";
export const guide = [
  [
    "Read the attack",
    "The attack above your hand includes any escalation penalty. Every third turn the target heals 2 before attacking, unless you defeat it first. Escalation 4 and 8 each add 1 to attacks.",
  ],
  [
    "Pair cards",
    "Spend up to 3 energy on one or two ready cards. Tap a selected card to remove it. You lose at 0 health. Block only lasts for this turn. Try Force and Guard together on turn one.",
  ],
  [
    "Match the symbols",
    "Two α give +3 damage, or +7 with β. Two γ give +3 block and cancel the regular escalation increase if δ is present.",
  ],
  [
    "Recover your hand",
    "Reclaim refreshes all spent cards. It immediately adds 1 escalation, leaving 2 energy and one optional play before the attack.",
  ],
];
const names = ["Force", "Guard", "Drive", "Bastion", "Counter", "Feint"];
const glyphs = ["zap", "shield", "wind", "castle", "refresh-cw", "feather"];
const card = (i) => "Card " + (i + 1);
const attack = (s, reclaim) =>
  3 +
  Number(s.escalation + reclaim >= 4) +
  Number(s.escalation + reclaim >= 8) +
  [-1, 0, 2][s.turn % 3];
export const stats = (s) => [
  ["Turn", s.turn, 0, "hourglass"],
  ["You", Math.max(s.integrity, 0), 12, "heart", s.integrity <= 3],
  ["Target", Math.max(s.enemy, 0), 24, "focus"],
  ["Escalation", s.escalation, 12, "trending-up", s.escalation >= 8],
];
export const ending = (s) =>
  s.result === "Victory"
    ? "The target fell before its next attack."
    : s.integrity <= 0
      ? "You ran out of health. Match two γ to gain extra block."
      : "Escalation reached 12. Match two γ with δ to slow it down.";
export function view(s, m, d) {
  const forced = s.spent.length === 6,
    reclaim = forced || !!d.reclaim,
    hand = d.hand || [];
  const budget = (reclaim ? 2 : 3) - sum(hand.map((i) => cards[i][1]));
  const left = (reclaim ? 1 : 2) - hand.length;
  const tags = hand.map((i) => cards[i][0]).join("");
  const combo = (g) => tags.split(g).length > 2;
  const choice = (items) =>
    reclaim
      ? ["Reclaim", items.length ? card(items[0]) : "No card"]
      : ["Play", ...items.map(card), ...(items.length === 1 ? ["Finish"] : [])];
  const action = m.find((a) => a.join() === choice(hand).join());
  const hit = attack(s, Number(reclaim)) - Number(hand.includes(5));
  const table = board(
    `<div class="hand">${cards
      .map(([tag, cost, damage, guard], i) => {
        const on = hand.includes(i),
          spent = !reclaim && s.spent.includes(i);
        const update = on ? hand.filter((n) => i !== n) : [...hand, i];
        const can = on || (!spent && cost <= budget && left);
        const effect = [
          damage ? damage + " damage" : "",
          guard ? guard + " block" : "",
          i === 5 ? "−1 attack" : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return pick(
          `<span class="cardtop"><b>${icon("zap")}${cost}</b><span>${tag}</span></span>
    <span class="etch">${icon(glyphs[i])}</span><strong>${names[i]}</strong><small>${spent ? "Spent" : effect}</small>`,
          can ? { reclaim, hand: update } : null,
          on,
          "paper " + (spent ? "spent" : ""),
          `${names[i]}, ${cost} energy, ${tag}, ${effect}${spent ? ", spent" : ""}`,
        );
      })
      .join("")}</div>`,
    "duel",
  );
  const bar = `<div class="intent">${icon("flame")} Target attacks for ${hit}${s.turn % 3 ? "" : " and heals 2"}</div>`;
  const controls =
    row(
      pick(
        option("Play cards", "3 energy · 2 plays", "layers"),
        forced ? null : {},
        !reclaim,
      ),
      pick(
        option("Reclaim", "2 energy · 1 play", "refresh-cw"),
        { reclaim: true },
        reclaim,
      ),
    ) +
    caption(
      `${budget} energy left`,
      `${left} play${left === 1 ? "" : "s"} left`,
    ) +
    track(budget, reclaim ? 2 : 3) +
    `<div class="combo ${combo("α") ? "lit" : ""}"><b>α α</b> +${tags.includes("β") ? 7 : 3} damage <span>7 with β</span></div>
 <div class="combo ${combo("γ") ? "lit" : ""}"><b>γ γ</b> +3 block <span>${combo("γ") && tags.includes("δ") ? "Escalation stopped" : "δ stops escalation"}</span></div>`;
  return {
    board:
      bar +
      table +
      `<div class="legend">${icon("zap")} Energy cost · Match symbols for bonuses</div>`,
    title: reclaim ? "Refresh hand" : "Plan your turn",
    prompt: reclaim
      ? "All cards return. Gain 1 escalation now, then play up to one card."
      : "Play up to two cards or reclaim spent cards.",
    controls,
    action,
    verb: reclaim
      ? hand.length
        ? "Reclaim and play"
        : "Reclaim only"
      : "Play " + hand.map((i) => names[i]).join(" + "),
    missing: "Pick a ready card",
  };
}
export function describe(s, a, n) {
  const loss = s.integrity - n.integrity,
    dealt = s.enemy - n.enemy + Number(s.turn % 3 === 0 && n.enemy > 0) * 2;
  return {
    summary: `Deal ${dealt} · Take ${loss} · Escalation ${n.escalation}`,
    danger: n.integrity <= 3 && n.enemy > 0,
    details: [
      "You · " + s.integrity + " → " + Math.max(0, n.integrity) + " HP",
      "Target · " + s.enemy + " → " + Math.max(0, n.enemy) + " HP",
      ...n.passives.map((p) => "Bonus · " + p),
      n.result || "Next attack · " + attack(n, 0),
    ],
  };
}
