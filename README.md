# FileSure CIN & LLPIN checker

A responsive, browser-based tool for checking and decoding Indian company CINs and LLPINs in batches. Built with plain HTML, CSS and JavaScript. No account, database, API key or build step is required.

## Run locally

Install Node.js 18 or newer, open a terminal in this folder, then run

```sh
npm start
```

Open **http://127.0.0.1:4173** in your browser. On Windows PowerShell, use `npm.cmd start` if script execution prevents `npm start`. Stop the server with Ctrl+C.

Run the automated tests with

```sh
npm test
```

## Deploy

The files `index.html`, `styles.css` and the `src/` folder form the complete static website. Keep their relative locations unchanged.

- **GitHub Pages** — Push this folder's contents to a public repository. In Settings → Pages, select the branch and root folder, then save. The relative asset paths also work under a repository subpath.
- **Netlify** — Deploy the folder containing `index.html` using the manual deploy option, or connect the repository. For a repository deployment, leave the build command empty and set the publish directory to the folder containing `index.html`.
- **Vercel** — Import the repository, select the folder containing `index.html` as the root, and choose the Other framework preset. No build command is needed.

The development server, tests and package file are for local use. Static hosting serves the page directly.

## How it works

Paste one identifier per line and select **Check identifiers**. Blank lines are skipped, surrounding whitespace is removed and letters are normalized to uppercase. The sample and clear buttons help explore the interface. Ctrl+Enter or Command+Enter also runs the check.

A CIN is parsed into listing indicator, five-digit industry code, two-letter state code, four-digit incorporation year, three-letter company type and six-digit registration number. The checker recognizes the configured state and company-type codes in `src/checker.js`. It reports the first malformed field. It rejects years before 1800 or after the current year as a practical plausibility rule.

The common displayed LLPIN pattern is three letters, a hyphen and four digits. LLPINs do not encode a state, incorporation year or company listing status, so those fields show a dash. LLPs are identified as partnerships.

**Scope:** A valid result means the identifier matches the supported format and code lists. It does not confirm that the identifier was issued, that the entity exists, or that its current status matches the encoded details. The checker does not query MCA. Check official master data for those facts. Unknown codes may require updating the lookup tables as official classifications evolve. The page accepts up to 1,000 nonblank entries or 100,000 characters per check.

## Files

- `index.html` — page structure and format guide
- `styles.css` — responsive layout and visual styling
- `src/checker.js` — parsing, code tables and validation
- `src/app.js` — input controls and result rendering
- `server.mjs` — local development server
- `tests/checker.test.js` — automated tests

## References

- [FIU-IND FINGate reporting manual, pages 70 and 88](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70) — CIN field structure and company ownership codes.
- [MoSPI Annual Survey of Industries instruction manual](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf#page=23) — CIN components and ownership codes.
- [MCA Find LLPIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html) — official lookup service.
- [LLPIN format example](https://www.indiafilings.com/llp-registration/registration-number) — displayed LLPIN pattern.
- [State code guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) — state and territory code examples.

## Take-home submission

Publish the site and repository, retain the full AI conversations used for the task, and record the requested video with your screen, face and voice. Demonstrate valid and invalid inputs, explain a design decision and walk through the code. Show an actual AI mistake you caught during your own review.
