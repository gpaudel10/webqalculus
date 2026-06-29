# Security policy

## Reporting a vulnerability

Report a suspected vulnerability privately by emailing `paudelg09@gmail.com` with the subject `Security report for Qalculus Labs`.

Include the affected URL or component, safe reproduction steps, the likely impact, and a way to contact you. Please do not open a public GitHub issue for an unpatched vulnerability.

## Testing boundaries

- Do not access, alter, retain, or disclose data that is not yours.
- Do not use denial of service, destructive testing, credential stuffing, or social engineering.
- Stop testing and report the issue if you encounter private or sensitive information.
- Allow reasonable time for investigation before public disclosure.

No bug bounty or payment is currently promised.

## Website scope

This repository is a static public website. It has no product login, customer database, upload endpoint, analytics service, or public application API.

The deployment configuration includes a same-origin Content Security Policy, HTTPS enforcement through HSTS, clickjacking and MIME-sniffing protection, cross-origin isolation, a restricted browser permissions policy, a version-pinned Nginx base image, and a published `security.txt` contact.

These controls reduce the website attack surface. They do not constitute an independent penetration test, certification, or security warranty. Hosting, DNS, TLS, repository access, base-image updates, and deployment credentials remain operational security responsibilities.
