# Spyhop for Orca

Every AI coding session on one board, right in the Orca sidebar.
This plugin is the Orca view of [Spyhop](https://github.com/leeleelee3264/spyhop): it shows whose turn it is,
where each session is in its steps, its TODO and its last reply, without leaving Orca.

![Spyhop in the Orca sidebar](assets/shot-board.png)

## Requirements

- macOS
- [Spyhop](https://github.com/leeleelee3264/spyhop) app **v2.1.4 or newer**, running on the same Mac.
  The plugin only draws; Spyhop finds and summarizes the sessions.
  Outputs, Background, the saved tab order and One list need Spyhop v2.1.7 or newer; older versions just hide those tabs.
- Gemini CLI cards require Spyhop **v2.1.8 or newer** and the [linked status extension](https://github.com/leeleelee3264/spyhop/blob/main/docs/guide.md#add-gemini-cli-sessions). There is no separate Gemini setup in Orca.
- Antigravity CLI cards require a Spyhop app version with [Antigravity CLI support](https://github.com/leeleelee3264/spyhop/blob/main/docs/guide.md#add-antigravity-cli-sessions). No extension is needed for Antigravity.
- Orca 1.4.246 or newer

## Install

```sh
orca plugin install leeleelee3264/spyhop-orca
```

The plugin runs code (it talks to Spyhop on `127.0.0.1:47613`), so Orca asks you to approve it once.
Open it from the right sidebar: **Spyhop**.

## What it does

- Slim tree view by default for narrow sidebars: status dot, unwrapped title, current step and model badge, with a hover tooltip showing full steps and model details. Switch between **Slim tree** and **Standard cards** in the menu
- Board grouped by workspace or by AI topic, the same order as the Spyhop app
- Filter by My turn / Working, sort by newest or longest wait
- Each card shows the previous, current and next step; click it for the full detail
- Detail: steps, then tabs for Outputs (files, PRs and Slack messages the session made; click to open),
  TODO you can tick, Background (Orca helper panes and subagents) and the last reply. Session ID copy
- Drag a detail tab to reorder; the order is shared with the Spyhop app and kept across restarts
- Prefer no tabs? The expand button (↕) at the right of the tab row stacks every section in one list; collapse goes back to tabs. Shared with the Spyhop app
- Go to session, End session
- Drag a card to another column, including naming a new topic column
- Follows the Orca theme, with a few status color sets to choose from
- More columns as the panel gets wider

Back from the detail view: the Board button, Esc, the mouse back button, or a two-finger swipe.

## License

MIT
