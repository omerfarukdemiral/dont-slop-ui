# dont-slop-ui

A skill with 30 rules that keep AI agents from shipping generic interfaces. The agent builds a screen, takes a screenshot, checks it against the rules and fixes what fails.

Before and after examples from ten sectors: https://dont-ui-slop.ofd.works (Turkish: https://dont-ui-slop.ofd.works/tr)

## Install

Claude Code, single file:

```bash
mkdir -p ~/.claude/skills/dont-slop-ui && curl -fsSL https://dont-ui-slop.ofd.works/SKILL.md -o ~/.claude/skills/dont-slop-ui/SKILL.md
```

Claude Code, as a plugin:

```
/plugin marketplace add omerfarukdemiral/dont-slop-ui
/plugin install dont-slop-ui@dont-slop-ui
```

In other agents, add `skills/dont-slop-ui/SKILL.md` to the project instructions. The Turkish version is `tr/SKILL.md`.

Then ask for it by name: "Review this page with dont-slop-ui".

## The experiment

Ten briefs, one per sector, in `experiments/briefs.json`. For each brief a model wrote the page without the skill, then the same model reworked its own page with the skill. Both runs start in an empty folder without user settings, other skills or MCP servers.

| Average per page | Haiku 5.5 before | Haiku 5.5 after | Opus 5.6 before | Opus 5.6 after |
| --- | --- | --- | --- | --- |
| Visible words | 319.7 | 212.1 | 200.6 | 158.0 |
| Font sizes | 10.7 | 3.0 | 9.0 | 3.0 |
| Small uppercase labels | 5.5 | 0.0 | 0.0 | 0.0 |
| Bordered boxes | 7.5 | 1.6 | 0.9 | 0.0 |
| Coloured labels | 2.7 | 1.4 | 0.0 | 0.7 |

It helps most on work screens and with smaller models. On landing pages, and with Opus 5.6, it also removes character that was worth keeping. Limits:

- One run per brief and model, no reruns.
- Haiku 5.5 was chosen for the examples after a trial of four models on two briefs, because its pages showed the habits the rules describe.
- Haiku got a second pass with screenshots. Opus did not.
- Counts show how much changed. They do not show that people prefer the result.

## Run it again

```bash
pnpm install && npx playwright install chromium
node experiments/run.mjs before      # add ids to run a subset, MODEL=... to change the model
node experiments/run.mjs after
node experiments/shoot.mjs after
node experiments/run.mjs audit
node experiments/measure.mjs         # writes experiments/results.json
node scripts/media.mjs               # screenshots and videos, needs ffmpeg
node scripts/media.mjs --tr          # Turkish videos, text in site/tr.json
node scripts/build.mjs               # writes dist/
```

`run.mjs` calls the `claude` CLI and uses your account.

## Credit

The rules are summarised from "How to unslop your UI", a three-part video series by Gökhan Kurt (@gkurttech). The MIT license covers the text and code in this repository. The font in `site/fonts` is Plus Jakarta Sans, under the SIL Open Font License.
