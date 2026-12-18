# Private Workshop Job Ticket review

Owner selected A after design commit 24ce05ef168deb8742a93a176b1e4c09a4c9e11a. That commit preserves the historical design archive and snapshot manifest. Workshop.zip is the only current product package. None of the toolkit, prototype or private evidence is included. No automatic discovery or native invocation claimed. No hosted CI.

|Reviewed local workflow|Observed finding, action and verification|
|---|---|
|UI/UX Pro Max|bash qa/search.sh ran four isolated Python searches. See system.txt, ux.txt, chart.txt and type.txt. Retained staged actions and tap spacing. Used a tabular comparison and local sans/mono instead of external fonts or a radar chart.|
|Frontend Design|Inspected desktop and mobile renderings. before.png shows a toast over the amount, unsupported external-arrow glyph and singular-year typo. Replaced the toast with a ticket label, removed glyph, corrected plural and made the completed form action secondary. See screenshots/1440.png and 390.png.|
|Web Design Guidelines|Applied bundled references/command.md. app/ticket.js:41–42 connects required inputs and warning list. app/paper.css uses a visible double focus ring, 46px minimum control height, responsive reflow and no motion. Source review plus browser.txt. Axe and screen reader evidence absent.|
|Security best practices|Applied javascript-general-web-frontend-security.md to static scripts. No untrusted HTML sink. Fixed destinations and URL encoding, no inline executable code, explicit import checks, no external runtime packages. audit.txt and browser.txt include markup and negative JSON checks. Header frame protection would require a host.|
|Security threat model|See threat.md for storage, safety, import, provider and worker boundaries. Added fresh safety confirmation on appliance change. Confirmed for AC and oven.|
|Frontend Testing Debugging|Selected Playwright for owner-requested ZIP flow. Direct file blocked, so extracted to a temporary folder using the documented loopback path. Browser evidence includes offline reload, dimensions, PDF text and stubbed handoffs. No sends.|
|Test-driven development|qa/rules.cjs first failed because rules.js did not exist (red.txt), then passed after implementation (green.txt). Initial failure establishes missing implementation only. Added regression coverage for the form label “2 or more” after noticing that Number would yield NaN. No claim that all UI code was test-first.|
|Systematic debugging|clipboard-before.txt shows the rejected clipboard stub executing during Playwright evaluate. The assignment returned an async function that Playwright invoked. Changed setup to a function returning nothing. Verified successful copy first and failure feedback on intentional rejection. Harness correction, no product defect inferred.|
|Verification before completion|Rebuilt the deterministic ZIP, compared all nine members against source, ran unit/browser checks and verified the separate workflow contract. See build.txt, audit.txt, browser.txt and gate.txt. No release signoff.|

Use Node v24.22.3, Python 3.12.14 and Playwright 1.62.0 with system Chromium 156.0.8078.79. Run from repository root.

    bash qa/search.sh
    node qa/rules.cjs
    python qa/build.py
    python qa/audit.py
    python qa/check.py
    node --test workflows/gate.test.mjs
    python qa/gate.py
    sha256sum -c qa/manifest.sha256

The manifest checks the committed evidence before regeneration. Reruns change temporary paths and ports. The structural gate checks evidence presence and hashes only. Independent QA, direct file launch, Axe, verified Gitleaks and release authority remain open.
