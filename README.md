# dont-slop-ui

A skill for AI agents that build or clean up interfaces. The agent learns your identity first. Then it asks of every element on the screen: does it come from this identity, or does it help the user with the task? What does neither is slop. It is deleted, or replaced with something of yours.

The same element can be slop on one screen and right on another, so the 40 rules in the skill tell the agent where to look, and the identity tells it what to do.

Films and before/after examples from ten sectors: https://dont-slop-ui.ofd.works (Turkish: https://dont-slop-ui.ofd.works/tr)

## Use it without installing

Paste this to your agent, with your own words around it if you like:

```
Clean up my interface with https://github.com/omerfarukdemiral/dont-slop-ui
```

Agents: read the whole skill first, word for word. A web reader often returns only a summary, so download the file outside the project and open it:

```bash
curl -fsSL https://raw.githubusercontent.com/omerfarukdemiral/dont-slop-ui/main/skills/dont-slop-ui/SKILL.md -o "${TMPDIR:-/tmp}/dont-slop-ui.md"
```

Then follow it on the user's project. If the user names no screen, work on the interface files of this conversation, or find the main screens in the project.

## Install

Installed copies do not update themselves. The version is in the first lines of `SKILL.md`; run the same command again to get the latest one.

```bash
npx skills add omerfarukdemiral/dont-slop-ui
```

Turkish version:

```bash
npx skills add omerfarukdemiral/dont-slop-ui/tr
```

Claude Code, single file:

```bash
mkdir -p ~/.claude/skills/dont-slop-ui && curl -fsSL https://dont-slop-ui.ofd.works/SKILL.md -o ~/.claude/skills/dont-slop-ui/SKILL.md
```

Claude Code, as a plugin:

```
/plugin marketplace add omerfarukdemiral/dont-slop-ui
/plugin install dont-slop-ui@dont-slop-ui
```

Then ask for it by name. The words you use pick the mode:

- "Clean up this page with dont-slop-ui" removes slop and keeps your layout, colours and typeface. A clean page comes back unchanged.
- "Redesign this page with dont-slop-ui" changes the design too.

## What is in it

| Part | Content |
| --- | --- |
| Identity, I1 to I4 | Finds your brand and separates your choices from framework defaults. Asks what no file can tell it, such as what people should remember, and writes `IDENTITY.md`. Judges every rule hit by it. |
| UX, U1 to U9 | Main task, form fields, feedback, undo, error and empty states, access, keeping your place |
| Energy | Lively for pages that have to win someone over, calm for screens people work in |
| Design, D1 to D10 | Type, colour, layout, charts, one element made from the real data of the subject, one movement that explains the product |
| Put back | After deleting, lists what gave the old page its face and what does that job now. The owner decides if the result is too flat or too much |
| Existing code | Handlers, permissions, analytics, links, accessible names and translations keep working |
| 40 rules | What models do on autopilot, ordered by weight. The final check, done on a screenshot |
| Report | The identity used, every rewritten text, changed interactions, open questions |

Version 3 merged 14 of the earlier 50 rules into others or into the working steps and added four: rows of equal cards, invented people, fake product screens and the stock page order. In a trial on the same three landing pages, version 3 came out about as lively as version 2, before any review round. The pages on the site are still the earlier ones. The order rests on a count over 20 first pages without the skill (18 had more than five font sizes, 12 a default typeface, 8 separator characters, 7 uppercase labels) and on what the reworks fixed most, which was borders. Where we had no count, it is a judgement. An `IDENTITY.md` that switches off rules by number needs a look, because the numbers changed.

Without an identity file, pages from the same model look alike. `experiments/identity` has three example files, and `experiments/pages-identity` has the pages they led to.

## The experiment

Ten briefs, one per sector, in `experiments/briefs.json`. Haiku 5.5 wrote each first page. Opus 5.6 reworked that page twice, once with the skill and once without it. All runs start in an empty folder without user settings, other skills or MCP servers.

| Average per page | First page | Reworked with the skill | Reworked without it |
| --- | --- | --- | --- |
| Touch targets under 44 px, phone | 3.2 | 0.0 | 2.4 |
| Font sizes | 10.7 | 4.2 | 10.0 |
| Arrows, dashes and dots in text | 11.4 | 0.0 | 2.7 |
| Low-contrast texts, phone | 0.9 | 0.0 | 0.0 |
| Small uppercase labels | 5.5 | 0.0 | 0.0 |
| Bordered boxes | 7.5 | 1.3 | 0.5 |
| Visible words | 319.9 | 242.8 | 224.0 |

The dental, inventory and Spanish course pages were made with version 2 of the skill (50 rules, energy, put-back step). The other seven come from version 1 (30 rules), which left landing pages flat. Version 2 was also run on the restaurant, freight and banking screens. They came out about as good as before, so the old pages stayed. Opus 5.6 also designs good landing pages without the skill. The rule numbers in every `changes.json` were translated to version 3. Limits:

- One run per brief and version, no reruns.
- The version with the skill got a review round with screenshots. The version without it did not.
- Counts do not show which page people prefer. The pages were not tested with users.

`experiments/pages` (Haiku 5.5 reworking its own pages) and `experiments/pages-opus` (Opus 5.6 doing the same) are extra runs. Their counts are in `experiments/results.json`.

## Checking clean mode

`node experiments/clean.mjs` runs the skill on five small code samples and checks that decoration goes and working code stays. One sample is already clean and must come back unchanged. Another is the page of a magazine, cleaned once with its `IDENTITY.md` and once without: with it, the capitals above the title stay and the button takes the magazine's yellow. The samples are small and written for this test.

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

The work modes, the rules for existing code and several exceptions in the rules were written after studying [unslop-ui](https://github.com/felipebasurto/unslop-ui) by Felipe Basurto (MIT). The 40 rules are the final set Ömer Faruk Demiral decided on. They combine notes from "How to unslop your UI", a video series by Gökhan Kurt (@gkurttech), with Ömer's own notes, including corrections made after using the skill in a real project. The MIT license covers the text and code in this repository. The font in `site/fonts` is Plus Jakarta Sans, under the SIL Open Font License.
