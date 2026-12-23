# Marks Tracker (v3.0.0)

Saves a summary of your quiz results locally in your browser whenever you open them.

## Project structure

- `marks-tracker/` — Chrome extension (Manifest V3, version 3.0.0)
- `website/` — Plain HTML and CSS static download website (no framework, no build step) ready for GitHub and Vercel
- `src/` — Interactive dark-mode demo app using placeholder data only

## Features

- Marks, pass mark, and percentage per test
- Pass/fail banner
- Delete individual results
- Rescan the active result page
- Clear all saved data
- Adaptive dark/light theme support (`Auto`, `Light`, `Dark`) in the extension popup

## Install the extension

1. Download or create `Marks-Tracker.zip` from the `marks-tracker/` folder.
2. Extract it to a permanent folder on your computer.
3. Open `chrome://extensions` in your Chrome address bar.
4. Turn on **Developer mode**.
5. Click **"Load unpacked"**.
6. Choose the `marks-tracker` folder that contains `manifest.json`.
7. Refresh the quiz site and open a completed quiz.

## Update steps

Replace the existing `marks-tracker` folder, then click reload on the extension card at `chrome://extensions`.

## Requirements

- Desktop Chrome 111 or later

## Privacy

Results, including name, email and registration number, are stored only in the user's browser. The extension does not send them anywhere.

## Deploy on Vercel

Run `npx vercel --prod` in this folder. `vercel.json` builds the icons and `website/Marks-Tracker.zip` with `build.cjs`.

Not affiliated with or endorsed by any quiz platform.
