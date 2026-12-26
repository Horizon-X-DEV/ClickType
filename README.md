# HorizonX ClickType

A modern, responsive speed-testing web app that measures your typing speed and mouse click speed. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build step, and no backend. All data stays in your browser via `localStorage`.

## Features

- **Dashboard** — At-a-glance summary of your latest WPM, accuracy, session count, best WPM, best CPS, progress toward the WPM target, current streak, and recent activity.
- **Typing Speed Test** — Timed typing test with live WPM, accuracy, and progress. Results show Net WPM, Raw WPM, accuracy, and correct/incorrect/total character counts.
- **Click Speed Test** — Timed click test with live CPS, total clicks, and your highest clicks-per-second (peak within one second). The timer starts on the first click.
- **Statistics** — Aggregated totals across all saved sessions: total tests, typing and click sessions, best and average WPM, best and average CPS, total characters typed, and total clicks.
- **Test History** — Saved session history with filtering (All / Typing / Click), sorting (Newest / Oldest), per-item delete, and clear-all. Up to 100 most recent sessions are kept.
- **Dark Mode & Light Mode** — One-click theme toggle. Your choice is remembered in `localStorage` and restored on the next visit.
- **Responsive Design** — Adapts from wide desktop screens down to small mobile phones, with a collapsible sidebar on smaller viewports.

## Typing Test

- Duration options: **15s**, **30s**, **60s** (the chosen duration is saved).
- Live HUD: time remaining, WPM, accuracy, status.
- Timer starts on the first typed character.
- Final results: **WPM** (net), **Raw WPM**, **Accuracy**, Correct, Incorrect, and Total characters.
- Practice text is drawn from a built-in set of paragraphs and extends automatically as you type.
- **Restart** repeats the current text; **New Test** loads fresh text.

## Click Test

- Duration options: **5s**, **10s**, **15s**, **30s** (the chosen duration is saved).
- Live HUD: time remaining, click count, CPS, highest clicks in one second, status.
- Timer starts on the first click; clicks after time expires are ignored.
- Final results: **CPS** (clicks per second), **Total Clicks**, **Highest CPS** (best one-second window), and **Duration**.
- **Restart** / **New Test** reset the test.

## Statistics & History

- Every completed Typing Test or Click Test is stored automatically.
- History items can be filtered by type and sorted by date.
- Individual sessions can be removed, and all data can be cleared from the **Statistics** page or the **Pengaturan** (Settings) page.
- Destructive actions (delete all / reset data) require confirmation in a modal.
- Streak counts consecutive days with at least one saved session.

## Technologies

- **HTML5** — semantic markup and accessible controls.
- **CSS3** — custom properties for theming, responsive layout with media queries, and reduced-motion support.
- **Vanilla JavaScript** (ES5-compatible syntax) — no frameworks or runtime dependencies.
- **LocalStorage** — client-side persistence for settings and history.
- **Google Fonts** — Inter (UI) and JetBrains Mono (numbers/code), loaded via CDN.

## Data Storage

Everything is stored locally in your browser under these `localStorage` keys:

| Key | Purpose |
| --- | --- |
| `horizonx-clicktype-state` | Saved sessions and derived summary stats |
| `horizonx-clicktype-theme` | Active theme (`dark` or `light`) |
| `horizonx-clicktype-duration` | Selected typing test duration |
| `horizonx-clicktype-click-duration` | Selected click test duration |

No data is sent to any server. Clearing browser storage or using the in-app **Reset Data** action removes it permanently.

## Project Structure

```
ClickType/
├── index.html   # Markup for all views, modal, sidebar, and top bar
├── style.css    # Theme tokens (dark/light), layout, and responsive rules
├── script.js    # Test logic, statistics, history rendering, theme and storage
└── README.md
```

## How to Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Horizon-X-DEV/ClickType.git
   cd ClickType
   ```

2. Open `index.html` directly in your browser, or serve the folder with any static server, for example:

   ```bash
   npx serve .
   ```

   or

   ```bash
   python -m http.server 8080
   ```

3. Visit the local address shown by your server (or open the file directly) and start testing.

## Author

**Horizon-X-DEV**

- GitHub: [@Horizon-X-DEV](https://github.com/Horizon-X-DEV)
