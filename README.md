# Twilight Bachelorette

# Overview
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

Drag or swipe a faction card left to pass or right to smash. Each card displays a randomly selected, faction-themed line. The card tilts as you drag and shows a thumbs-down or heart for the choice that will be made when you release it; release it near the center to cancel. You can also use the buttons or left/right arrow keys. Sessions and choices are saved in this browser's local storage; clearing browser data or switching browsers/devices removes access to them. Faction artwork is stored locally in `assets/img/factions`. The linked Fandom pages require an internet connection.

On the review screen, each faction shows its choices by round. Select the smashed or passed count to filter by the latest result; select it again to show all choices. Earlier round details may be unavailable for sessions started before round history was saved.

After the first round, the smashed factions advance automatically. Complete each round: passing eliminates a faction and smashing keeps it for the next round. When a completed round has exactly three smashes, they become the winners. Passing is disabled when it would leave fewer than three possible smashes. Round choices and progress are saved locally. Older sessions with fewer than three smashes, and sessions with fewer than three factions, cannot start final rounds.

Use the header button to switch between light and dark mode. Your preference is saved in this browser's local storage.

## GitHub Pages deployment

In the repository settings, under **Pages > Build and deployment**, set the source to **GitHub Actions**. Pushes to `main` then run the tests, build the app with the Pages base path, and deploy it. The workflow can also be started manually from the Actions tab.

This is an unofficial fan project and is not affiliated with Fantasy Flight Games.