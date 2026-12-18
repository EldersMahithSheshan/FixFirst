# Validation

The extracted Workshop.zip was exercised in Linux Chromium on a temporary loopback server. Direct file navigation was blocked by managed browser policy. Windows launch, physical devices, screen readers, installed PWA behaviour, real providers and physical printers remain unverified.

- [Decision checks](qa/green.txt) include integer money, thresholds, overrides, quote sensitivity and editable life.
- [Playwright results](qa/browser.txt) cover 360, 390, 768, 1024, 1280 and 1440 CSS pixels, including rendered controls and warnings. A keyboard-only washer journey at 360 reaches Get a quote first. Tests intercept window.open before any provider contact and compare decoded data. Print is intercepted and Chromium PDF text checked separately. Clipboard success and rejection, local files, JSON rejection, deletion and offline reload are exercised.
- [Build hashes](qa/build.txt) and [archive review](qa/audit.txt) cover all shipped files. No external packages or hosted CI. Limited pattern checks do not replace Gitleaks. Axe-core and Gitleaks were unavailable. Independent accessibility and security verification remain open.

Run node qa/rules.cjs, python qa/build.py, python qa/audit.py and python qa/check.py from the source root with Node, Python, Playwright, system Chromium and pdftotext already available. The browser check regenerates screenshots.
