# Design gate evidence

Source [InvoiceChase c57b9cf](https://github.com/EldersMahithSheshan/InvoiceChase/tree/c57b9cf2d4980ae6a5d823cc9359f3bfe5584790) verified via GitHub commit and recursive tree. Selected blobs fetched by SHA, checked with Git blob SHA-1 and compared to the staged index. See source-blobs.txt for all 100 matches, toolkit/pins.txt for upstream references and operation15-product-template/NOTICES.md for terms. Root instructions and design gates adapted from the template. No previous product evidence reused. Verify from repository root.

    sha256sum -c toolkit/installed.sha256 >evidence/hashes.txt
    node --test workflows/gate.test.mjs >evidence/contract.txt
    bash evidence/search.sh
    playwright --version
    python -u evidence/check.py >evidence/browser.txt
    sha256sum -c evidence/manifest.sha256

The test of the synthetic workflow contract passed, including rejection of missing evidence. It does not validate the app. Nine local skill directories copied and 76 hashes verified. No native invocation claimed.

- UI/UX Pro Max ran locally. Exact queries in search.sh, stdout in system, ux, type and chart txt files. Used 8px gaps and editorial contrast. Skipped remote fonts, marketing hero and radar chart. One ratio needs only a linear gauge.
- Frontend Design manual review. The physical ticket, illustrated conversation and simulator each emphasize a different decision aid. B originally combined history and warning signs. Split them to reduce reading load before the safety answer. Compare [before](before/B-390-entry.png), [review](B-390-entry.png) and [question](B-390-check.png).
- Web Design Guidelines manual bundled references/command.md review. design/index.html:60 replaced empty aria-current with page. design/index.html:12 preserves focus rings even in keyboard screenshots. Fixed English fixture formatting and sentence case intentional. No editable fields or motion. No general accessibility certification.
- Frontend Testing Debugging and Verification Before Completion manual local path. Playwright 1.62.0 with system Chromium. No package scripts. Direct file navigation returned ERR_BLOCKED_BY_ADMINISTRATOR. No policy change. Preliminary in-memory check followed by fresh ZIP extraction and ephemeral loopback HTTP test with real A/B/C navigation. No remote resources. browser.txt records 15 runs. Keyboard journey after concept selection, outline, target dimensions, document width, safety override, disclosure, questions and return checked. Only C has scenario buttons. Reviewed rendered entry, stop and result images. No handoffs present.
- ZIP is a design preview only. Direct file opening remains unverified. No physical phone, screen reader, Axe or verified Gitleaks run. Neither scanner was available locally. No installs, CI, product tests or release approval. Security best practices, threat model, systematic debugging and TDD remain open along with full product review of the five scoped workflows above.
