# What can we cook

A meal planner based on what you have. Open `index.html` in any browser (no install, no server). Opened as a file it saves in that browser only; on the published Claude page it saves privately to your Claude account.

- **Meals**: 40 built-in meals, all for 6 servings, with active and total time. Shows what you can make now, and exact missing amounts for the rest.
- **Pantry**: amounts in the unit you like (lb, oz, cups, cans, each...), converted automatically, with optional use-by dates. Seasonings are staples you turn on or off.
- **Plan**: seven days. Planned meals set ingredients aside. **Cooked it** subtracts them from the pantry.
- **Shopping**: built from the plan. Tick items and put them away to update the pantry.
- Your own meals, favorites, foods to avoid, and undo.

`data.js` holds the ingredients and meals (format described at the top of each list), `app.js` the logic, `index.html` the page and styles.
