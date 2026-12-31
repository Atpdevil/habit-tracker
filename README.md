# Habit Tracker Book (Local 2D Spread)

A local two-page square-grid habit tracker journal designed like an open bullet journal spread on your desk.

## Features
- **Two-Page Square-Grid Book Layout**: Left and right pages stay aligned row-by-row across the center spine.
- **Left Page**: Day numbers (`1–31`), daily **Memorable Moments**, **Monthly Wins**, live **Month Snapshot** stats, and **Notes & Reflection**.
- **Right Page**: Vertical habit column headers, interactive **square ticking grid** (Done scribble/check/solid + `×` Missed), interactive **vertical line graph** (defaults to `Sleep (hrs)` 4–9, customizable), and a vertical **Overall Goal** margin.
- **Local Persistence**: Saves automatically to `data/journal.json` on your disk (with browser storage fallback).

## Run Locally

### Option 1: Double-click launcher (Windows)
Double-click `start.bat` to launch the local server and open `http://127.0.0.1:3456` in your browser.

### Option 2: Terminal
```bash
npm start
```
Then open `http://127.0.0.1:3456`.
