# Retro Football 1986

Browser-based football management prototype rebuilt with a modular JS structure.

## Current status

The current build includes:

- daily progression
- advance to next match
- automatic fixture generation
- league standings
- manual XI override
- dynamic formations
- bench and reserve logic
- 1 GK rule in the XI
- player condition and form
- form diff for clubs and players
- expected goals (xG)
- team strength comparison
- scorers with minutes
- player ratings
- man of the match
- match report viewer
- player card modal
- modernized UI shell

## Current stack

- Vanilla JavaScript
- Vite
- modular file structure

## Main project structure

```text
index.html
styles/
  style.css
src/
  main.js
  core/
    gameState.js
  data/
    mockData.js
  engines/
    calendarEngine.js
    fixtureGenerator.js
    matchEngine.js
    selectionEngine.js