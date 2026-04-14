export const mockClubs = [
  {
    id: "club_liverpool",
    name: "Liverpool",
    shortName: "LIV",
    form: 50
  },
  {
    id: "club_arsenal",
    name: "Arsenal",
    shortName: "ARS",
    form: 50
  },
  {
    id: "club_everton",
    name: "Everton",
    shortName: "EVE",
    form: 50
  },
  {
    id: "club_tottenham",
    name: "Tottenham",
    shortName: "TOT",
    form: 50
  }
];

export const mockCompetition = {
  id: "eng_first_division",
  name: "English First Division",
  type: "league",
  clubIds: mockClubs.map((club) => club.id)
};

export const mockPlayers = [
  // Liverpool
  { id: "p_liv_1", name: "Bruce Grobbelaar", clubId: "club_liverpool", position: "GK", overall: 84, condition: 92, form: 50 },
  { id: "p_liv_2", name: "Bob Bolder", clubId: "club_liverpool", position: "GK", overall: 73, condition: 88, form: 50 },
  { id: "p_liv_3", name: "Alan Hansen", clubId: "club_liverpool", position: "DEF", overall: 88, condition: 90, form: 50 },
  { id: "p_liv_4", name: "Mark Lawrenson", clubId: "club_liverpool", position: "DEF", overall: 85, condition: 89, form: 50 },
  { id: "p_liv_5", name: "Steve Nicol", clubId: "club_liverpool", position: "DEF", overall: 83, condition: 91, form: 50 },
  { id: "p_liv_6", name: "Jim Beglin", clubId: "club_liverpool", position: "DEF", overall: 79, condition: 90, form: 50 },
  { id: "p_liv_7", name: "Gary Gillespie", clubId: "club_liverpool", position: "DEF", overall: 80, condition: 88, form: 50 },
  { id: "p_liv_8", name: "Ronnie Whelan", clubId: "club_liverpool", position: "MID", overall: 84, condition: 93, form: 50 },
  { id: "p_liv_9", name: "Jan Molby", clubId: "club_liverpool", position: "MID", overall: 85, condition: 88, form: 50 },
  { id: "p_liv_10", name: "Craig Johnston", clubId: "club_liverpool", position: "MID", overall: 81, condition: 90, form: 50 },
  { id: "p_liv_11", name: "Ray Houghton", clubId: "club_liverpool", position: "MID", overall: 80, condition: 91, form: 50 },
  { id: "p_liv_12", name: "Steve McMahon", clubId: "club_liverpool", position: "MID", overall: 82, condition: 89, form: 50 },
  { id: "p_liv_13", name: "Ian Rush", clubId: "club_liverpool", position: "ATT", overall: 89, condition: 94, form: 50 },
  { id: "p_liv_14", name: "John Aldridge", clubId: "club_liverpool", position: "ATT", overall: 84, condition: 91, form: 50 },
  { id: "p_liv_15", name: "Peter Beardsley", clubId: "club_liverpool", position: "ATT", overall: 87, condition: 92, form: 50 },
  { id: "p_liv_16", name: "Paul Walsh", clubId: "club_liverpool", position: "ATT", overall: 78, condition: 88, form: 50 },

  // Arsenal
  { id: "p_ars_1", name: "John Lukic", clubId: "club_arsenal", position: "GK", overall: 80, condition: 90, form: 50 },
  { id: "p_ars_2", name: "Steve Williams", clubId: "club_arsenal", position: "GK", overall: 71, condition: 87, form: 50 },
  { id: "p_ars_3", name: "Tony Adams", clubId: "club_arsenal", position: "DEF", overall: 86, condition: 91, form: 50 },
  { id: "p_ars_4", name: "David O'Leary", clubId: "club_arsenal", position: "DEF", overall: 83, condition: 89, form: 50 },
  { id: "p_ars_5", name: "Viv Anderson", clubId: "club_arsenal", position: "DEF", overall: 81, condition: 90, form: 50 },
  { id: "p_ars_6", name: "Kenny Sansom", clubId: "club_arsenal", position: "DEF", overall: 84, condition: 92, form: 50 },
  { id: "p_ars_7", name: "Tommy Caton", clubId: "club_arsenal", position: "DEF", overall: 78, condition: 88, form: 50 },
  { id: "p_ars_8", name: "Paul Davis", clubId: "club_arsenal", position: "MID", overall: 80, condition: 90, form: 50 },
  { id: "p_ars_9", name: "David Rocastle", clubId: "club_arsenal", position: "MID", overall: 82, condition: 93, form: 50 },
  { id: "p_ars_10", name: "Perry Groves", clubId: "club_arsenal", position: "MID", overall: 79, condition: 88, form: 50 },
  { id: "p_ars_11", name: "Steve Morrow", clubId: "club_arsenal", position: "MID", overall: 75, condition: 86, form: 50 },
  { id: "p_ars_12", name: "Michael Thomas", clubId: "club_arsenal", position: "MID", overall: 81, condition: 90, form: 50 },
  { id: "p_ars_13", name: "Niall Quinn", clubId: "club_arsenal", position: "ATT", overall: 80, condition: 91, form: 50 },
  { id: "p_ars_14", name: "Alan Smith", clubId: "club_arsenal", position: "ATT", overall: 84, condition: 92, form: 50 },
  { id: "p_ars_15", name: "Charlie Nicholas", clubId: "club_arsenal", position: "ATT", overall: 82, condition: 89, form: 50 },
  { id: "p_ars_16", name: "Martin Hayes", clubId: "club_arsenal", position: "ATT", overall: 74, condition: 87, form: 50 },

  // Everton
  { id: "p_eve_1", name: "Neville Southall", clubId: "club_everton", position: "GK", overall: 88, condition: 94, form: 50 },
  { id: "p_eve_2", name: "Bobby Mimms", clubId: "club_everton", position: "GK", overall: 72, condition: 87, form: 50 },
  { id: "p_eve_3", name: "Kevin Ratcliffe", clubId: "club_everton", position: "DEF", overall: 84, condition: 92, form: 50 },
  { id: "p_eve_4", name: "Derek Mountfield", clubId: "club_everton", position: "DEF", overall: 82, condition: 90, form: 50 },
  { id: "p_eve_5", name: "Gary Stevens", clubId: "club_everton", position: "DEF", overall: 83, condition: 91, form: 50 },
  { id: "p_eve_6", name: "Pat Van Den Hauwe", clubId: "club_everton", position: "DEF", overall: 80, condition: 89, form: 50 },
  { id: "p_eve_7", name: "Dave Watson", clubId: "club_everton", position: "DEF", overall: 84, condition: 90, form: 50 },
  { id: "p_eve_8", name: "Peter Reid", clubId: "club_everton", position: "MID", overall: 85, condition: 90, form: 50 },
  { id: "p_eve_9", name: "Trevor Steven", clubId: "club_everton", position: "MID", overall: 84, condition: 92, form: 50 },
  { id: "p_eve_10", name: "Kevin Sheedy", clubId: "club_everton", position: "MID", overall: 84, condition: 91, form: 50 },
  { id: "p_eve_11", name: "Paul Bracewell", clubId: "club_everton", position: "MID", overall: 79, condition: 88, form: 50 },
  { id: "p_eve_12", name: "Kevin Richardson", clubId: "club_everton", position: "MID", overall: 77, condition: 87, form: 50 },
  { id: "p_eve_13", name: "Graeme Sharp", clubId: "club_everton", position: "ATT", overall: 84, condition: 90, form: 50 },
  { id: "p_eve_14", name: "Adrian Heath", clubId: "club_everton", position: "ATT", overall: 81, condition: 88, form: 50 },
  { id: "p_eve_15", name: "Gary Lineker", clubId: "club_everton", position: "ATT", overall: 89, condition: 93, form: 50 },
  { id: "p_eve_16", name: "Wayne Clarke", clubId: "club_everton", position: "ATT", overall: 76, condition: 86, form: 50 },

  // Tottenham
  { id: "p_tot_1", name: "Ray Clemence", clubId: "club_tottenham", position: "GK", overall: 82, condition: 89, form: 50 },
  { id: "p_tot_2", name: "Tony Parks", clubId: "club_tottenham", position: "GK", overall: 71, condition: 86, form: 50 },
  { id: "p_tot_3", name: "Gary Mabbutt", clubId: "club_tottenham", position: "DEF", overall: 84, condition: 92, form: 50 },
  { id: "p_tot_4", name: "Richard Gough", clubId: "club_tottenham", position: "DEF", overall: 83, condition: 90, form: 50 },
  { id: "p_tot_5", name: "Chris Hughton", clubId: "club_tottenham", position: "DEF", overall: 81, condition: 91, form: 50 },
  { id: "p_tot_6", name: "Mitchell Thomas", clubId: "club_tottenham", position: "DEF", overall: 79, condition: 88, form: 50 },
  { id: "p_tot_7", name: "Paul Miller", clubId: "club_tottenham", position: "DEF", overall: 78, condition: 87, form: 50 },
  { id: "p_tot_8", name: "Glenn Hoddle", clubId: "club_tottenham", position: "MID", overall: 89, condition: 90, form: 50 },
  { id: "p_tot_9", name: "Chris Waddle", clubId: "club_tottenham", position: "MID", overall: 86, condition: 92, form: 50 },
  { id: "p_tot_10", name: "Steve Hodge", clubId: "club_tottenham", position: "MID", overall: 80, condition: 89, form: 50 },
  { id: "p_tot_11", name: "Osvaldo Ardiles", clubId: "club_tottenham", position: "MID", overall: 83, condition: 88, form: 50 },
  { id: "p_tot_12", name: "Micky Hazard", clubId: "club_tottenham", position: "MID", overall: 81, condition: 87, form: 50 },
  { id: "p_tot_13", name: "Clive Allen", clubId: "club_tottenham", position: "ATT", overall: 87, condition: 93, form: 50 },
  { id: "p_tot_14", name: "Mark Falco", clubId: "club_tottenham", position: "ATT", overall: 79, condition: 88, form: 50 },
  { id: "p_tot_15", name: "Garth Crooks", clubId: "club_tottenham", position: "ATT", overall: 82, condition: 89, form: 50 },
  { id: "p_tot_16", name: "Paul Walsh", clubId: "club_tottenham", position: "ATT", overall: 77, condition: 86, form: 50 }
];