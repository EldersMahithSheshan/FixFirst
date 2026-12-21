# Workshop review

[Before critique](critique.md) · [Baseline measurements](before.txt) · [New measurements](after.txt) · [Browser run](browser.txt)

Controls include visible buttons, disclosures, inputs, text areas and selects. Text counts are whitespace-separated rendered text tokens at 360px. See the raw files for 1440px. Full-page captures use a tall viewport to show all labels. Fixed-height interaction tests separately exercise sticky controls.

|Screen|Controls before → after|Text before → after|Mobile|Desktop|
|---|---:|---:|---|---|
|Appliance|15 → 14|146 → 83|[360](after/360-appliance.png)|[1440](after/1440-appliance.png)|
|Fault and safety|18 → 15|195 → 120|[360](after/360-fault.png)|[1440](after/1440-fault.png)|
|Costs and quotes|27 → 12|207 → 77|[360](after/360-costs.png)|[1440](after/1440-costs.png)|
|Replace likely|22 → 9|318 → 115|[360](after/360-X.png)|[1440](after/1440-X.png)|
|Repair likely|22 → 9|308 → 113|[360](after/360-R.png)|[1440](after/1440-R.png)|
|Borderline|22 → 9|315 → 116|[360](after/360-B.png)|[1440](after/1440-B.png)|
|Warranty first|18 → 6|126 → 84|[360](after/360-W.png)|[1440](after/1440-W.png)|
|Get a quote first|19 → 9|279 → 108|[360](after/360-Q.png)|[1440](after/1440-Q.png)|
|Safety stop|7 → 3|103 → 64|[360](after/360-S.png)|[1440](after/1440-S.png)|

## First use at 360 × 800

With keyboard input only, chose the washer card, three years, expired warranty and zero repairs. Continued to stalled spin since yesterday, explicitly cleared the warning list and entered LKR 100,000 replacement. Left the quote disclosure closed. The ticket requested a quote. Went back, entered 20,000 and got Repair likely. A negative replacement amount produced an error. The keyboard journey checks focus outline and hit testing at target centres.

## Manual workflows after revision

- frontend-testing-debugging followed the Playwright path on the extracted archive. Direct file navigation returned ERR_BLOCKED_BY_ADMINISTRATOR, so tests used a loopback origin. At five widths tested safety suppression and typed 80000.01 in the fridge calculator. The scenario changed to Borderline. The original stamp and LKR 145,000 remained unchanged. Reviewed the step screenshots and measured control dimensions and overflow.
- verification-before-completion used fresh browser, unit, contrast and archive results. The rules file is byte-identical to the baseline. No native skill invocation, physical phone, Windows, screen reader, provider or real print test. No Axe-core distribution or verified Gitleaks executable available. Neither the sampled contrast ratios nor the archive pattern scan replaces those checks.

From the repository root, verify the manifest before regenerating evidence. Local timings, ports and temporary paths vary. Run screens.py before against the original archive only.

    sha256sum -c quiet/manifest.sha256
    bash quiet/search.sh
    node qa/rules.cjs
    node guided/test.cjs
    python qa/build.py
    python qa/audit.py
    python guided/contrast.py
    python quiet/check.py
    python quiet/screens.py after
