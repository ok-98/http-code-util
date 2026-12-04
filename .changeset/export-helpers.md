---
'http-code-util': patch
---

Export helper functions (`isSuccess`, `hasContent`, `getStatusCode`, `getReasonphrase`, ...) from the package entry, as documented in the README. Fix `hasContent`, which always returned `false`.
