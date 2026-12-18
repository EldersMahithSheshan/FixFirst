> Historical design record. A was selected for private implementation. See README.md for the current product.

# FixFirst design decision pending

A household needs to decide whether to approve a repair. A safety warning must interrupt the decision before any price comparison. These are scripted examples for review, with no case collection, diagnosis, storage or outside services.

|Direction|Interaction and tradeoff|
|---|---|
|A · Workshop Job Ticket|Recommended. The ink stamp and itemised costs share one sheet. The orange edge and perforation carry over to print. Denser than B.|
|B · Home Guide|An illustrated review leads to a separate safety question and a serif explanation. More breathing room, one extra step to reach the numbers.|
|C · Cost Simulator|Compare the quote with a marked budget line. Switching scenarios makes uncertainty tangible, but the chart needs more explanation than A.|

All use the same four-year-old washer. A fictional LKR 30,000 quote is 20% of LKR 150,000 installed. With no prior repairs and 40% of assumed life used, the illustrated 30% ceiling is 45,000. Both ±20% examples stay below it. Smoke leads directly to stop use and qualified help. These examples do not implement the rules engine.

Use 8px spacing, 16–18px body, 13px metadata and responsive display type. A and B collapse two columns at 800px. C keeps one centered scale. Keyboard focus uses a dual ring, with text labels and no animation. Later require wrapping long symptoms, inline correction with retained values, quote-free and warranty paths, editable assumptions, explicit local drafts and offline recovery. Verify all four appliance types and all verdict boundaries before release.
