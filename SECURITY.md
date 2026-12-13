# Security notes

## Static server

- Accepts only GET and HEAD requests.
- Binds to loopback by default.
- Resolves decoded URL paths and rejects traversal, malformed encodings, backslashes, null bytes, and dotfiles.
- Resolves symlinks and confirms the final file remains within the public root.
- Returns generic error messages instead of reflecting internal exceptions or request paths.
- Uses a restrictive Content Security Policy for scripts. Inline styles remain permitted because the current HTML still contains inline CSS and style attributes.

## Deployment

Keep hosting security headers in `_headers`, `vercel.json`, and `.htaccess` aligned. Verify actual response headers on the deployed domain after every hosting change.

## Reporting

Do not commit credentials, API keys, private tokens, or personal data that is not intended to be public. Fix discovered security issues in a branch and verify them with regression tests before deployment.
