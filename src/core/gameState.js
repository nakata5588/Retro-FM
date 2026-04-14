import { mockClubs, mockCompetition, mockPlayers } from "../data/mockData.js";
import { generateLeagueFixtures } from "../engines/fixtureGenerator.js";

function createInitialStandings(clubs) {
  return clubs.map((club) => ({
    clubId: club.id,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0
  }));
}

const generatedFixtures = generateLeagueFixtures({
  competitionId: mockCompetition.id,
  clubIds: mockCompetition.clubIds,
  startDate: "1986-07-03",
  daysBetweenRounds: 7,
  doubleRoundRobin: false
});

export const gameState = {
  world: {
    currentDate: "1986-07-01"
  },

  user: {
    selectedClubId: "club_liverpool",
    lineupOverrides: {}
  },

  clubs: mockClubs,
  players: mockPlayers,
  competition: mockCompetition,
  fixtures: generatedFixtures,
  results: [],

  standings: createInitialStandings(mockClubs),

  ui: {
    lastResultId: null,
    latestMatchdayResults: []
  }
};