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
  const diff = teamStrength - opponentStrength;
  const homeBonus = isHome ? 0.25 : 0;

  const xg = 1.2 + homeBonus + diff * 0.06;
  return clamp(xg, 0.2, 3.8);
}

function pickRandomScorer(players) {
  if (!players.length) return null;

  const sorted = [...players].sort((a, b) => b.overall - a.overall);
  const weights = sorted.map((_, index) => 1 / (index + 1));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  let roll = Math.random() * totalWeight;

  for (let i = 0; i < sorted.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return sorted[i];
  }

  return sorted[0];
}

function generateScorers(goals, lineup) {
  const scorers = [];

  for (let i = 0; i < goals; i += 1) {
    const player = pickRandomScorer(lineup);
    if (!player) continue;

    scorers.push({
      playerId: player.id,
      name: player.name,
      minute: Math.floor(Math.random() * 90) + 1
    });
  }

  return scorers.sort((a, b) => a.minute - b.minute);
}

function countGoalsForPlayer(playerId, scorers) {
  return scorers.filter((item) => item.playerId === playerId).length;
}

function generatePlayerRatings(lineupData, teamGoalsFor, teamGoalsAgainst, scorers, didWin, didDraw) {
  return lineupData.startingXI.map((player) => {
    const goals = countGoalsForPlayer(player.id, scorers);

    let rating =
      6.2 +
      (player.overall - 75) * 0.03 +
      (player.form - 50) * 0.015 +
      (player.condition - 80) * 0.01 +
      randomNormal() * 0.45;

    rating += goals * 0.9;

    if (didWin) rating += 0.35;
    if (didDraw) rating += 0.1;
    if (!didWin && !didDraw) rating -= 0.25;

    if (player.position === "GK") {
      if (teamGoalsAgainst === 0) rating += 0.6;
      if (teamGoalsAgainst >= 3) rating -= 0.5;
    }

    if (player.position === "DEF") {
      if (teamGoalsAgainst === 0) rating += 0.45;
      if (teamGoalsAgainst >= 3) rating -= 0.4;
    }

    if (player.position === "ATT") {
      rating += teamGoalsFor * 0.08;
    }

    rating = clamp(rating, 4.5, 10);

    return {
      playerId: player.id,
      name: player.name,
      rating: Number(rating.toFixed(1)),
      goals
    };
  });
}

function getManOfTheMatch(homeRatings, awayRatings) {
  const allRatings = [...homeRatings, ...awayRatings].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (b.goals !== a.goals) return b.goals - a.goals;
    return a.name.localeCompare(b.name);
  });

  return allRatings[0] || null;
}

function updateClubForm(club, result) {
  let delta = 0;

  if (club.previousForm === undefined) {
    club.previousForm = club.form;
  } else {
    club.previousForm = club.form;
  }

  if (result === "win") delta = 5;
  if (result === "draw") delta = 1;
  if (result === "loss") delta = -4;

  club.form = clamp(club.form + delta, 0, 100);
}

function applyMatchEffects(lineupData, ratings, outcome) {
  const ratingsById = new Map(ratings.map((item) => [item.playerId, item]));

  lineupData.startingXI.forEach((player) => {
    const rating = ratingsById.get(player.id)?.rating ?? 6.5;

    if (player.previousForm === undefined) {
      player.previousForm = player.form;
    } else {
      player.previousForm = player.form;
    }

    player.condition = clamp(player.condition - 8, 0, 100);

    let formDelta = 0;
    if (rating >= 8.5) formDelta += 5;
    else if (rating >= 7.5) formDelta += 3;
    else if (rating >= 6.8) formDelta += 1;
    else if (rating < 5.8) formDelta -= 3;
    else if (rating < 6.3) formDelta -= 1;

    if (outcome === "win") formDelta += 1;
    if (outcome === "loss") formDelta -= 1;

    player.form = clamp(player.form + formDelta, 0, 100);
  });

  lineupData.bench.forEach((player) => {
    if (player.previousForm === undefined) {
      player.previousForm = player.form;
    } else {
      player.previousForm = player.form;
    }

    player.condition = clamp(player.condition - 2, 0, 100);
  });

  lineupData.reserves.forEach((player) => {
    if (player.previousForm === undefined) {
      player.previousForm = player.form;
    } else {
      player.previousForm = player.form;
    }

    player.form = clamp(player.form - 1, 0, 100);
  });
}

function updateStandingsEntry(entry, goalsFor, goalsAgainst) {
  entry.played += 1;
  entry.goalsFor += goalsFor;
  entry.goalsAgainst += goalsAgainst;
  entry.goalDifference = entry.goalsFor - goalsAgainst + entry.goalsAgainst - entry.goalsAgainst;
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

  const homeLineup = getBestLineupForClub(state, homeClub.id);
  const awayLineup = getBestLineupForClub(state, awayClub.id);

  const homeStrength = getEffectiveStrength(state, homeClub);
  const awayStrength = getEffectiveStrength(state, awayClub);

  const homeXg = calculateExpectedGoals(homeStrength, awayStrength, true);
  const awayXg = calculateExpectedGoals(awayStrength, homeStrength, false);

  const homeGoals = sampleGoalsFromExpected(homeXg);
  const awayGoals = sampleGoalsFromExpected(awayXg);

  const homeScorers = generateScorers(homeGoals, homeLineup.startingXI);
  const awayScorers = generateScorers(awayGoals, awayLineup.startingXI);

  const homeWon = homeGoals > awayGoals;
  const awayWon = awayGoals > homeGoals;
  const draw = homeGoals === awayGoals;

  const homeRatings = generatePlayerRatings(
    homeLineup,
    homeGoals,
    awayGoals,
    homeScorers,
    homeWon,
    draw
  );

  const awayRatings = generatePlayerRatings(
    awayLineup,
    awayGoals,
    homeGoals,
    awayScorers,
    awayWon,
    draw
  );

  const manOfTheMatch = getManOfTheMatch(homeRatings, awayRatings);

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
    scorers: {
      home: homeScorers,
      away: awayScorers
    },
    ratings: {
      home: homeRatings,
      away: awayRatings
    },
    manOfTheMatch,
    meta: {
      homeStrength: Number(homeStrength.toFixed(1)),
      awayStrength: Number(awayStrength.toFixed(1)),
      homeXg: Number(homeXg.toFixed(2)),
      awayXg: Number(awayXg.toFixed(2))
    },
    lineups: {
      home: homeLineup.startingXI.map((player) => player.name),
      away: awayLineup.startingXI.map((player) => player.name)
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

  if (homeWon) {
    updateClubForm(homeClub, "win");
    updateClubForm(awayClub, "loss");
    applyMatchEffects(homeLineup, homeRatings, "win");
    applyMatchEffects(awayLineup, awayRatings, "loss");
  } else if (awayWon) {
    updateClubForm(homeClub, "loss");
    updateClubForm(awayClub, "win");
    applyMatchEffects(homeLineup, homeRatings, "loss");
    applyMatchEffects(awayLineup, awayRatings, "win");
  } else {
    updateClubForm(homeClub, "draw");
    updateClubForm(awayClub, "draw");
    applyMatchEffects(homeLineup, homeRatings, "draw");
    applyMatchEffects(awayLineup, awayRatings, "draw");
  }

  sortStandings(state);
  state.ui.lastResultId = result.id;
  state.ui.selectedReportId = result.id;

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