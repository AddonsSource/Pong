# Pong

Retro Pong addon for [OSINT NET Auditor](https://github.com/michalstankiewicz4-cell/IPscanner).
Player vs computer, mouse-controlled, lives entirely in the app's center
tab - no other tools/panels involved.

## Install

Inside OSINT NET Auditor: Options -> Community Catalog -> find "Pong" ->
Install. Then open it from the Tools menu and click **Start**.

## How it works

- `manifest.json` declares one tool (`pong`), shown only as a center tab,
  with a single "Start" action.
- `main.js` registers that action's command. On click, it mounts a
  `<canvas>` game directly into the tool's card - the player's paddle
  follows the mouse, the computer's paddle tracks the ball. Nothing runs
  automatically on app boot beyond registering the command itself, per
  the app's [Community Addon Guidelines](https://github.com/michalstankiewicz4-cell/IPscanner/blob/main/docs/COMMUNITY_ADDON_GUIDELINES.md).
- No permissions requested.
