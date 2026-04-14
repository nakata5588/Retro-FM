function addDays(dateString, daysToAdd) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split("T")[0];
}

function createRoundRobinPairings(clubIds) {
  const teams = [...clubIds];

  if (teams.length % 2 !== 0) {
    teams.push(null);
  }

  const totalRounds = teams.length - 1;
  const halfSize = teams.length / 2;
  const rounds = [];
  const rotation = [...teams];

  for (let round = 0; round < totalRounds; round += 1) {
    const pairings = [];

    for (let i = 0; i < halfSize; i += 1) {
      const home = rotation[i];
      const away = rotation[rotation.length - 1 - i];

      if (home && away) {
        const shouldSwap = round % 2 === 1;
        pairings.push(
          shouldSwap
            ? { homeClubId: away, awayClubId: home }
            : { homeClubId: home, awayClubId: away }
        );
      }
    }

    rounds.push(pairings);

    const fixed = rotation[0];
    const rest = rotation.slice(1);
    rest.unshift(rest.pop());

    rotation.splice(0, rotation.length, fixed, ...rest);
  }

  return rounds;
}

export function generateLeagueFixtures({
  competitionId,
  clubIds,
  startDate,
  daysBetweenRounds = 7,
  doubleRoundRobin = false
}) {
  const firstLegRounds = createRoundRobinPairings(clubIds);
  const allRounds = [...firstLegRounds];

  if (doubleRoundRobin) {
    const secondLegRounds = firstLegRounds.map((round) =>
      round.map((fixture) => ({
        homeClubId: fixture.awayClubId,
        awayClubId: fixture.homeClubId
      }))
    );

    allRounds.push(...secondLegRounds);
  }

  const fixtures = [];
  let fixtureCounter = 1;

  allRounds.forEach((roundPairings, roundIndex) => {
    const roundDate = addDays(startDate, roundIndex * daysBetweenRounds);

    roundPairings.forEach((pairing) => {
      fixtures.push({
        id: `fix_${String(fixtureCounter).padStart(3, "0")}`,
        competitionId,
        round: roundIndex + 1,
        date: roundDate,
        homeClubId: pairing.homeClubId,
        awayClubId: pairing.awayClubId,
        status: "scheduled",
        resultId: null
      });

      fixtureCounter += 1;
    });
  });

  return fixtures;
}