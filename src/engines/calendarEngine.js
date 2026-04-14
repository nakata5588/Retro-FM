import { simulateMatchdayForCurrentDate } from "./matchEngine.js";

function recoverPlayers(state) {
  state.players.forEach((player) => {
    player.condition = Math.min(100, player.condition + 0.75);
  });
}

function processCurrentDate(state) {
  const results = simulateMatchdayForCurrentDate(state);
  state.ui.latestMatchdayResults = results;
  return results;
}

export function advanceDay(state) {
  recoverPlayers(state);

  const current = new Date(state.world.currentDate);
  current.setDate(current.getDate() + 1);

  state.world.currentDate = current.toISOString().split("T")[0];

  return processCurrentDate(state);
}

export function getNextFixtureForClub(state, clubId) {
  return (
    state.fixtures
      .filter(
        (fixture) =>
          fixture.status === "scheduled" &&
          fixture.date >= state.world.currentDate &&
          (fixture.homeClubId === clubId || fixture.awayClubId === clubId)
      )
      .sort((a, b) => a.date.localeCompare(b.date))[0] || null
  );
}

export function advanceToNextMatch(state, clubId) {
  const nextFixture = getNextFixtureForClub(state, clubId);

  if (!nextFixture) {
    return null;
  }

  while (state.world.currentDate < nextFixture.date) {
    advanceDay(state);
  }

  return nextFixture;
}