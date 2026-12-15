# 03 · Card Pairs (Stamina-Loop Battler): design notes

Living brainstorm doc.

## Pitch
A tiny deckbuilder-style duel with a fixed six-card hand. Each card has two tags, and pairs of tags trigger bonuses. Reclaiming spent cards costs you tempo against a ticking escalation clock.

## Core loop
- Play up to two cards (3 energy), *or* Reclaim all spent cards (+1 escalation, weaker turn).
- Tag thresholds: 2A means +3 damage (+4 more with B); 2C means +3 block (with D, it cancels escalation).
- The enemy cycles attack / big attack / heal. Escalation breakpoints at 4 and 8 raise its attack, and it hits 12 = defeat.

## What's interesting
- **Tag-pair combos** on a fixed hand are a compact way to get combo play without a deck.
- Reclaim as a tempo cost is clean: you pay for refreshing with time.

## What isn't working yet
- Shallow: a few-move look-ahead wins 100%, and games last about 5 decisions. Once you find the right pairing order, there's not much left.
- Fixed hand, fixed enemy: no variety.

## Ideas
- Draft or upgrade cards between fights (this becomes a small roguelite).
- More tags or triples so the combo space is bigger than the hand.
- Varied enemy patterns with telegraphed intents.

## Series-wide note
The UI always starts from seed 1 (`initRun()` / `initRun(1)` in `src/ui.js`), so every run is the same, even where the rules call for a shuffle. Fix this before judging replay value.
