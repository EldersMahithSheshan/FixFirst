# Field validation review

Private baseline f20ee84891c57d549358e1c54c2867a19db79964. The reviewed local test-driven development, systematic debugging, frontend testing, Web Design Guidelines and verification-before-completion workflows were applied manually. No native invocation claimed. Existing reviewed toolkit and historical evidence remain at their original paths.

The baseline checked only presence before moving past Fault & safety. [Red](red.txt) shows that “abc” and “anything” reached Costs. [Green](green.txt) shows the same synthetic input blocked on the extracted new archive. The browser checked retained text, first focus, associated error messages and edits after blur. [Desktop](inline-1440.png) and [mobile](inline-360.png) show that failure. The shared validator normalizes copies while preserving typed values. The browser tests also caught a local variable shadowing the new money parser in the scenario control. Renaming the parser restored custom amounts.

## Evidence matrix

[118 case assertions](matrix.json) list the field changes and expected acceptance on the [synthetic base](cases.js). Additional interactions are in [regression.py](regression.py) and [check.py](check.py). Examples below include the tested limits and representative inputs. Format checks cannot establish truth, diagnose a fault or verify contact ownership.

|Field|Accepted or boundary|Rejected or blocked|
|---|---|---|
|Appliance, warranty, repair count, urgency, safety and currency|Explicit listed options, including zero repairs|Blank or unknown selection on its active step|
|Age and planning life|0, 1.5 and 50 years. Life 5 through 25|50.1, 1.22 age, life 4.99 or 25.01|
|Brand / model|Blank, LG-42/B, 60 characters|One character, symbols, controls or 61 characters|
|Symptom|Chip, two words, Sinhala and Japanese fixtures|abc, test, 123, punctuation, over 180|
|Start|Listed period or past/current ISO date including leap day|Arbitrary text, impossible or future date|
|Error code / access|A-99, 20 alphanumeric characters, access up to 180|Symbols alone, code above 20, access above 180|
|Price, optional costs, all quote slots and savings|1,000.01 or ungrouped, up to 999,999,999,999.99. Blank extras count as zero|Negative, exponent, malformed grouping, extra dots or precision. Price and entered quote must be positive|
|What-if|80,000.01 changes scenario only|Zero, excessive amount and malformed numbers|
|All quote breakdowns|Parts plus labour equal total|Any partial slot without total, breakdown even one cent over|
|Repair warranty|0 through 120 whole months|121, fraction or negative|
|Technician, timing, notes|Workshop A, Friday or 2 days, Includes fees|Symbols, over 60 for label or 180 for notes, zero duration, unlisted prose|
|High saving|Specific confirmation above price|Missing confirmation. Changing price clears confirmation|
|Brief|Multiline up to 4,000 characters|Empty, numeric only, unwanted controls or 4,001 characters|
|Recipient|Optional Alex greeting, synthetic email and international phone|Symbols for name, malformed phone or incomplete domain. Name capped at 60, email at 254, phone at 7–15 digits|
|Photo|Local PNG preview cleared on close|SVG and JPEG exceeding 10,000,000 bytes|
|Safety and warranty|Immediate warning on smoke before unrelated fields, covered case without costs|No economic result or sharing during a stop|
|Legacy JSON|Original 23 fields and guided 42 fields migrated with blank new fields|Invalid money, unknown keys and invalid supplied optional values fail validation|

Prices are inactive on the live warranty and safety branches. Imported supplied values must pass validation. Existing local records failing stricter validation are left in storage and withheld from active cases. Invalid files need correction before import. The selector is authoritative for safety. Always report warning signs explicitly. The English period choices and ISO date format avoid ambiguous local dates.

## Verification

[Browser results](browser.txt) include five widths, 44px controls, keyboard focus, intercepted provider URLs, fallback, PDF text, persistence, JSON deletion and offline reload. [Rules](decisions.txt) were rerun with the original engine unchanged. [Archive inventory](archive.txt) and [hashes](build.txt) cover the exact package. [Contrast samples](contrast.txt) are limited checks. No installed approved Axe-core distribution or checksum-verified Gitleaks executable was available. Pattern checks are not equivalent. No hosted CI, Windows, physical phone, screen reader, printer or actual provider test. Managed Chromium blocked direct file navigation. Tests extracted the ZIP and used temporary loopback HTTP. No case was sent externally.

Run from the repository root with existing local tools. Verify the manifest before regenerating evidence. Timings and temporary paths vary.

    sha256sum -c validation/manifest.sha256
    node qa/rules.cjs
    node guided/test.cjs
    python qa/build.py
    python qa/audit.py
    python validation/regression.py
    python validation/check.py
    python guided/contrast.py
