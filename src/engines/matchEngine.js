import { getBestLineupForClub, getClubTeamStrength } from "./selectionEngine.js";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getClubById(state, clubId) {
  return state.clubs.find((club) => club.id === clubId);
}

function getEffectiveStrength(state, club) {
  const lineupStrength = getClubTeamStrength(state, club.id);
  const clubFormImpact = (club.form - 50) * 0.35;
  return lineupStrength + clubFormImpact;
}

function randomNormal() {
  let u = 0;
  let v = 0;

  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();

  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function sampleGoalsFromExpected(xg) {
  const adjusted = xg + randomNormal() * 0.35;

  if (adjusted < 0.35) return 0;
  if (adjusted < 1.15) return 1;
  if (adjusted < 2.0) return 2;
  if (adjusted < 2.85) return 3;
  if (adjusted < 3.7) return 4;
  return 5;
}

function calculateExpectedGoals(teamStrength, opponentStrength, isHome) {
  const strengthDiff = teamStrength - opponentStrength;
  const homeBonus = isHome ? 0.25 : 0;

  const baseXg = 1.2 + homeBonus + strengthDiff * 0.06;
  return clamp(baseXg, 0.2, 3.8);
}

function updateClubForm(club, result) {
  let delta = 0;

  if (result === "win") delta = 5;
  if (result === "draw") delta = 1;
  if (result === "loss") delta = -4;

  club.form = clamp(club.form + delta, 0, 100);
}

function updateLineupConditionAndForm(lineupPlayers, outcome) {
  lineupPlayers.forEach((player) => {
    player.condition = clamp(player.condition - 8, 0, 100);

    if (outcome === "win") {
      player.form = clamp(player.form + 4, 0, 100);
    } else if (outcome === "loss") {
      player.form = clamp(player.form - 3, 0, 100);
    } else {
      player.form = clamp(player.form + 1, 0, 100);
    }
  });
}

function updateBenchConditionAndForm(benchPlayers, outcome) {
  benchPlayers.forEach((player) => {
    player.condition = clamp(player.condition - 2, 0, 100);

    if (outcome === "win") {
      player.form = clamp(player.form + 1, 0, 100);
    } else if (outcome === "loss") {
      player.form = clamp(player.form - 1, 0, 100);
    }
  });
}

function updateUnusedPlayers(players) {
  players.forEach((player) => {
    player.form = clamp(player.form - 1, 0, 100);
  });
}

function applyMatchEffects(lineupData, outcome) {
  updateLineupConditionAndForm(lineupData.startingXI, outcome);
  updateBenchConditionAndForm(lineupData.bench, outcome);
  updateUnusedPlayers(lineupData.reserves);
}

function updateStandingsEntry(entry, goalsFor, goalsAgainst) {
  entry.played += 1;
  entry.goalsFor += goalsFor;
  entry.goalsAgainst += goalsAgainst;
  entry.goalDifference = entry.goalsFor - entry.goalsAgainst;

  if (goalsFor > goalsAgainst) {
    entry.wins += 1;
    entry.points += 3;
  } else if (goalsFor === goalsAgainst) {
    entry.draws += 1;
    entry.points += 1;
  } else {
    entry.losses += 1;
  }
}

export function sortStandings(state) {
  state.standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;

    const clubA = getClubById(state, a.clubId);
    const clubB = getClubById(state, b.clubId);
    return clubA.name.localeCompare(clubB.name);
  });
}

export function simulateFixture(state, fixtureId) {
  const fixture = state.fixtures.find((item) => item.id === fixtureId);

  if (!fixture || fixture.status !== "scheduled") {
    return null;
  }

  const homeClub = getClubById(state, fixture.homeClubId);
  const awayClub = getClubById(state, fixture.awayClubId);

  const homeLineupData = getBestLineupForClub(state, homeClub.id);
  const awayLineupData = getBestLineupForClub(state, awayClub.id);

  const homeStrength = getEffectiveStrength(state, homeClub);
  const awayStrength = getEffectiveStrength(state, awayClub);

  const homeXg = calculateExpectedGoals(homeStrength, awayStrength, true);
  const awayXg = calculateExpectedGoals(awayStrength, homeStrength, false);

  const homeGoals = sampleGoalsFromExpected(homeXg);
  const awayGoals = sampleGoalsFromExpected(awayXg);

  const result = {
    id: `res_${state.results.length + 1}`,
    fixtureId: fixture.id,
    date: fixture.date,
    competitionId: fixture.competitionId,
    homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId,
    score: {
      home: homeGoals,
      away: awayGoals
    },
    meta: {
      homeStrength: Number(homeStrength.toFixed(2)),
      awayStrength: Number(awayStrength.toFixed(2)),
      homeXg: Number(homeXg.toFixed(2)),
      awayXg: Number(awayXg.toFixed(2))
    },
    summary: `${homeClub.name} ${homeGoals}-${awayGoals} ${awayClub.name}`
  };

  state.results.push(result);
  fixture.status = "played";
  fixture.resultId = result.id;

  const homeEntry = state.standings.find((entry) => entry.clubId === fixture.homeClubId);
  const awayEntry = state.standings.find((entry) => entry.clubId === fixture.awayClubId);

  updateStandingsEntry(homeEntry, homeGoals, awayGoals);
  updateStandingsEntry(awayEntry, awayGoals, homeGoals);

  if (homeGoals > awayGoals) {
    updateClubForm(homeClub, "win");
    updateClubForm(awayClub, "loss");
    applyMatchEffects(homeLineupData, "win");
    applyMatchEffects(awayLineupData, "loss");
  } else if (homeGoals < awayGoals) {
    updateClubForm(homeClub, "loss");
    updateClubForm(awayClub, "win");
    applyMatchEffects(homeLineupData, "loss");
    applyMatchEffects(awayLineupData, "win");
  } else {
    updateClubForm(homeClub, "draw");
    updateClubForm(awayClub, "draw");
    applyMatchEffects(homeLineupData, "draw");
    applyMatchEffects(awayLineupData, "draw");
  }

  sortStandings(state);
  state.ui.lastResultId = result.id;

  return result;
}

export function simulateMatchdayForCurrentDate(state) {
  const todayFixtures = state.fixtures.filter(
    (fixture) =>
      fixture.date === state.world.currentDate &&
      fixture.status === "scheduled"
  );

  const results = [];

  for (const fixture of todayFixtures) {
    const result = simulateFixture(state, fixture.id);
    if (result) {
      results.push(result);
    }
  }

  return results;
}