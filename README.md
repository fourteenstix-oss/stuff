# Rotation Board

A single-page web app for building basketball rotations: 6 periods, 5 on the floor, equal playing time, and your best five closing out the 6th period.

Open `index.html` in any browser (no install, no server). Opened as a file, your roster is saved in that browser only. On the published Claude page, it is also saved privately to your Claude account, so it follows you across devices.

## How it works

- **Roster**: each player has a position type (PG, SG or F) and a grade (A, B, C). In the lineups each player gets a spot number: PG plays 1, SG plays 2 or 3, F plays 4 or 5, chosen for the whole game so each player stays on 1, at most 2, spots. Toggle who's at the game. List order breaks ties within a grade, so order it like a depth chart.
- **Equal time**: 30 player-periods are split as evenly as possible across everyone present. If it doesn't divide evenly (e.g. 8 players → six play 4, two play 3), extra periods go to the best players or at random (your choice).
- **Period 6**: the strongest five by grade, fit to one player at each spot, 1 through 5.
- **Periods 1–5**: an optimizer balances total strength across periods (A=3, B=2, C=1), keeps each lineup close to one player at each spot 1–5, avoids putting 3+ C players out together, and avoids long bench stretches.
- **Manual tweaks**: tap a player on the floor, then a bench player in the same period, to swap them. **Rebuild 1–5** keeps your (possibly edited) 6th period and rebuilds the rest.
- **Copy lineups** copies a text version of all six periods.
- **Export PDF** makes a printable game sheet in the league format: title, team name, date, a Player name / # column, periods 1–3, a HALFTIME column, periods 4–6, and the playing-time guide. Each period is marked with an X by default (or P/W/F letters, or spot numbers 1–5). Add jersey numbers in the small # box next to each name.
- **Game stars**: give each player who played at most one star (two of each color per game: Blue = effort, White = Christlikeness, Red = defense, Grey = offense, Gold = sportsmanship). Name the game, press **Log game**, and the season table totals each player's stars. Logged games can be edited or removed.
- **Plays tab**: four simple plays with step-by-step court diagrams. Against man-to-man: Give & Go and Pick & Roll. Against a zone (2-3): 1-3-1 Gaps and Overload. Spots match the game sheet: 1 = point (P), 2 and 3 = wings (W), 4 and 5 = forwards (F).
- **team-plays.pdf**: a printable 4-page playbook (one play per page, every step drawn) to send to the team. The Plays tab has a button to download it.

---

The [meal-planner](meal-planner/README.md) folder holds a separate app that suggests meals from the ingredients you have.
