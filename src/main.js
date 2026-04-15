import { gameState } from "./core/gameState.js";
import {
  advanceDay,
  advanceToNextMatch,
  getNextFixtureForClub
} from "./engines/calendarEngine.js";
import {
  clearEntireLineupToReserve,
  clearLineupOverride,
  getBestLineupForClub,
  getClubTeamStrength,
  getPlayerSelectionBreakdown,
  setPlayerOverrideStatus
} from "./engines/selectionEngine.js";

function getClubById(clubId) {
  return gameState.clubs.find((club) => club.id === clubId);
}

function getResultById(resultId) {
  return gameState.results.find((result) => result.id === resultId);
}

function getPlayersForClub(clubId) {
  return gameState.players.filter((player) => player.clubId === clubId);
}

function populateClubSelector() {
  const selector = document.getElementById("clubSelector");
  selector.innerHTML = "";

  gameState.clubs.forEach((club) => {
    const option = document.createElement("option");
    option.value = club.id;
    option.textContent = club.name;

    if (club.id === gameState.user.selectedClubId) {
      option.selected = true;
    }

    selector.appendChild(option);
  });
}

function setupClubSelector() {
  const selector = document.getElementById("clubSelector");

  selector.addEventListener("change", (event) => {
    gameState.user.selectedClubId = event.target.value;
    render();
  });
}

function getFixtureLabel(fixture) {
  if (!fixture) {
    return "No upcoming match";
  }

  const homeClub = getClubById(fixture.homeClubId);
  const awayClub = getClubById(fixture.awayClubId);

  return `${fixture.date} — ${homeClub.name} vs ${awayClub.name}`;
}

function getLastResultLabel() {
  if (!gameState.ui.lastResultId) {
    return "No results yet";
  }

  const result = getResultById(gameState.ui.lastResultId);
  if (!result) {
    return "No results yet";
  }

  const homeClub = getClubById(result.homeClubId);
  const awayClub = getClubById(result.awayClubId);

  return `${result.date} — ${homeClub.name} ${result.score.home}-${result.score.away} ${awayClub.name}`;
}

function formatSignedNumber(value) {
  if (value > 0) return `+${value}`;
  return `${value}`;
}

function formatScorersList(scorers) {
  if (!scorers || !scorers.length) {
    return "—";
  }

  return scorers
    .map((scorer) => `${scorer.name} ${scorer.minute}'`)
    .join(", ");
}

function getTopRatingsText(ratings) {
  if (!ratings || !ratings.length) {
    return "—";
  }

  return [...ratings]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3)
    .map((item) => `${item.name} ${item.rating}`)
    .join(", ");
}

function renderStandings() {
  const standingsBody = document.getElementById("standingsBody");
  standingsBody.innerHTML = "";

  gameState.standings.forEach((entry, index) => {
    const club = getClubById(entry.clubId);

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${club.name}</td>
      <td>${entry.played}</td>
      <td>${entry.wins}</td>
      <td>${entry.draws}</td>
      <td>${entry.losses}</td>
      <td>${entry.goalsFor}</td>
      <td>${entry.goalsAgainst}</td>
      <td>${entry.goalDifference}</td>
      <td>${entry.points}</td>
      <td>${Math.round(club.form)}</td>
    `;

    standingsBody.appendChild(row);
  });
}

function renderMatchdayResults() {
  const resultsBody = document.getElementById("resultsBody");
  resultsBody.innerHTML = "";

  if (!gameState.ui.latestMatchdayResults.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="4">No matches played on this date</td>`;
    resultsBody.appendChild(row);
    return;
  }

  gameState.ui.latestMatchdayResults.forEach((result) => {
    const homeClub = getClubById(result.homeClubId);
    const awayClub = getClubById(result.awayClubId);

    const isUserMatch =
      result.homeClubId === gameState.user.selectedClubId ||
      result.awayClubId === gameState.user.selectedClubId;

    const row = document.createElement("tr");
    if (isUserMatch) {
      row.classList.add("highlight-row");
    }

    const homeCell = document.createElement("td");
    homeCell.innerHTML = `
      <div class="club-name">${homeClub.name}</div>
      <div class="detail-line">Scorers: ${formatScorersList(result.scorers?.home)}</div>
      <div class="detail-line">Top Ratings: ${getTopRatingsText(result.ratings?.home)}</div>
      <div class="detail-line">XI: ${(result.lineups?.home || []).slice(0, 5).join(", ")}${(result.lineups?.home || []).length > 5 ? "..." : ""}</div>
    `;

    const scoreCell = document.createElement("td");
    scoreCell.innerHTML = `
      <div class="score-line">${result.score.home} - ${result.score.away}</div>
      <div class="detail-line">xG: ${result.meta?.homeXg ?? "-"} - ${result.meta?.awayXg ?? "-"}</div>
      <div class="detail-line">STR: ${result.meta?.homeStrength ?? "-"} - ${result.meta?.awayStrength ?? "-"}</div>
      <div class="detail-line">MOTM: ${result.manOfTheMatch ? `${result.manOfTheMatch.name} (${result.manOfTheMatch.rating})` : "—"}</div>
    `;

    const awayCell = document.createElement("td");
    awayCell.innerHTML = `
      <div class="club-name">${awayClub.name}</div>
      <div class="detail-line">Scorers: ${formatScorersList(result.scorers?.away)}</div>
      <div class="detail-line">Top Ratings: ${getTopRatingsText(result.ratings?.away)}</div>
      <div class="detail-line">XI: ${(result.lineups?.away || []).slice(0, 5).join(", ")}${(result.lineups?.away || []).length > 5 ? "..." : ""}</div>
    `;

    row.appendChild(Object.assign(document.createElement("td"), { textContent: result.date }));
    row.appendChild(homeCell);
    row.appendChild(scoreCell);
    row.appendChild(awayCell);

    resultsBody.appendChild(row);
  });
}

function renderFixtures() {
  const fixturesBody = document.getElementById("fixturesBody");
  fixturesBody.innerHTML = "";

  gameState.fixtures.forEach((fixture) => {
    const homeClub = getClubById(fixture.homeClubId);
    const awayClub = getClubById(fixture.awayClubId);
    const result = fixture.resultId ? getResultById(fixture.resultId) : null;

    const isUserMatch =
      fixture.homeClubId === gameState.user.selectedClubId ||
      fixture.awayClubId === gameState.user.selectedClubId;

    let statusLabel = "Scheduled";
    if (fixture.status === "played" && result) {
      statusLabel = `${result.score.home} - ${result.score.away}`;
    }

    const row = document.createElement("tr");
    if (isUserMatch) {
      row.classList.add("highlight-row");
    }

    row.innerHTML = `
      <td>${fixture.round}</td>
      <td>${fixture.date}</td>
      <td>${homeClub.name}</td>
      <td>${awayClub.name}</td>
      <td>${statusLabel}</td>
    `;

    fixturesBody.appendChild(row);
  });
}

function createActionButton(label, onClick) {
  const button = document.createElement("button");
  button.textContent = label;
  button.style.marginRight = "6px";
  button.style.padding = "4px 8px";
  button.style.fontSize = "11px";
  button.addEventListener("click", onClick);
  return button;
}

function renderSquad() {
  const squadBody = document.getElementById("squadBody");
  const lineupSummary = document.getElementById("lineupSummary");

  squadBody.innerHTML = "";

  const selectedClubId = gameState.user.selectedClubId;
  const players = getPlayersForClub(selectedClubId);
  const lineupData = getBestLineupForClub(gameState, selectedClubId);

  const xiIds = new Set(lineupData.startingXI.map((player) => player.id));
  const benchIds = new Set(lineupData.bench.map((player) => player.id));

  lineupSummary.className = "lineup-summary";
  lineupSummary.innerHTML = `
    <div>
      Formation: ${lineupData.formation}
      | XI: ${lineupData.startingXI.length}/11
      | Bench: ${lineupData.bench.length}/7
      | Reserves: ${lineupData.reserves.length}
      | Source: ${lineupData.source}
    </div>
    <div style="margin-top:8px;">
      <button id="resetLineupBtn">Reset to Auto XI</button>
      <button id="clearLineupBtn" style="margin-left:8px;">Clear XI</button>
    </div>
  `;

  document.getElementById("resetLineupBtn").addEventListener("click", () => {
    clearLineupOverride(gameState, selectedClubId);
    render();
  });

  document.getElementById("clearLineupBtn").addEventListener("click", () => {
    clearEntireLineupToReserve(gameState, selectedClubId);
    render();
  });

  players
    .slice()
    .sort((a, b) => {
      const scoreA = getPlayerSelectionBreakdown(a).total;
      const scoreB = getPlayerSelectionBreakdown(b).total;

      if (scoreB !== scoreA) return scoreB - scoreA;
      if (b.overall !== a.overall) return b.overall - a.overall;
      return a.name.localeCompare(b.name);
    })
    .forEach((player) => {
      const row = document.createElement("tr");
      const breakdown = getPlayerSelectionBreakdown(player);

      let statusClass = "status-reserve";
      let statusText = "Reserve";

      if (xiIds.has(player.id)) {
        statusClass = "status-xi";
        statusText = "Starting XI";
      } else if (benchIds.has(player.id)) {
        statusClass = "status-bench";
        statusText = "Bench";
      }

      const nameCell = document.createElement("td");
      nameCell.innerHTML = `
        <div>${player.name}</div>
        <div style="font-size: 11px; opacity: 0.8;">
          Score: ${breakdown.total}
          (OVR ${breakdown.overallComponent},
          COND ${formatSignedNumber(breakdown.conditionComponent)},
          FORM ${formatSignedNumber(breakdown.formComponent)})
        </div>
      `;

      const posCell = document.createElement("td");
      posCell.textContent = player.position;

      const ovrCell = document.createElement("td");
      ovrCell.textContent = player.overall;

      const condCell = document.createElement("td");
      condCell.textContent = Math.round(player.condition);

      const formCell = document.createElement("td");
      formCell.textContent = Math.round(player.form);

      const statusCell = document.createElement("td");
      statusCell.className = statusClass;
      statusCell.textContent = statusText;

      const actionsCell = document.createElement("td");
      actionsCell.style.textAlign = "left";

      actionsCell.appendChild(
        createActionButton("Set XI", () => {
          setPlayerOverrideStatus(gameState, selectedClubId, player.id, "xi");
          render();
        })
      );

      actionsCell.appendChild(
        createActionButton("Set Bench", () => {
          setPlayerOverrideStatus(gameState, selectedClubId, player.id, "bench");
          render();
        })
      );

      actionsCell.appendChild(
        createActionButton("Set Reserve", () => {
          setPlayerOverrideStatus(gameState, selectedClubId, player.id, "reserve");
          render();
        })
      );

      row.appendChild(nameCell);
      row.appendChild(posCell);
      row.appendChild(ovrCell);
      row.appendChild(condCell);
      row.appendChild(formCell);
      row.appendChild(statusCell);
      row.appendChild(actionsCell);

      squadBody.appendChild(row);
    });
}

function render() {
  const dateDisplay = document.getElementById("dateDisplay");
  const selectedClubDisplay = document.getElementById("selectedClubDisplay");
  const nextMatchDisplay = document.getElementById("nextMatchDisplay");
  const lastResultDisplay = document.getElementById("lastResultDisplay");

  const selectedClub = getClubById(gameState.user.selectedClubId);
  const nextFixture = getNextFixtureForClub(gameState, gameState.user.selectedClubId);
  const selectedClubStrength = getClubTeamStrength(gameState, gameState.user.selectedClubId);

  dateDisplay.textContent = `Current Date: ${gameState.world.currentDate}`;
  selectedClubDisplay.textContent = `Selected Club: ${selectedClub.name} (Club Form: ${Math.round(selectedClub.form)} | Team Strength: ${selectedClubStrength.toFixed(1)})`;
  nextMatchDisplay.textContent = `Next Match: ${getFixtureLabel(nextFixture)}`;
  lastResultDisplay.textContent = `Last Result: ${getLastResultLabel()}`;

  populateClubSelector();
  renderStandings();
  renderMatchdayResults();
  renderFixtures();
  renderSquad();
}

document.getElementById("advanceDayBtn").addEventListener("click", () => {
  advanceDay(gameState);
  render();
});

document.getElementById("advanceNextMatchBtn").addEventListener("click", () => {
  advanceToNextMatch(gameState, gameState.user.selectedClubId);
  render();
});

setupClubSelector();
render();