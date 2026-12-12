# Upgrade triage

The owner's page for reviewing every Trick, Sleight and Knack and its upgrades (CLAUDE.md, r908).

- `dump.js` reads the shipped game through the sim harness and writes `page/data.json`.
- `page/index.html` is the page. It is published as the artifact "Upgrade triage" together with
  `page/data.json` (slug `66c45ba8-07bb-4236-a135-902b41c39209`); the page declares the `db`
  capability and saves one document per edited entity at `ents/<type>_<id>`.

After applying a batch of edits to the game: `node tools/upgrade-triage/dump.js`, then publish both
files again. Stored edits name the build they were made against (`basis`).
