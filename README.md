# Twilight Bachelorette

# Overview

Do you have trouble picking a faction to play in Twilight Imperium? I know I certainly do, well fret no more because here we have Twilight Bachelorette where you can choose a faction to play merely by swiping left or right based on nothing other than the looks of the faction and their charming quotes.

This is a bit of a joke project; my girlfriend likes to choose factions based on nothing but the looks of them and how she feels on the day so I put GitHub Copilot on the task and made this, it intentionally looks like an AI generated application.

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
