# Retro Football 1986

Browser-based retro football management game prototype.

## Current status

This project is being rebuilt from scratch with a modular structure, using the old HTML version only as a gameplay and visual reference.

The current build already supports:

- daily time progression
- advance to next match
- automatic fixture generation
- match simulation
- league table updates
- club selection
- player squads
- automatic XI selection
- bench and reserves
- player condition and form
- club form
- selection debug breakdown

## Current architecture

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