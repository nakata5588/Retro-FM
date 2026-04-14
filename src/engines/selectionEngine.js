function getPlayersForClub(state, clubId) {
  return state.players.filter((player) => player.clubId === clubId);
}

function getConditionModifier(condition) {
  if (condition >= 90) return 6;
  if (condition >= 85) return 3;
  if (condition >= 80) return 0;
  if (condition >= 75) return -4;
  if (condition >= 70) return -9;
  if (condition >= 65) return -15;
  if (condition >= 60) return -22;
  return -30;
}

function getFormModifier(form) {
  if (form >= 75) return 6;
  if (form >= 65) return 3;
  if (form >= 55) return 1;
  if (form >= 45) return 0;
  if (form >= 35) return -2;
  return -5;
}

export function getPlayerSelectionBreakdown(player) {
  const overallComponent = player.overall;
  const conditionComponent = getConditionModifier(player.condition);
  const formComponent = getFormModifier(player.form);

  const total =
    overallComponent +
    conditionComponent +
    formComponent;

  return {
    overallComponent,
    conditionComponent,
    formComponent,
    total
  };
}

export function getPlayerSelectionScore(player) {
  return getPlayerSelectionBreakdown(player).total;
}

function sortPlayersBySelectionScore(players) {
  return [...players].sort((a, b) => {
    const scoreDiff = getPlayerSelectionScore(b) - getPlayerSelectionScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    if (b.condition !== a.condition) return b.condition - a.condition;
    if (b.form !== a.form) return b.form - a.form;
    return b.overall - a.overall;
  });
}

function pickBestPlayers(players, count) {
  return sortPlayersBySelectionScore(players).slice(0, count);
}

function buildFormationLabelFromPlayers(players) {
  const counts = {
    GK: 0,
    DEF: 0,
    MID: 0,
    ATT: 0
  };

  players.forEach((player) => {
    if (counts[player.position] !== undefined) {
      counts[player.position] += 1;
    }
  });

  return `${counts.GK} GK / ${counts.DEF} DEF / ${counts.MID} MID / ${counts.ATT} ATT`;
}

function getAutoLineupForClub(state, clubId) {
  const squad = getPlayersForClub(state, clubId);

  const goalkeepers = squad.filter((player) => player.position === "GK");
  const defenders = squad.filter((player) => player.position === "DEF");
  const midfielders = squad.filter((player) => player.position === "MID");
  const attackers = squad.filter((player) => player.position === "ATT");

  const startingXI = [
    ...pickBestPlayers(goalkeepers, 1),
    ...pickBestPlayers(defenders, 4),
    ...pickBestPlayers(midfielders, 3),
    ...pickBestPlayers(attackers, 3)
  ];

  const startingIds = new Set(startingXI.map((player) => player.id));

  const remainingPlayers = sortPlayersBySelectionScore(
    squad.filter((player) => !startingIds.has(player.id))
  );

  const bench = remainingPlayers.slice(0, 7);
  const benchIds = new Set(bench.map((player) => player.id));

  const reserves = remainingPlayers.filter((player) => !benchIds.has(player.id));

  return {
    formation: buildFormationLabelFromPlayers(startingXI),
    startingXI,
    bench,
    reserves,
    source: "auto"
  };
}

function getOverrideForClub(state, clubId) {
  return state.user.lineupOverrides?.[clubId] || null;
}

function buildManualLineupFromOverride(state, clubId, override) {
  const squad = getPlayersForClub(state, clubId);
  const squadById = new Map(squad.map((player) => [player.id, player]));
  const autoLineup = getAutoLineupForClub(state, clubId);

  const preferredXIIds = override?.statuses
    ? Object.entries(override.statuses)
        .filter(([, status]) => status === "xi")
        .map(([playerId]) => playerId)
    : [];

  const preferredBenchIds = override?.statuses
    ? Object.entries(override.statuses)
        .filter(([, status]) => status === "bench")
        .map(([playerId]) => playerId)
    : [];

  const forcedReserveIds = new Set(
    override?.statuses
      ? Object.entries(override.statuses)
          .filter(([, status]) => status === "reserve")
          .map(([playerId]) => playerId)
      : []
  );

  const usedIds = new Set();
  const startingXI = [];

  const preferredXIPlayers = preferredXIIds
    .map((playerId) => squadById.get(playerId))
    .filter(Boolean)
    .filter((player) => !forcedReserveIds.has(player.id));

  const preferredGKs = preferredXIPlayers.filter((player) => player.position === "GK");
  const preferredOutfield = preferredXIPlayers.filter((player) => player.position !== "GK");

  if (preferredGKs.length > 0) {
    const bestPreferredGK = sortPlayersBySelectionScore(preferredGKs)[0];
    startingXI.push(bestPreferredGK);
    usedIds.add(bestPreferredGK.id);
  } else {
    const autoGK = autoLineup.startingXI.find((player) => player.position === "GK");
    if (autoGK && !forcedReserveIds.has(autoGK.id)) {
      startingXI.push(autoGK);
      usedIds.add(autoGK.id);
    }
  }

  preferredOutfield.forEach((player) => {
    if (startingXI.length >= 11) return;
    if (usedIds.has(player.id)) return;

    startingXI.push(player);
    usedIds.add(player.id);
  });

  autoLineup.startingXI.forEach((player) => {
    if (startingXI.length >= 11) return;
    if (player.position === "GK" && startingXI.some((p) => p.position === "GK")) return;
    if (forcedReserveIds.has(player.id)) return;
    if (usedIds.has(player.id)) return;

    startingXI.push(player);
    usedIds.add(player.id);
  });

  const remainingForXI = sortPlayersBySelectionScore(
    squad.filter(
      (player) => !forcedReserveIds.has(player.id) && !usedIds.has(player.id)
    )
  );

  remainingForXI.forEach((player) => {
    if (startingXI.length >= 11) return;
    if (player.position === "GK" && startingXI.some((p) => p.position === "GK")) return;
    if (usedIds.has(player.id)) return;

    startingXI.push(player);
    usedIds.add(player.id);
  });

  const bench = [];

  preferredBenchIds.forEach((playerId) => {
    if (bench.length >= 12) return;

    const player = squadById.get(playerId);
    if (!player) return;
    if (forcedReserveIds.has(player.id)) return;
    if (usedIds.has(player.id)) return;

    bench.push(player);
    usedIds.add(player.id);
  });

  autoLineup.bench.forEach((player) => {
    if (bench.length >= 7) return;
    if (forcedReserveIds.has(player.id)) return;
    if (usedIds.has(player.id)) return;

    bench.push(player);
    usedIds.add(player.id);
  });

  const remainingForBench = sortPlayersBySelectionScore(
    squad.filter(
      (player) => !forcedReserveIds.has(player.id) && !usedIds.has(player.id)
    )
  );

  remainingForBench.forEach((player) => {
    if (bench.length >= 7) return;
    if (usedIds.has(player.id)) return;

    bench.push(player);
    usedIds.add(player.id);
  });

  const reserves = sortPlayersBySelectionScore(
    squad.filter(
      (player) =>
        !startingXI.some((xiPlayer) => xiPlayer.id === player.id) &&
        !bench.some((benchPlayer) => benchPlayer.id === player.id)
    )
  );

  return {
    formation: buildFormationLabelFromPlayers(startingXI),
    startingXI,
    bench,
    reserves,
    source: "manual"
  };
}

export function getBestLineupForClub(state, clubId) {
  const override = getOverrideForClub(state, clubId);

  if (override?.statuses && Object.keys(override.statuses).length > 0) {
    return buildManualLineupFromOverride(state, clubId, override);
  }

  return getAutoLineupForClub(state, clubId);
}

export function setPlayerOverrideStatus(state, clubId, playerId, targetStatus) {
  if (!state.user.lineupOverrides[clubId]) {
    state.user.lineupOverrides[clubId] = {
      statuses: {}
    };
  }

  const override = state.user.lineupOverrides[clubId];
  const clubPlayers = getPlayersForClub(state, clubId);
  const targetPlayer = clubPlayers.find((player) => player.id === playerId);

  if (!targetPlayer) return;

  if (targetStatus === "xi" && targetPlayer.position === "GK") {
    Object.keys(override.statuses).forEach((id) => {
      const other = clubPlayers.find((player) => player.id === id);
      if (other && other.position === "GK" && override.statuses[id] === "xi") {
        delete override.statuses[id];
      }
    });
  }

  if (targetStatus === "reserve") {
    override.statuses[playerId] = "reserve";
  } else if (targetStatus === "xi") {
    override.statuses[playerId] = "xi";
  } else if (targetStatus === "bench") {
    override.statuses[playerId] = "bench";
  }

  if (Object.keys(override.statuses).length === 0) {
    delete state.user.lineupOverrides[clubId];
  }
}

export function clearLineupOverride(state, clubId) {
  delete state.user.lineupOverrides[clubId];
}

export function clearEntireLineupToReserve(state, clubId) {
  const clubPlayers = getPlayersForClub(state, clubId);

  state.user.lineupOverrides[clubId] = {
    statuses: Object.fromEntries(
      clubPlayers.map((player) => [player.id, "reserve"])
    )
  };
}

export function getClubTeamStrength(state, clubId) {
  const lineupData = getBestLineupForClub(state, clubId);
  const eleven = lineupData.startingXI;

  if (!eleven.length) {
    return 0;
  }

  const averageOverall =
    eleven.reduce((sum, player) => sum + player.overall, 0) / eleven.length;

  const averageCondition =
    eleven.reduce((sum, player) => sum + player.condition, 0) / eleven.length;

  const averageForm =
    eleven.reduce((sum, player) => sum + player.form, 0) / eleven.length;

  return (
    averageOverall * 0.72 +
    averageCondition * 0.18 +
    averageForm * 0.10
  );
}