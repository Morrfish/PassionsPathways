# Free website accessibility check

Scans the public website of a school district, village, township or library and writes a
one-page report in plain language. The report is the free offer used to start a conversation
about accessibility fixes before the ADA Title II web rule's compliance date.

## What it checks

- Up to 5 public pages per site (the home page plus the pages people need most), using the
  open-source [axe-core](https://github.com/dequelabs/axe-core) checker with the WCAG 2.1 A and AA rules.
- Up to 5 PDFs linked from those pages: tagged for screen readers or not, title, language,
  and whether it is only a scanned picture.

It loads each page once, waits a second between pages, and identifies itself as
`AccessibilityCheck/1.0`.

## Run it

Needs Node and Playwright with Chromium (already present in Claude cloud sessions; elsewhere run
`npm install playwright && npx playwright install chromium`).

```
npm install
node scan.js prospects.csv              # every row
node scan.js prospects.csv --only 3     # first 3 rows
node scan.js --url https://example.org --name "Example Schools"
```

`prospects.csv` has the columns `name,type,county,url`.

Results go to `out/` (not saved in the repository):

- `out/<name>/report.pdf` and `report.html`: the one-page report to send
- `out/<name>/results.json`: every problem found, with the exact element and page
- `out/summary.csv`: one row per organization

## Settings

`config.json` holds the business name and contact details printed at the bottom of each
report (left out while they are empty), how many pages and PDFs to check, and the
compliance date wording. Check the date against the current federal rule before sending reports.

`plain-language.js` holds the wording for each kind of problem.

## Limits

Automated tests find only part of a site's accessibility problems. The report says so, says it
is not legal advice, and never says a site does or does not comply.
