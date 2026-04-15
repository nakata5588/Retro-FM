# Retro Football 1986

## Current Version: v0.4 (Match Engine Upgrade)

## Core Features

### Gameplay
- Day-by-day simulation
- Advance to next match
- Full fixture system
- League standings

### Squad System
- Manual XI selection
- Dynamic formations
- Bench + reserves
- Clear XI / Auto XI
- 1 GK rule enforced

### Match Engine
- Team strength calculation
- Expected Goals (xG)
- Realistic score generation
- Scorers with minutes
- Lineups used in match
- Club form impact

### Player System
- Condition (fatigue)
- Form (temporary)
- Selection score breakdown

---

## Match Logic

Matches are calculated based on:

- Team Strength (XI)
- Club Form
- Random variation (controlled)

Expected Goals (xG) determines scoring likelihood.

---

## Current Limitations

- No player ratings yet
- Form still team-based (not individual)
- No injuries/suspensions
- No transfers yet

---

## Roadmap

### Next
- Match screen UI (show scorers, xG, strength)
- Player match ratings
- Individual form logic

### Future
- Transfers system
- Database upload (1986, 1994, 1998...)
- Staff system
- European competitions

---

## Dev Notes

Manual XI overrides:
- User choices always respected
- AI fills remaining slots
- Formation adapts dynamically

---

## Suggested Next Step

👉 Player match ratings + individual performance impact