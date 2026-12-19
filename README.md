Overview
- A simple tool to play "Smash or Pass" with factions from Twilight Imperium 4th Edition.
- A swipe left / right mechanic to indicate "Pass" (left) or "Smash" (right) choices.
- Allows creation of a "session" which is a game that will be played in local storage which is the queue of smash or pass choices.
- Keeps track of your choices for each faction in each "session", this can just be done in local storage for simplicity.
- The idea is that you can quickly go through all the factions and make your "Smash" or "Pass" choices, and then review them later if needed.
- Provides a basic list view at the main page which shows all active and previous sessions, allowing you to resume or review them.
- Once in a session you will be presented with faction one by one which will be the main faction image with a link to the fandom.com page for that faction.
- There is not need for external storage or databases, everything is handled locally within your browser.
- It should allow choosing applicable expansions when creating a session, so that only factions from the selected expansions are included in the session.

## Run locally

Install Node.js 20.19+ or 22.12+ (a current LTS release is recommended), then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` for a production build and `npm test` for the focused session tests.

Create a session and select any combination of the base game, Prophecy of Kings, Codex III, and Thunder's Edge. Thunder's Edge also includes Council Keleres; selecting both it and Codex III does not duplicate that faction. The Firmament is included as one faction; its alternate form is not a separate entry.

Drag or swipe a faction card left to pass or right to smash. The card shows the choice that will be made when you release it; release it near the center to cancel. You can also use the buttons or left/right arrow keys. Sessions and choices are saved in this browser's local storage; clearing browser data or switching browsers/devices removes access to them. Faction artwork is stored locally in `assets/img/factions`; Council Keleres uses an abstract emblem because no image is available. The linked Fandom pages and optional web fonts require an internet connection.

This is an unofficial fan project and is not affiliated with Fantasy Flight Games.