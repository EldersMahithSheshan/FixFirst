# Local threat model

Scope covers the extracted Workshop.zip in an owner-controlled browser, on its own local origin. No account, server-side processing, network permissions beyond static files, or trusted remote data source. Owner scope requires local processing and deliberate user handoffs. There is no protection from a compromised browser, shared profile, malicious extension or device administrator.

|Abuse path and boundary|Likelihood / impact|Control and remaining risk|
|---|---|---|
|Missed danger leads to economic advice|Plausible, high physical impact|ticket.js resetView removes old results on input, explicit sign list, safety before warranty in rules.js, no handoffs on a stop. The person must report a sign. Free text is not interpreted.|
|Hostile import or altered localStorage injects markup or manipulates costs|Plausible, high integrity impact|validate checks exact fields, enums, text limits, money syntax, age and life. Import capped at 20 KB. DOM uses textContent and value, no HTML interpolation. Recalculate on read. Plausible false values cannot be detected.|
|Access notes leak via sharing, downloads or a shared device|Plausible, high privacy impact|Read-only preview, explicit open, no background data uploads. Search discloses model after confirmation. Avoid sensitive details. Provider histories, clipboard, PDFs, downloaded files and unencrypted localStorage are outside deletion control.|
|Wrong app on same origin reads cases or poisons cache|Unlikely on a dedicated origin, high impact|Use a dedicated local port and folder. Static shell allowlist in sw.js and restrictive CSP. Same-origin scripts and installed worker are trusted. Change cache version for updates.|
|Storage failure or simultaneous edits lose work|Plausible, moderate|Storage errors surface, explicit export and discard prompts. No cross-tab locking. Use a single tab and make backups.|
|Unexpected handoff scheme or quote break-out|Unlikely, moderate|Fixed provider destinations, encoded query values, email validation, opener isolation. Long URLs may fail. Use plain-text download instead.|

Code review mapped the browser and worker boundaries to app/index.html, app/ticket.js, app/rules.js and app/sw.js. See check.py for synthetic negative and consent-path tests. No physical safety certification or live service validation.

Guided revision review. The photo input accepts a single JPEG, WebP or PNG up to 10 MB. A blob URL is confined to the local image and revoked on change or close. File objects are outside the case schema. A large decoded image may consume memory. Brief text and clarification edits are temporary. Provider URLs contain only the preview and optional recipient. The two extra quote slots are validated on import, and original 23-field files receive blank slots. Tests in guided/check.py replace the original check.py for this revision.
