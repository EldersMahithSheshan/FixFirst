# Validation

Current field validation results and limitations are in the [validation matrix](validation/README.md). The links below document the earlier UI review.

The extracted Workshop.zip was exercised in Linux Chromium on a temporary loopback server. Direct file navigation was blocked by managed browser policy. Windows launch, physical devices, screen readers, installed PWA behaviour, real providers and physical printers remain unverified.

- [Decision checks](quiet/rules.txt) include integer money, thresholds, overrides, quote sensitivity and editable life.
- [Playwright results](quiet/browser.txt) cover 360, 390, 768, 1280 and 1440 CSS pixels, including rendered controls and warnings. A keyboard-only washer journey at 360 reaches Get a quote first. Tests intercept window.open before any provider contact and compare decoded data. Print is intercepted and Chromium PDF text checked separately. Clipboard success and rejection, local files, JSON rejection, deletion and offline reload are exercised.
- [Build hashes](quiet/build.txt) and [archive review](quiet/audit.txt) cover all shipped files. No external packages or hosted CI. Limited pattern checks do not replace Gitleaks. Axe-core and Gitleaks were unavailable. Independent accessibility and security verification remain open.


[Simplification review and reproduction commands](quiet/README.md) · [Contrast samples](quiet/contrast.txt) · [Threat model](guided/threat.md)

Navigation timing is one local observation, not a production benchmark. Reduced motion was emulated. The clipboard failure and unavailable external handlers were simulated. File navigation remains restricted on this test machine. The older qa/check.py targets the archived single-form build.
