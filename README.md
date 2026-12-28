# dont-slop-ui

A skill for AI agents that build interfaces. The agent reads your brand or personal identity, works through the UX and design steps, then takes a screenshot of the screen and checks it against 30 rules.

Films and before/after examples from ten sectors: https://dont-ui-slop.ofd.works (Turkish: https://dont-ui-slop.ofd.works/tr)

## Install

```bash
npx skills add omerfarukdemiral/dont-slop-ui
```

Turkish version:

```bash
npx skills add omerfarukdemiral/dont-slop-ui/tr
```

Claude Code, single file:

```bash
mkdir -p ~/.claude/skills/dont-slop-ui && curl -fsSL https://dont-ui-slop.ofd.works/SKILL.md -o ~/.claude/skills/dont-slop-ui/SKILL.md
```

Claude Code, as a plugin:

```
/plugin marketplace add omerfarukdemiral/dont-slop-ui
/plugin install dont-slop-ui@dont-slop-ui
```

Then ask for it by name: "Review this page with dont-slop-ui".

## What is in it

| Part | Content |
| --- | --- |
| Identity, I1 to I3 | Finds your brand files. If there are none, asks six questions and writes `IDENTITY.md`. |
| UX, U1 to U8 | Main task, form fields, feedback, undo, error and empty states, access |
| Design, D1 to D8 | Type, colour, layout, and one element made from the real data of the subject |
| 30 rules | The final check, done on a screenshot |

Without an identity file, pages from the same model look alike. `experiments/identity` has three example files, and `experiments/pages-identity` has the pages they led to.

## The experiment

Ten briefs, one per sector, in `experiments/briefs.json`. Haiku 5.5 wrote each first page. Opus 5.6 reworked that page twice, once with the skill and once without it. All runs start in an empty folder without user settings, other skills or MCP servers.

| Average per page | First page | Reworked with the skill | Reworked without it |
| --- | --- | --- | --- |
| Touch targets under 44 px, phone | 3.2 | 0.0 | 2.4 |
| Font sizes | 10.7 | 4.0 | 10.0 |
| Arrows, dashes and dots in text | 11.4 | 0.0 | 2.7 |
| Low-contrast texts, phone | 0.9 | 0.0 | 0.0 |
| Small uppercase labels | 5.5 | 0.0 | 0.0 |
| Bordered boxes | 7.5 | 1.2 | 0.5 |
| Visible words | 321.8 | 235.7 | 223.3 |

The skill helps most on work screens. Opus 5.6 designs good landing pages without it, and its dental and inventory pages have more character than the versions with the skill. Limits:

- One run per brief and version, no reruns.
- The version with the skill got a review round with screenshots. The version without it did not.
- The identity steps were added after the first pass over the ten examples.
- Counts do not show which page people prefer. The pages were not tested with users.

`experiments/pages` (Haiku 5.5 reworking its own pages) and `experiments/pages-opus` (Opus 5.6 doing the same) are extra runs. Their counts are in `experiments/results.json`.

## Run it again

```bash
pnpm install && npx playwright install chromium
export OUT=pages-rework MODEL=claude-opus-5-6
node experiments/run.mjs after       # add ids to run a subset
node experiments/shoot.mjs after
node experiments/run.mjs audit
unset OUT
node experiments/measure.mjs         # writes experiments/results.json
node scripts/media.mjs               # screenshots
node scripts/morph.mjs               # films, needs ffmpeg
node scripts/steps.mjs               # the step-by-step film on the home page
node scripts/build.mjs               # writes dist/
```

`run.mjs before` writes new first pages and `run.mjs plain` makes the version without the skill. `run.mjs` calls the `claude` CLI and uses your account.

## Credit

The 30 rules are summarised from "How to unslop your UI", a three-part video series by Gökhan Kurt (@gkurttech). The MIT license covers the text and code in this repository. The font in `site/fonts` is Plus Jakarta Sans, under the SIL Open Font License.
